import { useMemo, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { SlidersHorizontal, X, Search as SearchIcon, Flame, Zap } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { ProductGrid } from '../components/ProductRail'
import { Breadcrumbs, Empty, PageTitle, Drawer, Countdown } from '../components/ui'
import { searchProducts } from '../lib/search'
import { cx, inr, pctOff } from '../lib/utils'

const SORTS = [['relevance', 'Relevance'], ['popular', 'Popularity'], ['rating', 'Customer rating'], ['price-asc', 'Price: low to high'], ['price-desc', 'Price: high to low'], ['discount', 'Biggest discount'], ['newest', 'Newest first']]

function Filters({ params, set, products, categories }) {
  const priceMax = Math.max(1000, ...products.map((p) => p.price))
  const max = Number(params.get('max')) || priceMax
  const min = Number(params.get('min')) || 0
  const cats = params.get('category')?.split(',').filter(Boolean) || []
  const brands = params.get('brand')?.split(',').filter(Boolean) || []
  const colors = params.get('color')?.split(',').filter(Boolean) || []
  const rating = Number(params.get('rating')) || 0
  const discount = Number(params.get('discount')) || 0
  const allBrands = [...new Set(products.filter((p) => !cats.length || cats.includes(p.category)).map((p) => p.brand))].sort()
  const allColors = [...new Map(products.flatMap((p) => p.colors).map((c) => [c.name, c])).values()]
  const toggle = (key, list, v) => set(key, (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]).join(','))
  const Section = ({ title, children }) => <div className="border-b border-ink-100 py-5 dark:border-ink-800"><p className="mb-3 text-sm font-bold">{title}</p>{children}</div>
  return (
    <div>
      <Section title="Category">
        <div className="space-y-2">
          {categories.map((c) => (
            <label key={c.id} className="flex cursor-pointer items-center gap-3 text-sm">
              <input type="checkbox" checked={cats.includes(c.id)} onChange={() => toggle('category', cats, c.id)} className="h-4 w-4 rounded border-ink-300 accent-brand-500" />
              <span className="flex-1">{c.name}</span><span className="text-xs text-ink-400">{products.filter((p) => p.category === c.id).length}</span>
            </label>
          ))}
        </div>
      </Section>
      <Section title="Price range">
        <div className="space-y-3">
          <input type="range" min={0} max={priceMax} step={500} value={max} onChange={(e) => set('max', e.target.value === String(priceMax) ? '' : e.target.value)} className="w-full" aria-label="Maximum price" />
          <div className="flex items-center gap-2">
            <input type="number" min={0} value={min || ''} placeholder="Min" onChange={(e) => set('min', e.target.value)} className="input py-2" aria-label="Minimum price" />
            <span className="text-ink-400">–</span>
            <input type="number" min={0} value={params.get('max') || ''} placeholder={inr(priceMax)} onChange={(e) => set('max', e.target.value)} className="input py-2" aria-label="Maximum price" />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[[0, 999], [1000, 2999], [3000, 9999], [10000, '']].map(([a, b]) => <button key={a} onClick={() => { set('min', a || ''); set('max', b) }} className="chip">{b ? `${inr(a)}–${inr(b)}` : `${inr(a)}+`}</button>)}
          </div>
        </div>
      </Section>
      <Section title="Customer rating">
        <div className="space-y-2">{[4.5, 4, 3.5].map((r) => (
          <label key={r} className="flex cursor-pointer items-center gap-3 text-sm"><input type="radio" name="rating" checked={rating === r} onChange={() => set('rating', r)} className="accent-brand-500" />{r}★ & above</label>
        ))}</div>
      </Section>
      <Section title="Discount">
        <div className="space-y-2">{[50, 40, 30, 10].map((d) => (
          <label key={d} className="flex cursor-pointer items-center gap-3 text-sm"><input type="radio" name="discount" checked={discount === d} onChange={() => set('discount', d)} className="accent-brand-500" />{d}% or more</label>
        ))}</div>
      </Section>
      <Section title="Brand">
        <div className="flex flex-wrap gap-2">{allBrands.map((b) => <button key={b} onClick={() => toggle('brand', brands, b)} className={cx('chip', brands.includes(b) && 'chip-active')}>{b}</button>)}</div>
      </Section>
      <Section title="Colour">
        <div className="flex flex-wrap gap-2">{allColors.map((c) => (
          <button key={c.name} onClick={() => toggle('color', colors, c.name)} title={c.name} aria-label={c.name} aria-pressed={colors.includes(c.name)}
            className={cx('h-8 w-8 rounded-full ring-offset-2 transition hover:scale-110 dark:ring-offset-ink-950', colors.includes(c.name) ? 'ring-2 ring-ink-900 dark:ring-white' : 'ring-1 ring-ink-200 dark:ring-ink-700')} style={{ background: c.hex }} />
        ))}</div>
      </Section>
      <label className="flex cursor-pointer items-center gap-3 py-5 text-sm font-semibold"><input type="checkbox" checked={params.get('stock') === '1'} onChange={(e) => set('stock', e.target.checked ? '1' : '')} className="h-4 w-4 accent-brand-500" />In stock only</label>
    </div>
  )
}

export default function Shop({ preset }) {
  const { products, categories, loading } = useStore()
  const [params, setParams] = useSearchParams()
  const [mobileFilters, setMobileFilters] = useState(false)
  const [page, setPage] = useState(1)
  const set = (k, v) => { const p = new URLSearchParams(params); v === '' || v == null ? p.delete(k) : p.set(k, v); setParams(p, { replace: true }); setPage(1) }
  const q = params.get('q') || ''
  const sort = params.get('sort') || (preset === 'trending' ? 'popular' : preset === 'deals' ? 'discount' : 'relevance')

  const results = useMemo(() => {
    let list = preset === 'trending' ? products.filter((p) => p.tags.includes('trending')) : preset === 'deals' ? products.filter((p) => pctOff(p.price, p.mrp) >= 30 || p.tags.includes('flash')) : products
    if (q) list = searchProducts(list, q)
    const cats = params.get('category')?.split(',').filter(Boolean)
    if (cats?.length) list = list.filter((p) => cats.includes(p.category))
    const brands = params.get('brand')?.split(',').filter(Boolean)
    if (brands?.length) list = list.filter((p) => brands.includes(p.brand))
    const colors = params.get('color')?.split(',').filter(Boolean)
    if (colors?.length) list = list.filter((p) => p.colors.some((c) => colors.includes(c.name)))
    const min = Number(params.get('min')) || 0, max = Number(params.get('max')) || Infinity
    list = list.filter((p) => p.price >= min && p.price <= max)
    const rating = Number(params.get('rating')); if (rating) list = list.filter((p) => p.rating >= rating)
    const disc = Number(params.get('discount')); if (disc) list = list.filter((p) => pctOff(p.price, p.mrp) >= disc)
    if (params.get('stock') === '1') list = list.filter((p) => p.stock > 0)
    const s = [...list]
    const by = { popular: (a, b) => b.sold - a.sold, rating: (a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount, 'price-asc': (a, b) => a.price - b.price, 'price-desc': (a, b) => b.price - a.price, discount: (a, b) => pctOff(b.price, b.mrp) - pctOff(a.price, a.mrp), newest: (a, b) => b.createdAt.localeCompare(a.createdAt) }
    return by[sort] ? s.sort(by[sort]) : s
  }, [products, params, q, sort, preset])

  const active = [...params.entries()].filter(([k]) => !['sort', 'q'].includes(k)).flatMap(([k, v]) => v.split(',').filter(Boolean).map((x) => [k, x]))
  const removeChip = (k, v) => { const list = (params.get(k) || '').split(',').filter((x) => x !== v); set(k, list.join(',')) }
  const catName = (id) => categories.find((c) => c.id === id)?.name || id
  const singleCat = params.get('category') && !params.get('category').includes(',') ? categories.find((c) => c.id === params.get('category')) : null
  const title = preset === 'trending' ? 'Trending now' : preset === 'deals' ? 'Deals & offers' : q ? `Results for “${q}”` : singleCat ? singleCat.name : 'Shop all products'
  const shown = results.slice(0, page * 12)
  const endOfDay = useMemo(() => { const d = new Date(); d.setHours(23, 59, 59); return d.getTime() }, [])

  return (
    <PageTitle title={title}>
      {preset === 'deals' && (
        <div className="bg-gradient-to-r from-brand-600 to-brand-500 text-white">
          <div className="container-x flex flex-wrap items-center justify-between gap-4 py-6">
            <div><p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest"><Zap size={14} fill="currentColor" />Flash deals</p><p className="font-display text-2xl font-bold">Up to 50% off. Ends in <Countdown compact to={endOfDay} /></p></div>
            <p className="rounded-full bg-white/15 px-4 py-2 text-sm font-semibold backdrop-blur">Extra 25% off with FESTIVE25</p>
          </div>
        </div>
      )}
      <div className="container-x py-8">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: preset ? title : 'Shop', to: preset ? undefined : '/shop' }, ...(singleCat && !preset ? [{ label: singleCat.name }] : [])]} />
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="flex items-center gap-2 font-display text-3xl font-bold sm:text-4xl">{preset === 'trending' && <Flame className="text-brand-500" />}{title}</h1>
            <p className="mt-1 text-sm text-ink-500">{loading ? 'Loading products…' : `${results.length} product${results.length === 1 ? '' : 's'}`}</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setMobileFilters(true)} className="btn-outline lg:hidden"><SlidersHorizontal size={16} />Filters{active.length > 0 && ` (${active.length})`}</button>
            <select value={sort} onChange={(e) => set('sort', e.target.value)} className="input w-auto cursor-pointer rounded-full py-2 pr-9" aria-label="Sort by">
              {SORTS.map(([v, l]) => <option key={v} value={v}>Sort: {l}</option>)}
            </select>
          </div>
        </div>
        {active.length > 0 && (
          <div className="mb-6 flex flex-wrap items-center gap-2">
            {active.map(([k, v]) => (
              <button key={k + v} onClick={() => removeChip(k, v)} className="chip chip-active">
                {k === 'category' ? catName(v) : k === 'min' ? `Min ${inr(v)}` : k === 'max' ? `Max ${inr(v)}` : k === 'rating' ? `${v}★+` : k === 'discount' ? `${v}%+ off` : k === 'stock' ? 'In stock' : v}<X size={12} />
              </button>
            ))}
            <button onClick={() => setParams(q ? { q } : {})} className="text-xs font-semibold text-brand-600 hover:underline">Clear all</button>
          </div>
        )}
        <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
          <aside className="sticky top-24 hidden max-h-[calc(100vh-7rem)] overflow-y-auto pr-2 lg:block no-scrollbar">
            <Filters params={params} set={set} products={products} categories={categories} />
          </aside>
          <div>
            {!loading && results.length === 0 ? (
              <Empty icon={SearchIcon} title="No products found" text="Try removing a filter, checking the spelling or searching for something more general." action={<Link to="/shop" className="btn-primary">Clear filters</Link>} />
            ) : (
              <>
                <ProductGrid products={shown} loading={loading} />
                {shown.length < results.length && (
                  <div className="mt-12 text-center">
                    <p className="mb-3 text-xs text-ink-400">Showing {shown.length} of {results.length}</p>
                    <button onClick={() => setPage(page + 1)} className="btn-outline px-8">Load more</button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
      <Drawer open={mobileFilters} onClose={() => setMobileFilters(false)} side="left">
        <div className="flex items-center justify-between border-b border-ink-100 p-4 dark:border-ink-800"><p className="font-display text-xl font-bold">Filters</p><button className="icon-btn" onClick={() => setMobileFilters(false)} aria-label="Close"><X /></button></div>
        <div className="flex-1 overflow-y-auto px-5"><Filters params={params} set={set} products={products} categories={categories} /></div>
        <div className="grid grid-cols-2 gap-3 border-t border-ink-100 p-4 dark:border-ink-800">
          <button onClick={() => setParams({})} className="btn-outline">Clear</button>
          <button onClick={() => setMobileFilters(false)} className="btn-primary">Show {results.length}</button>
        </div>
      </Drawer>
    </PageTitle>
  )
}
