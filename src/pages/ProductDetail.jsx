import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Heart, ShoppingBag, Zap, Truck, RotateCcw, ShieldCheck, MapPin, Share2, ArrowLeftRight, Check, PackageX, BadgePercent, ZoomIn } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { Breadcrumbs, Rating, Price, SectionHeader, Empty, PageTitle, Skeleton, Field } from '../components/ui'
import { ColorPicker, SizePicker, Qty } from '../components/ProductOptions'
import { ProductRail } from '../components/ProductRail'
import { reviewsFor, PINCODES } from '../data/catalog'
import { addDays, cx, fmtDate, PIN_RE, inr } from '../lib/utils'

function Gallery({ p }) {
  const [i, setI] = useState(0)
  const [zoom, setZoom] = useState(null)
  useEffect(() => setI(0), [p.id])
  const move = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 })
  }
  return (
    <div className="flex flex-col-reverse gap-3 self-start sm:flex-row lg:sticky lg:top-24">
      <div className="no-scrollbar flex gap-3 overflow-x-auto sm:flex-col">
        {p.thumbs.map((t, k) => (
          <button key={t} onClick={() => setI(k)} onMouseEnter={() => setI(k)} className={cx('h-20 w-20 shrink-0 overflow-hidden rounded-xl ring-2 transition', i === k ? 'ring-ink-900 dark:ring-white' : 'ring-transparent opacity-60 hover:opacity-100')} aria-label={`Image ${k + 1}`}>
            <img src={t} alt="" className="h-full w-full object-cover" />
          </button>
        ))}
      </div>
      <div className="relative flex-1 cursor-zoom-in overflow-hidden sm:self-start rounded-3xl bg-ink-50 dark:bg-ink-800" onMouseMove={move} onMouseLeave={() => setZoom(null)}>
        <img src={p.images[i]} alt={p.name} className="aspect-[4/5] w-full object-cover transition-opacity duration-300" />
        {zoom && <div className="pointer-events-none absolute inset-0 hidden bg-no-repeat sm:block" style={{ backgroundImage: `url(${p.images[i].replace('w=900', 'w=1800')})`, backgroundSize: '220%', backgroundPosition: `${zoom.x}% ${zoom.y}%` }} />}
        <span className="pointer-events-none absolute bottom-4 right-4 flex items-center gap-1 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-ink-700 backdrop-blur max-sm:hidden"><ZoomIn size={13} />Hover to zoom</span>
      </div>
    </div>
  )
}

function DeliveryChecker() {
  const [pin, setPin] = useState(() => localStorage.getItem('velora.pin') || '')
  const [res, setRes] = useState(null)
  const check = (e) => {
    e?.preventDefault()
    if (!PIN_RE.test(pin)) return setRes({ error: 'Enter a valid 6-digit pincode.' })
    localStorage.setItem('velora.pin', pin)
    if (pin.startsWith('9')) return setRes({ error: 'Sorry, we do not deliver to this pincode yet.' })
    const days = PINCODES[pin[0]] || 5
    const by = addDays(new Date(), days)
    setRes({ by, days, cod: !pin.startsWith('7'), express: days <= 3 })
  }
  useEffect(() => { if (pin) check() }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="rounded-2xl border border-ink-100 p-4 dark:border-ink-800">
      <p className="mb-3 flex items-center gap-2 text-sm font-bold"><MapPin size={16} />Check delivery</p>
      <form onSubmit={check} className="flex gap-2">
        <input value={pin} onChange={(e) => { setPin(e.target.value.replace(/\D/g, '').slice(0, 6)); setRes(null) }} inputMode="numeric" placeholder="Enter pincode" className="input" aria-label="Pincode" />
        <button className="btn-outline shrink-0">Check</button>
      </form>
      {res?.error && <p className="mt-2 text-xs font-medium text-red-500">{res.error}</p>}
      {res?.by && (
        <ul className="mt-3 space-y-1.5 text-sm animate-fade-in">
          <li className="flex items-center gap-2"><Truck size={15} className="text-emerald-600" />Delivery by <b>{fmtDate(res.by, { weekday: 'short', day: 'numeric', month: 'short' })}</b>{res.express && <span className="badge bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">Express</span>}</li>
          <li className="flex items-center gap-2"><Check size={15} className={res.cod ? 'text-emerald-600' : 'text-ink-300'} />{res.cod ? 'Cash on Delivery available' : 'Cash on Delivery not available'}</li>
        </ul>
      )}
    </div>
  )
}

function Reviews({ p }) {
  const { user, toast } = useStore()
  const key = 'velora.reviews.' + p.id
  const [mine, setMine] = useState(() => { try { return JSON.parse(localStorage.getItem(key)) || [] } catch { return [] } })
  const all = [...mine, ...reviewsFor(p)]
  const [form, setForm] = useState({ rating: 5, title: '', body: '' })
  const [err, setErr] = useState({})
  const [show, setShow] = useState(false)
  const dist = [5, 4, 3, 2, 1].map((s) => ({ s, pct: s === 5 ? 64 : s === 4 ? 24 : s === 3 ? 8 : s === 2 ? 3 : 1 }))
  const submit = (e) => {
    e.preventDefault()
    const er = {}
    if (form.title.trim().length < 3) er.title = 'Add a short title (3+ characters).'
    if (form.body.trim().length < 10) er.body = 'Tell us a bit more (10+ characters).'
    setErr(er); if (Object.keys(er).length) return
    const r = { id: Date.now() + '', name: user?.name || 'Guest', ...form, verified: !!user, date: new Date().toISOString(), helpful: 0 }
    const next = [r, ...mine]; setMine(next); localStorage.setItem(key, JSON.stringify(next))
    setForm({ rating: 5, title: '', body: '' }); setShow(false); toast('Thanks for your review!')
  }
  return (
    <div className="grid gap-10 lg:grid-cols-[300px_1fr]">
      <div>
        <p className="font-display text-6xl font-bold">{p.rating}</p>
        <Rating value={p.rating} size={18} className="mt-2" />
        <p className="mt-1 text-sm text-ink-400">Based on {(p.reviewCount + mine.length).toLocaleString('en-IN')} reviews</p>
        <div className="mt-5 space-y-2">
          {dist.map((d) => (
            <div key={d.s} className="flex items-center gap-3 text-xs"><span className="w-6">{d.s}★</span><div className="h-2 flex-1 overflow-hidden rounded-full bg-ink-100 dark:bg-ink-800"><div className="h-full rounded-full bg-gold-500" style={{ width: `${d.pct}%` }} /></div><span className="w-8 text-right text-ink-400">{d.pct}%</span></div>
          ))}
        </div>
        <button onClick={() => setShow(!show)} className="btn-outline mt-6 w-full">Write a review</button>
      </div>
      <div>
        {show && (
          <form onSubmit={submit} className="card mb-6 space-y-4 p-5 animate-fade-up" noValidate>
            <div>
              <p className="label">Your rating</p>
              <div className="flex gap-1">{[1, 2, 3, 4, 5].map((s) => <button type="button" key={s} onClick={() => setForm({ ...form, rating: s })} className={cx('text-2xl transition hover:scale-125', s <= form.rating ? 'text-gold-500' : 'text-ink-200')} aria-label={`${s} stars`}>★</button>)}</div>
            </div>
            <Field label="Title" error={err.title}><input className={cx('input', err.title && 'input-error')} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
            <Field label="Review" error={err.body}><textarea rows={3} className={cx('input', err.body && 'input-error')} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} /></Field>
            <button className="btn-primary">Submit review</button>
          </form>
        )}
        <ul className="divide-y divide-ink-100 dark:divide-ink-800">
          {all.map((r) => (
            <li key={r.id} className="py-5">
              <div className="flex items-center gap-2"><span className="flex items-center gap-1 rounded-md bg-emerald-600 px-1.5 py-0.5 text-xs font-bold text-white">{r.rating}★</span><p className="font-semibold">{r.title}</p></div>
              <p className="mt-2 text-sm leading-relaxed text-ink-600 dark:text-ink-300">{r.body}</p>
              <p className="mt-2 text-xs text-ink-400">{r.name} · {fmtDate(r.date)} {r.verified && <span className="ml-1 font-semibold text-emerald-600">✓ Verified purchase</span>}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export default function ProductDetail() {
  const { id } = useParams()
  const { byId, products, loading, addToCart, wishlist, toggleWishlist, compare, toggleCompare, trackView, recent, toast } = useStore()
  const nav = useNavigate()
  const p = byId[id]
  const [color, setColor] = useState('')
  const [size, setSize] = useState('')
  const [qty, setQty] = useState(1)
  const [err, setErr] = useState(false)
  const [tab, setTab] = useState('description')

  useEffect(() => { if (p) { trackView(p); setColor(p.colors[0]?.name || ''); setSize(''); setQty(1); setErr(false); setTab('description') } }, [p?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const related = useMemo(() => p ? products.filter((x) => x.id !== p.id && (x.category === p.category || x.brand === p.brand)).sort((a, b) => (b.category === p.category) - (a.category === p.category) || b.rating - a.rating).slice(0, 10) : [], [p, products])
  const recentItems = recent.filter((r) => r !== id).map((r) => byId[r]).filter(Boolean)

  if (loading) return <div className="container-x grid gap-10 py-10 lg:grid-cols-2"><Skeleton className="aspect-[4/5] rounded-3xl" /><div className="space-y-4"><Skeleton className="h-6 w-1/3" /><Skeleton className="h-10 w-3/4" /><Skeleton className="h-8 w-1/2" /><Skeleton className="h-40" /></div></div>
  if (!p) return <Empty icon={PackageX} title="Product not found" text="This product may have been removed or the link is incorrect." action={<Link to="/shop" className="btn-primary">Continue shopping</Link>} />

  const go = (buy) => {
    if (p.sizes.length && !size) { setErr(true); return toast('Please select a size', 'error') }
    addToCart(p, { size, color, qty }, buy)
    if (buy) nav('/checkout')
  }
  const share = async () => {
    const url = window.location.href
    try { if (navigator.share) await navigator.share({ title: p.name, url }); else { await navigator.clipboard.writeText(url); toast('Link copied') } } catch { /* cancelled */ }
  }
  const liked = wishlist.includes(p.id)

  return (
    <PageTitle title={p.name}>
      <script type="application/ld+json">{JSON.stringify({ '@context': 'https://schema.org', '@type': 'Product', name: p.name, image: p.images, description: p.description, brand: p.brand, aggregateRating: { '@type': 'AggregateRating', ratingValue: p.rating, reviewCount: p.reviewCount }, offers: { '@type': 'Offer', priceCurrency: 'INR', price: p.price, availability: p.stock ? 'InStock' : 'OutOfStock' } })}</script>
      <div className="container-x py-8">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Shop', to: '/shop' }, { label: p.category[0].toUpperCase() + p.category.slice(1), to: `/shop?category=${p.category}` }, { label: p.name }]} />
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <Gallery p={p} />
          <div className="animate-fade-up">
            <p className="text-sm font-bold uppercase tracking-wider text-brand-500">{p.brand}</p>
            <h1 className="mt-2 font-display text-3xl font-bold leading-tight sm:text-4xl">{p.name}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <span className="flex items-center gap-1 rounded-lg bg-emerald-600 px-2 py-0.5 text-sm font-bold text-white">{p.rating}★</span>
              <Rating value={p.rating} /><a href="#reviews" onClick={() => setTab('reviews')} className="text-sm text-ink-500 hover:underline">{p.reviewCount.toLocaleString('en-IN')} ratings & reviews</a>
            </div>
            <div className="mt-6 border-t border-ink-100 pt-6 dark:border-ink-800">
              <Price price={p.price} mrp={p.mrp} size="lg" />
              <p className="mt-1 text-xs text-ink-400">Inclusive of all taxes · {p.sold.toLocaleString('en-IN')}+ sold</p>
            </div>
            <div className="mt-4 flex items-start gap-2 rounded-2xl bg-brand-50 p-3 text-sm dark:bg-brand-500/10">
              <BadgePercent size={18} className="mt-0.5 shrink-0 text-brand-600" />
              <p><b>Best price {inr(Math.round(p.price * (p.price >= 4999 ? 0.75 : 0.9)))}</b> with code {p.price >= 4999 ? 'FESTIVE25' : 'WELCOME10'}. Earn {Math.floor(p.price / 100) * 5} loyalty points.</p>
            </div>
            <div className="mt-6 space-y-6">
              <ColorPicker colors={p.colors} value={color} onChange={setColor} />
              <SizePicker sizes={p.sizes} value={size} onChange={(s) => { setSize(s); setErr(false) }} error={err} />
              <div className="flex items-center gap-4">
                <Qty value={qty} onChange={setQty} />
                <p className={cx('text-sm font-semibold', p.stock === 0 ? 'text-red-600' : p.stock <= 5 ? 'text-brand-600' : 'text-emerald-600')}>
                  {p.stock === 0 ? 'Out of stock' : p.stock <= 5 ? `Hurry, only ${p.stock} left!` : 'In stock'}
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button onClick={() => go(false)} disabled={!p.stock} className="btn-primary flex-1 py-4 text-base"><ShoppingBag size={18} />Add to bag</button>
                <button onClick={() => go(true)} disabled={!p.stock} className="btn-accent flex-1 py-4 text-base"><Zap size={18} />Buy now</button>
              </div>
              <div className="flex flex-wrap gap-2">
                <button onClick={() => toggleWishlist(p)} className={cx('btn-ghost', liked && 'text-brand-600')}><Heart size={17} fill={liked ? 'currentColor' : 'none'} />{liked ? 'Wishlisted' : 'Wishlist'}</button>
                <button onClick={() => toggleCompare(p)} className={cx('btn-ghost', compare.includes(p.id) && 'text-brand-600')}><ArrowLeftRight size={17} />{compare.includes(p.id) ? 'In compare' : 'Compare'}</button>
                <button onClick={share} className="btn-ghost"><Share2 size={17} />Share</button>
              </div>
              <DeliveryChecker />
              <div className="grid grid-cols-3 gap-3 text-center text-xs">
                {[[Truck, 'Free delivery over ₹999'], [RotateCcw, '30-day easy returns'], [ShieldCheck, '100% authentic']].map(([I, t]) => (
                  <div key={t} className="rounded-2xl bg-ink-50 p-3 dark:bg-ink-900"><I size={20} className="mx-auto mb-1 text-ink-700 dark:text-ink-200" />{t}</div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div id="reviews" className="mt-16 scroll-mt-24">
          <div className="no-scrollbar flex gap-2 overflow-x-auto border-b border-ink-100 dark:border-ink-800">
            {[['description', 'Description'], ['specs', 'Specifications'], ['reviews', `Reviews (${p.reviewCount.toLocaleString('en-IN')})`]].map(([k, l]) => (
              <button key={k} onClick={() => setTab(k)} className={cx('relative shrink-0 px-4 py-3 text-sm font-semibold transition', tab === k ? 'text-ink-900 dark:text-white' : 'text-ink-400 hover:text-ink-700')}>
                {l}{tab === k && <span className="absolute inset-x-0 -bottom-px h-0.5 bg-brand-500" />}
              </button>
            ))}
          </div>
          <div className="py-8 animate-fade-in" key={tab}>
            {tab === 'description' && (
              <div className="grid gap-8 lg:grid-cols-2">
                <div>
                  <p className="leading-relaxed text-ink-600 dark:text-ink-300">{p.description} Designed by {p.brand} with premium materials and meticulous attention to detail, it's built to look great and last for years.</p>
                  <ul className="mt-5 space-y-2">{p.highlights.map((h) => <li key={h} className="flex items-start gap-2 text-sm"><Check size={16} className="mt-0.5 shrink-0 text-emerald-600" />{h}</li>)}</ul>
                </div>
                {p.sizes.length > 0 && (
                  <div id="size-guide" className="card overflow-hidden">
                    <p className="border-b border-ink-100 px-4 py-3 text-sm font-bold dark:border-ink-800">Size guide</p>
                    <table className="w-full text-left text-sm">
                      <thead className="bg-ink-50 text-xs uppercase text-ink-500 dark:bg-ink-800"><tr>{p.category === 'footwear' ? ['UK', 'US', 'EU', 'Foot (cm)'].map((h) => <th key={h} className="px-4 py-2">{h}</th>) : ['Size', 'Chest (in)', 'Length (in)', 'Shoulder (in)'].map((h) => <th key={h} className="px-4 py-2">{h}</th>)}</tr></thead>
                      <tbody>{p.sizes.map((s, k) => <tr key={s} className="border-t border-ink-100 dark:border-ink-800">{(p.category === 'footwear' ? [s, `US ${7 + k}`, `EU ${40 + k}`, `${24.5 + k * 0.8}`] : [s, 36 + k * 2, 26 + k, 16.5 + k * 0.5]).map((v, j) => <td key={j} className="px-4 py-2">{v}</td>)}</tr>)}</tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
            {tab === 'specs' && (
              <dl className="grid overflow-hidden rounded-2xl border border-ink-100 dark:border-ink-800 sm:grid-cols-2">
                {Object.entries(p.specs).map(([k, v]) => <div key={k} className="flex border-b border-ink-100 px-5 py-3 text-sm dark:border-ink-800"><dt className="w-40 shrink-0 text-ink-400">{k}</dt><dd className="font-medium">{v}</dd></div>)}
              </dl>
            )}
            {tab === 'reviews' && <Reviews p={p} />}
          </div>
        </div>

        {related.length > 0 && <section className="mt-12"><SectionHeader eyebrow="You may also like" title="Related products" /><ProductRail products={related} /></section>}
        {recentItems.length > 0 && <section className="mt-16"><SectionHeader title="Recently viewed" /><ProductRail products={recentItems} /></section>}
      </div>
      <div className="fixed inset-x-0 bottom-0 z-30 flex gap-2 border-t border-ink-100 bg-white/95 p-3 backdrop-blur dark:border-ink-800 dark:bg-ink-950/95 lg:hidden">
        <button onClick={() => go(false)} disabled={!p.stock} className="btn-outline flex-1">Add to bag</button>
        <button onClick={() => go(true)} disabled={!p.stock} className="btn-accent flex-1">Buy now</button>
      </div>
    </PageTitle>
  )
}
