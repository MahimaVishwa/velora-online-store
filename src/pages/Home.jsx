import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Zap, Flame, Copy, Quote, Mail, Sparkles, ChevronLeft, ChevronRight } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { ProductRail, ProductGrid } from '../components/ProductRail'
import { SectionHeader, Countdown, Rating, PageTitle, Spinner } from '../components/ui'
import { img, TESTIMONIALS } from '../data/catalog'
import { db } from '../lib/db'
import { EMAIL_RE, cx } from '../lib/utils'

const SLIDES = [
  { eyebrow: 'Festive Season Sale', title: 'Celebrate in style.', text: 'Up to 50% off across fashion, watches and gifting. Extra 25% off with FESTIVE25.', cta: ['Shop the sale', '/deals'], image: 'photo-1483985988355-763728e1935b', tint: 'from-ink-950/85 via-ink-950/50' },
  { eyebrow: 'New Season Edit', title: 'Wardrobe essentials, refined.', text: 'Tailored blazers, buttery leather and everyday tees made to last.', cta: ['Explore fashion', '/shop?category=fashion'], image: 'photo-1529139574466-a303027c1d8b', tint: 'from-brand-900/85 via-brand-900/40' },
  { eyebrow: 'Sound, perfected', title: 'Hear every detail.', text: 'Noise-cancelling headphones from ₹3,499 with free 2-day delivery.', cta: ['Shop audio', '/shop?category=electronics'], image: 'photo-1505740420928-5e560c06d30e', tint: 'from-ink-950/90 via-ink-900/40' },
]

function Hero() {
  const [i, setI] = useState(0)
  useEffect(() => { const t = setInterval(() => setI((x) => (x + 1) % SLIDES.length), 6000); return () => clearInterval(t) }, [])
  return (
    <section className="container-x pt-4 sm:pt-6">
      <div className="relative h-[480px] overflow-hidden rounded-3xl sm:h-[540px] lg:h-[580px]">
        {SLIDES.map((s, k) => (
          <div key={k} className={cx('absolute inset-0 transition-opacity duration-1000', k === i ? 'opacity-100' : 'pointer-events-none opacity-0')} aria-hidden={k !== i}>
            <img src={img(s.image, 1800)} alt="" className={cx('h-full w-full object-cover transition-transform duration-[7000ms]', k === i ? 'scale-105' : 'scale-100')} fetchpriority={k === 0 ? 'high' : 'low'} />
            <div className={cx('absolute inset-0 bg-gradient-to-r to-transparent', s.tint)} />
            {k === i && (
              <div className="absolute inset-0 flex items-center">
                <div className="max-w-xl px-6 text-white sm:px-12 lg:px-16">
                  <p className="mb-4 inline-flex animate-fade-up items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] backdrop-blur"><Sparkles size={14} className="text-gold-400" />{s.eyebrow}</p>
                  <h1 className="animate-fade-up font-display text-4xl font-bold leading-[1.05] text-balance sm:text-5xl lg:text-7xl" style={{ animationDelay: '100ms' }}>{s.title}</h1>
                  <p className="mt-5 max-w-md animate-fade-up text-base text-white/85 sm:text-lg" style={{ animationDelay: '200ms' }}>{s.text}</p>
                  <div className="mt-8 flex animate-fade-up flex-wrap gap-3" style={{ animationDelay: '300ms' }}>
                    <Link to={s.cta[1]} className="btn bg-white px-7 py-3.5 text-ink-900 hover:bg-brand-500 hover:text-white">{s.cta[0]}<ArrowRight size={16} /></Link>
                    <Link to="/shop" className="btn border border-white/40 px-7 py-3.5 text-white backdrop-blur hover:bg-white/10">Browse all</Link>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
        <div className="absolute bottom-6 left-6 flex gap-2 sm:left-12 lg:left-16">
          {SLIDES.map((_, k) => <button key={k} onClick={() => setI(k)} aria-label={`Slide ${k + 1}`} className={cx('h-1.5 rounded-full transition-all', k === i ? 'w-10 bg-white' : 'w-4 bg-white/40')} />)}
        </div>
        <div className="absolute bottom-5 right-5 hidden gap-2 sm:flex">
          <button onClick={() => setI((i + SLIDES.length - 1) % SLIDES.length)} className="grid h-11 w-11 place-items-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white hover:text-ink-900" aria-label="Previous"><ChevronLeft /></button>
          <button onClick={() => setI((i + 1) % SLIDES.length)} className="grid h-11 w-11 place-items-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white hover:text-ink-900" aria-label="Next"><ChevronRight /></button>
        </div>
      </div>
    </section>
  )
}

function Categories() {
  const { categories, products } = useStore()
  return (
    <section className="container-x mt-16 sm:mt-20">
      <SectionHeader eyebrow="Explore" title="Shop by category" to="/categories" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-5">
        {categories.slice(0, 8).map((c, i) => (
          <Link key={c.id} to={`/shop?category=${c.id}`} className="group relative overflow-hidden rounded-2xl animate-fade-up" style={{ animationDelay: `${i * 50}ms` }}>
            <img src={c.image} alt={c.name} loading="lazy" className="aspect-[4/5] w-full object-cover transition duration-700 group-hover:scale-110 sm:aspect-square" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950/80 via-ink-950/10 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-4 text-white">
              <p className="font-display text-lg font-bold sm:text-xl">{c.name}</p>
              <p className="flex items-center gap-1 text-xs text-white/80">{products.filter((p) => p.category === c.id).length} products<ArrowRight size={12} className="transition group-hover:translate-x-1" /></p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}

function FlashSale() {
  const { products, loading } = useStore()
  const end = useMemo(() => { const d = new Date(); d.setHours(23, 59, 59, 999); return d.getTime() }, [])
  const items = products.filter((p) => p.tags.includes('flash'))
  return (
    <section className="container-x mt-16 sm:mt-20">
      <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-ink-950 via-ink-900 to-brand-900 p-6 text-white sm:p-10">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-6">
          <div>
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-gold-400"><Zap size={14} fill="currentColor" />Flash Sale</p>
            <h2 className="mt-2 font-display text-3xl font-bold sm:text-4xl">Deals end at midnight</h2>
            <p className="mt-1 text-sm text-white/70">Extra-low prices on bestsellers. While stocks last.</p>
          </div>
          <Countdown to={end} />
        </div>
        <div className="[&_.text-ink-900]:text-white [&_a.text-ink-900]:text-white [&_p.text-ink-400]:text-white/60">
          <ProductRail products={items} loading={loading} />
        </div>
      </div>
    </section>
  )
}

function Offers() {
  const { toast, applyCoupon, allCoupons } = useStore()
  const copy = (c) => { navigator.clipboard?.writeText(c); const e = applyCoupon(c); toast(e ? `Code ${c} copied. ${e}` : `Code ${c} copied & applied`, e ? 'info' : 'success') }
  const codes = allCoupons.filter((c) => !c.code.startsWith('SPIN')).slice(0, 4)
  return (
    <section className="container-x mt-16 sm:mt-20">
      <SectionHeader eyebrow="Special offers" title="Save more on every order" />
      <div className="grid gap-5 lg:grid-cols-2">
        <Link to="/shop?category=watches" className="group relative h-72 overflow-hidden rounded-3xl">
          <img src={img('photo-1524592094714-0f0654e20314', 1200)} alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink-950/80 to-transparent" />
          <div className="absolute inset-0 flex flex-col justify-center p-8 text-white">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-400">Watch week</p>
            <p className="mt-2 font-display text-4xl font-bold">Flat 35% off</p>
            <p className="mt-1 text-white/80">On Aurum & Co timepieces</p>
            <span className="mt-5 inline-flex w-fit items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-ink-900 transition group-hover:bg-brand-500 group-hover:text-white">Shop watches<ArrowRight size={15} /></span>
          </div>
        </Link>
        <Link to="/shop?category=beauty" className="group relative h-72 overflow-hidden rounded-3xl">
          <img src={img('photo-1615397349754-cfa2066a298e', 1200)} alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-900/80 to-transparent" />
          <div className="absolute inset-0 flex flex-col justify-center p-8 text-white">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-200">Glow edit</p>
            <p className="mt-2 font-display text-4xl font-bold">Buy 2, get 1 free</p>
            <p className="mt-1 text-white/80">Skincare & fragrance by Luma</p>
            <span className="mt-5 inline-flex w-fit items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-ink-900 transition group-hover:bg-ink-900 group-hover:text-white">Shop beauty<ArrowRight size={15} /></span>
          </div>
        </Link>
      </div>
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {codes.map((c) => (
          <button key={c.code} onClick={() => copy(c.code)} className="group flex items-center justify-between rounded-2xl border-2 border-dashed border-ink-200 p-4 text-left transition hover:border-brand-500 hover:bg-brand-50/50 dark:border-ink-700 dark:hover:bg-brand-500/5">
            <div><p className="font-mono text-lg font-bold text-brand-600">{c.code}</p><p className="text-xs text-ink-500 dark:text-ink-300">{c.description}</p></div>
            <Copy size={18} className="text-ink-300 transition group-hover:text-brand-500" />
          </button>
        ))}
      </div>
    </section>
  )
}

function FestiveBanner() {
  return (
    <section className="container-x mt-16 sm:mt-20">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-brand-600 via-brand-500 to-gold-500 p-8 text-white sm:p-12">
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -bottom-20 left-1/3 h-64 w-64 rounded-full bg-gold-400/30 blur-3xl" />
        <div className="relative grid items-center gap-8 lg:grid-cols-2">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.25em]">🪔 Festive Gifting Store</p>
            <h2 className="mt-3 font-display text-4xl font-bold leading-tight sm:text-5xl">Gifts they'll treasure, prices you'll love.</h2>
            <p className="mt-4 max-w-md text-white/90">Free gift wrapping, personalised notes and an extra 25% off on orders above ₹4,999 with code <b>FESTIVE25</b>.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/deals" className="btn bg-white px-7 py-3.5 text-ink-900 hover:bg-ink-900 hover:text-white">Shop gifts<ArrowRight size={16} /></Link>
            </div>
          </div>
          <div className="relative hidden h-72 lg:block">
            <img src={img('photo-1760565030243-c92ed557e8da', 900)} alt="" loading="lazy" className="absolute right-0 top-0 h-72 w-80 rotate-3 rounded-3xl object-cover shadow-2xl transition hover:rotate-0" />
            <img src={img('photo-1614179689702-355944cd0918', 600)} alt="" loading="lazy" className="absolute left-8 top-10 h-56 w-56 -rotate-6 rounded-3xl object-cover shadow-2xl transition hover:rotate-0" />
          </div>
        </div>
      </div>
    </section>
  )
}

function Testimonials() {
  return (
    <section className="mt-16 bg-ink-50 py-16 dark:bg-ink-900/50 sm:mt-20 sm:py-20">
      <div className="container-x">
        <SectionHeader eyebrow="Loved by 2M+ shoppers" title="What our customers say" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {TESTIMONIALS.map((t, i) => (
            <figure key={t.name} className="card flex flex-col p-6 transition duration-300 hover:-translate-y-1 hover:shadow-lift animate-fade-up" style={{ animationDelay: `${i * 80}ms` }}>
              <Quote className="text-brand-300" size={28} />
              <blockquote className="mt-3 flex-1 text-sm leading-relaxed text-ink-600 dark:text-ink-200">“{t.text}”</blockquote>
              <Rating value={t.rating} className="mt-4" />
              <figcaption className="mt-3 flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-ink-700 to-ink-900 font-bold text-white">{t.name[0]}</span>
                <span><span className="block text-sm font-semibold">{t.name}</span><span className="text-xs text-ink-400">Verified buyer · {t.city}</span></span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Newsletter() {
  const { toast } = useStore()
  const [email, setEmail] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const submit = async (e) => {
    e.preventDefault()
    if (!EMAIL_RE.test(email)) return setErr('Please enter a valid email address.')
    setErr(''); setBusy(true)
    try { await db.subscribe(email.toLowerCase()); setDone(true); toast('Subscribed! Check your inbox for 10% off.') } catch (x) { setErr(x.message) }
    setBusy(false)
  }
  return (
    <section className="container-x mt-16 sm:mt-20">
      <div className="relative overflow-hidden rounded-3xl bg-ink-900 px-6 py-12 text-center text-white dark:bg-ink-800 sm:px-12 sm:py-16">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 20% 20%, #f45b2a 0, transparent 40%), radial-gradient(circle at 80% 80%, #d4a64a 0, transparent 40%)' }} />
        <div className="relative mx-auto max-w-xl">
          <Mail className="mx-auto text-brand-400" size={32} />
          <h2 className="mt-4 font-display text-3xl font-bold sm:text-4xl">Get 10% off your first order</h2>
          <p className="mt-2 text-white/70">Join the Velora list for early access to drops, private sales and style notes.</p>
          {done ? <p className="mt-8 animate-scale-in rounded-2xl bg-white/10 p-4 font-semibold">🎉 You're in! Use code <span className="text-gold-400">WELCOME10</span> at checkout.</p> : (
            <form onSubmit={submit} className="mt-8 flex flex-col gap-3 sm:flex-row" noValidate>
              <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="you@example.com" aria-label="Email address" className="h-12 flex-1 rounded-full border border-white/20 bg-white/10 px-5 text-white placeholder-white/50 backdrop-blur focus:border-white focus:outline-none" />
              <button disabled={busy} className="btn-accent h-12 px-8">{busy ? <Spinner /> : 'Subscribe'}</button>
            </form>
          )}
          {err && <p className="mt-2 text-sm text-red-300">{err}</p>}
        </div>
      </div>
    </section>
  )
}

export default function Home() {
  const { products, loading, recommended, recent, byId, error, reload } = useStore()
  const trending = products.filter((p) => p.tags.includes('trending'))
  const best = [...products].sort((a, b) => b.sold - a.sold).slice(0, 8)
  const fresh = [...products].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 10)
  const recentItems = recent.map((id) => byId[id]).filter(Boolean)
  if (error) return <div className="container-x py-24 text-center"><p className="text-lg font-semibold">Something went wrong loading the store.</p><p className="mt-1 text-sm text-ink-400">{error}</p><button onClick={reload} className="btn-primary mt-6">Try again</button></div>
  return (
    <PageTitle title="">
      <Hero />
      <div className="container-x mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[['2M+', 'Happy customers'], ['50K+', 'Products delivered daily'], ['4.8★', 'Average rating'], ['500+', 'Cities served']].map(([n, l]) => (
          <div key={l} className="rounded-2xl bg-ink-50 p-4 text-center dark:bg-ink-900"><p className="font-display text-2xl font-bold">{n}</p><p className="text-xs text-ink-500 dark:text-ink-300">{l}</p></div>
        ))}
      </div>
      <Categories />
      <FlashSale />
      <section className="container-x mt-16 sm:mt-20">
        <SectionHeader eyebrow={<span className="inline-flex items-center gap-1"><Flame size={14} />Hot right now</span>} title="Trending products" subtitle="What everyone is adding to their bags this week." to="/trending" />
        <ProductRail products={trending} loading={loading} />
      </section>
      <section className="container-x mt-16 sm:mt-20">
        <SectionHeader eyebrow="Most loved" title="Best sellers" to="/shop?sort=popular" />
        <ProductGrid products={best} loading={loading} />
      </section>
      <Offers />
      <section className="container-x mt-16 sm:mt-20">
        <SectionHeader eyebrow="Just landed" title="New arrivals" to="/shop?sort=newest" />
        <ProductRail products={fresh} loading={loading} />
      </section>
      <FestiveBanner />
      <section className="container-x mt-16 sm:mt-20">
        <SectionHeader eyebrow="Picked for you" title="Recommended for you" subtitle="Personalised from what you browse and love. The more you explore, the smarter it gets." />
        <ProductRail products={recommended} loading={loading} />
      </section>
      {recentItems.length > 0 && (
        <section className="container-x mt-16 sm:mt-20">
          <SectionHeader eyebrow="Pick up where you left off" title="Recently viewed" />
          <ProductRail products={recentItems} />
        </section>
      )}
      <Testimonials />
      <Newsletter />
    </PageTitle>
  )
}
