import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, ArrowLeftRight, X, ShoppingBag, Mail, Phone, MapPin, Clock, Send, Compass, Award, Leaf, Users, Truck } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { Breadcrumbs, Empty, PageTitle, Rating, Price, Field, Spinner, SectionHeader } from '../components/ui'
import { ProductGrid } from '../components/ProductRail'
import { img } from '../data/catalog'
import { EMAIL_RE, cx, pctOff } from '../lib/utils'

export function Wishlist() {
  const { wishlist, byId, loading, addToCart, toggleWishlist, setQuickView } = useStore()
  const items = wishlist.map((id) => byId[id]).filter(Boolean)
  const moveAll = () => items.forEach((p) => (p.sizes.length ? null : addToCart(p, { color: p.colors[0]?.name }, true)))
  return (
    <PageTitle title="Wishlist">
      <div className="container-x py-8">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Wishlist' }]} />
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h1 className="font-display text-3xl font-bold sm:text-4xl">My wishlist <span className="text-lg font-normal text-ink-400">({items.length})</span></h1>
          {items.some((p) => !p.sizes.length) && <button onClick={moveAll} className="btn-primary"><ShoppingBag size={16} />Add all to bag</button>}
        </div>
        {!loading && !items.length ? <Empty icon={Heart} title="Your wishlist is empty" text="Tap the heart on any product to save it here for later." action={<Link to="/shop" className="btn-primary">Discover products</Link>} /> : <ProductGrid products={items} loading={loading} />}
        {items.some((p) => p.sizes.length) && <p className="mt-6 text-center text-xs text-ink-400">Items with sizes open Quick View so you can pick a size. <button className="font-semibold underline" onClick={() => setQuickView({ product: items.find((p) => p.sizes.length) })}>Choose now</button></p>}
        {items.length > 0 && <button onClick={() => items.forEach(toggleWishlist)} className="mt-8 text-sm font-semibold text-red-600 hover:underline">Clear wishlist</button>}
      </div>
    </PageTitle>
  )
}

export function Compare() {
  const { compare, byId, toggleCompare, setCompare, addToCart, setQuickView } = useStore()
  const items = compare.map((id) => byId[id]).filter(Boolean)
  const keys = [...new Set(items.flatMap((p) => Object.keys(p.specs)))]
  const best = (fn, dir = 1) => { const vals = items.map(fn); const m = dir > 0 ? Math.max(...vals) : Math.min(...vals); return (p) => items.length > 1 && fn(p) === m }
  const cheapest = best((p) => p.price, -1), topRated = best((p) => p.rating), bigOff = best((p) => pctOff(p.price, p.mrp))
  const row = (label, render, isBest) => (
    <tr className="border-t border-ink-100 dark:border-ink-800">
      <th className="sticky left-0 z-10 w-40 bg-white px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-ink-400 dark:bg-ink-950">{label}</th>
      {items.map((p) => <td key={p.id} className={cx('px-4 py-3 text-sm', isBest?.(p) && 'bg-emerald-50 font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400')}>{render(p)}</td>)}
    </tr>
  )
  return (
    <PageTitle title="Compare products">
      <div className="container-x py-8">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Compare' }]} />
        <div className="mb-8 flex items-end justify-between"><h1 className="font-display text-3xl font-bold sm:text-4xl">Compare products</h1>{items.length > 0 && <button onClick={() => setCompare([])} className="text-sm font-semibold text-red-600">Clear all</button>}</div>
        {!items.length ? <Empty icon={ArrowLeftRight} title="Nothing to compare yet" text="Use the compare button on product cards or product pages to add up to 4 products." action={<Link to="/shop" className="btn-primary">Browse products</Link>} /> : (
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[640px]">
              <thead><tr>
                <th className="sticky left-0 z-10 bg-white dark:bg-ink-950" />
                {items.map((p) => (
                  <th key={p.id} className="w-64 p-4 text-left align-top font-normal">
                    <div className="relative">
                      <button onClick={() => toggleCompare(p)} className="icon-btn absolute right-1 top-1 h-8 w-8 bg-white/90 dark:bg-ink-900/90" aria-label="Remove"><X size={15} /></button>
                      <Link to={`/product/${p.id}`}><img src={p.thumbs[0]} alt="" className="aspect-square w-full rounded-xl object-cover" /></Link>
                      <p className="mt-3 text-xs font-semibold uppercase text-ink-400">{p.brand}</p>
                      <Link to={`/product/${p.id}`} className="font-semibold hover:text-brand-600">{p.name}</Link>
                      <button onClick={() => (p.sizes.length ? setQuickView({ product: p }) : addToCart(p, { color: p.colors[0]?.name }))} className="btn-primary mt-3 w-full py-2 text-xs">Add to bag</button>
                    </div>
                  </th>
                ))}
              </tr></thead>
              <tbody>
                {row('Price', (p) => <Price price={p.price} mrp={p.mrp} />, cheapest)}
                {row('Discount', (p) => `${pctOff(p.price, p.mrp)}%`, bigOff)}
                {row('Rating', (p) => <Rating value={p.rating} count={p.reviewCount} size={12} />, topRated)}
                {row('Colours', (p) => p.colors.map((c) => c.name).join(', '))}
                {row('Sizes', (p) => p.sizes.join(', ') || '—')}
                {row('Availability', (p) => (p.stock ? `In stock (${p.stock})` : 'Out of stock'))}
                {keys.filter((k) => k !== 'Brand').map((k) => row(k, (p) => p.specs[k] || '—'))}
              </tbody>
            </table>
          </div>
        )}
        {items.length > 0 && items.length < 4 && <p className="mt-4 text-sm text-ink-400">Add {4 - items.length} more product{items.length === 3 ? '' : 's'} to compare. <span className="text-emerald-600">Green</span> highlights the best value in each row.</p>}
      </div>
    </PageTitle>
  )
}

export function About() {
  return (
    <PageTitle title="About us">
      <section className="relative h-[420px] overflow-hidden">
        <img src={img('photo-1767968037382-8eb9c564339f', 1800)} alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink-950/85 to-ink-950/30" />
        <div className="container-x absolute inset-0 flex flex-col justify-center text-white">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-gold-400">Our story</p>
          <h1 className="mt-3 max-w-2xl font-display text-4xl font-bold leading-tight sm:text-6xl">Thoughtfully curated. Beautifully delivered.</h1>
        </div>
      </section>
      <div className="container-x">
        <div className="grid gap-12 py-16 lg:grid-cols-2">
          <div>
            <SectionHeader eyebrow="Since 2019" title="Shopping, the way it should feel" />
            <div className="space-y-4 leading-relaxed text-ink-600 dark:text-ink-300">
              <p>Velora started in a small Mumbai studio with a simple idea: premium quality shouldn't come with a premium hassle. We partner directly with designers and makers to bring you fashion, tech and lifestyle essentials at honest prices.</p>
              <p>Today we serve over two million customers across 500+ cities, with fast delivery, 30-day returns and a support team that actually picks up the phone.</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[[Users, '2M+', 'Happy customers'], [Truck, '500+', 'Cities served'], [Award, '4.8/5', 'Average rating'], [Leaf, '100%', 'Plastic-free packaging']].map(([I, n, l]) => <div key={l} className="card p-6 transition hover:-translate-y-1 hover:shadow-lift"><I className="text-brand-500" /><p className="mt-4 font-display text-3xl font-bold">{n}</p><p className="text-sm text-ink-500">{l}</p></div>)}
          </div>
        </div>
        <div className="grid gap-6 pb-8 md:grid-cols-3">
          {[[Compass, 'Curated, not cluttered', 'Every product is hand-picked and quality-checked by our buying team.'], [Leaf, 'Responsible by design', 'Recycled packaging, carbon-neutral shipping and fair partnerships.'], [Heart, 'Customers first', 'Easy returns, real humans on support and rewards that add up.']].map(([I, t, d]) => <div key={t} className="rounded-3xl bg-ink-50 p-8 dark:bg-ink-900"><I className="text-brand-500" size={28} /><p className="mt-4 text-lg font-bold">{t}</p><p className="mt-2 text-sm text-ink-500 dark:text-ink-300">{d}</p></div>)}
        </div>
      </div>
    </PageTitle>
  )
}

export function Contact() {
  const { toast } = useStore()
  const [v, setV] = useState({ name: '', email: '', subject: 'Order enquiry', message: '' })
  const [err, setErr] = useState({})
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  const submit = async (e) => {
    e.preventDefault()
    const er = {}
    if (v.name.trim().length < 2) er.name = 'Enter your name'
    if (!EMAIL_RE.test(v.email)) er.email = 'Enter a valid email'
    if (v.message.trim().length < 10) er.message = 'Message should be at least 10 characters'
    setErr(er); if (Object.keys(er).length) return
    setBusy(true); await new Promise((r) => setTimeout(r, 800)); setBusy(false); setSent(true); toast("Message sent. We'll reply within 24 hours.")
  }
  return (
    <PageTitle title="Contact us">
      <div className="container-x py-8">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Contact' }]} />
        <h1 className="font-display text-4xl font-bold">Get in touch</h1>
        <p className="mt-2 text-ink-500">Questions about an order, a product or a partnership? We're here to help.</p>
        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_380px]">
          <div className="card p-6 sm:p-8">
            {sent ? <div className="py-12 text-center animate-scale-in"><Send className="mx-auto text-emerald-500" size={40} /><p className="mt-4 text-xl font-bold">Thanks, {v.name.split(' ')[0]}!</p><p className="mt-1 text-ink-500">We've received your message and will reply to {v.email} within 24 hours.</p></div> : (
              <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2" noValidate>
                <Field label="Your name" error={err.name}><input className={cx('input', err.name && 'input-error')} value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} /></Field>
                <Field label="Email" error={err.email}><input type="email" className={cx('input', err.email && 'input-error')} value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} /></Field>
                <div className="sm:col-span-2"><Field label="Subject"><select className="input" value={v.subject} onChange={(e) => setV({ ...v, subject: e.target.value })}>{['Order enquiry', 'Returns & refunds', 'Product question', 'Partnerships', 'Other'].map((s) => <option key={s}>{s}</option>)}</select></Field></div>
                <div className="sm:col-span-2"><Field label="Message" error={err.message}><textarea rows={5} className={cx('input', err.message && 'input-error')} value={v.message} onChange={(e) => setV({ ...v, message: e.target.value })} /></Field></div>
                <div><button disabled={busy} className="btn-primary">{busy ? <Spinner /> : <Send size={16} />}Send message</button></div>
              </form>
            )}
          </div>
          <div className="space-y-4">
            {[[Phone, 'Call us', '1800-123-4567 (toll free)'], [Mail, 'Email', 'support@velora.store'], [MapPin, 'Visit', 'Velora HQ, Lower Parel, Mumbai 400013'], [Clock, 'Hours', 'Mon–Sun, 9 AM – 10 PM IST']].map(([I, t, d]) => <div key={t} className="card flex items-center gap-4 p-5"><span className="grid h-12 w-12 place-items-center rounded-full bg-brand-50 text-brand-500 dark:bg-brand-500/10"><I size={20} /></span><div><p className="font-semibold">{t}</p><p className="text-sm text-ink-500 dark:text-ink-300">{d}</p></div></div>)}
          </div>
        </div>
      </div>
    </PageTitle>
  )
}

export function NotFound() {
  return <PageTitle title="Page not found"><Empty icon={Compass} title="Page not found" text="The page you're looking for doesn't exist or has moved." action={<Link to="/" className="btn-primary">Back to home</Link>} /></PageTitle>
}

