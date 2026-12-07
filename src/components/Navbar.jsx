import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { Search, Heart, ShoppingBag, User, Sun, Moon, Bell, Menu, X, ChevronDown, LogOut, Package, LayoutDashboard, Award, ArrowLeftRight, Sparkles } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { Logo, Drawer } from './ui'
import { searchProducts } from '../lib/search'
import { cx, inr } from '../lib/utils'

const LINKS = [
  { to: '/', label: 'Home', end: true }, { to: '/shop', label: 'Shop' }, { to: '/categories', label: 'Categories', mega: true },
  { to: '/trending', label: 'Trending' }, { to: '/deals', label: 'Deals' }, { to: '/about', label: 'About Us' }, { to: '/contact', label: 'Contact' },
]

function SearchBox({ onDone, autoFocus }) {
  const { products } = useStore()
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const nav = useNavigate()
  const box = useRef(null)
  const results = q.trim().length >= 1 ? searchProducts(products, q).slice(0, 6) : []
  const popular = ['Headphones', 'Sneakers', 'Leather bag', 'Watch', 'Perfume']

  useEffect(() => {
    const h = (e) => !box.current?.contains(e.target) && setOpen(false)
    document.addEventListener('mousedown', h); return () => document.removeEventListener('mousedown', h)
  }, [])
  const go = (path) => { setOpen(false); setQ(''); onDone?.(); nav(path) }
  const submit = (e) => {
    e.preventDefault()
    if (active >= 0 && results[active]) return go(`/product/${results[active].id}`)
    if (q.trim()) go(`/shop?q=${encodeURIComponent(q.trim())}`)
  }
  const key = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(results.length - 1, a + 1)) }
    if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(-1, a - 1)) }
    if (e.key === 'Escape') setOpen(false)
  }
  const hl = (text) => {
    const t = q.trim(); const i = text.toLowerCase().indexOf(t.toLowerCase())
    if (!t || i < 0) return text
    return <>{text.slice(0, i)}<mark className="rounded bg-brand-100 px-0.5 text-ink-900 dark:bg-brand-500/30 dark:text-white">{text.slice(i, i + t.length)}</mark>{text.slice(i + t.length)}</>
  }
  return (
    <div ref={box} className="relative w-full">
      <form onSubmit={submit} role="search">
        <Search size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" />
        <input value={q} autoFocus={autoFocus} onChange={(e) => { setQ(e.target.value); setOpen(true); setActive(-1) }} onFocus={() => setOpen(true)} onKeyDown={key}
          placeholder="Search for products, brands and more" aria-label="Search products"
          className="h-11 w-full rounded-full border border-transparent bg-ink-50 pl-11 pr-4 text-sm transition placeholder:text-ink-400 focus:border-ink-200 focus:bg-white focus:outline-none dark:bg-ink-800 dark:focus:border-ink-600 dark:focus:bg-ink-900" />
      </form>
      {open && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 animate-scale-in overflow-hidden rounded-2xl border border-ink-100 bg-white shadow-lift dark:border-ink-800 dark:bg-ink-900">
          {q.trim() ? (results.length ? (
            <ul>
              {results.map((p, i) => (
                <li key={p.id}>
                  <button onMouseEnter={() => setActive(i)} onClick={() => go(`/product/${p.id}`)} className={cx('flex w-full items-center gap-3 px-4 py-2.5 text-left transition', active === i && 'bg-ink-50 dark:bg-ink-800')}>
                    <img src={p.thumbs[0]} alt="" className="h-11 w-11 rounded-lg object-cover" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{hl(p.name)}</span>
                      <span className="text-xs capitalize text-ink-400">in {p.category}</span>
                    </span>
                    <span className="text-sm font-semibold">{inr(p.price)}</span>
                  </button>
                </li>
              ))}
              <li><button onClick={submit} className="w-full border-t border-ink-100 px-4 py-3 text-left text-sm font-semibold text-brand-600 hover:bg-ink-50 dark:border-ink-800 dark:hover:bg-ink-800">See all results for “{q}”</button></li>
            </ul>
          ) : <p className="px-4 py-6 text-center text-sm text-ink-400">No products match “{q}”. Try “bag” or “sneakers”.</p>) : (
            <div className="p-4">
              <p className="label">Popular searches</p>
              <div className="flex flex-wrap gap-2">{popular.map((s) => <button key={s} onClick={() => go(`/shop?q=${encodeURIComponent(s)}`)} className="chip">{s}</button>)}</div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function Notifications() {
  const { notifications, setNotifications } = useStore()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const unread = notifications.filter((n) => !n.read).length
  useEffect(() => { const h = (e) => !ref.current?.contains(e.target) && setOpen(false); document.addEventListener('mousedown', h); return () => document.removeEventListener('mousedown', h) }, [])
  return (
    <div ref={ref} className="relative">
      <button className="icon-btn" onClick={() => setOpen(!open)} aria-label={`Notifications (${unread} unread)`}>
        <Bell size={19} />
        {unread > 0 && <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-brand-500 ring-2 ring-white dark:ring-ink-950" />}
      </button>
      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-80 animate-scale-in overflow-hidden rounded-2xl border border-ink-100 bg-white shadow-lift dark:border-ink-800 dark:bg-ink-900 max-sm:-right-20">
          <div className="flex items-center justify-between border-b border-ink-100 px-4 py-3 dark:border-ink-800">
            <p className="font-semibold">Notifications</p>
            <button onClick={() => setNotifications((n) => n.map((x) => ({ ...x, read: true })))} className="text-xs font-semibold text-brand-600">Mark all read</button>
          </div>
          <ul className="max-h-96 overflow-y-auto">
            {notifications.length === 0 && <li className="p-6 text-center text-sm text-ink-400">You're all caught up.</li>}
            {notifications.map((n) => (
              <li key={n.id} className={cx('border-b border-ink-50 px-4 py-3 last:border-0 dark:border-ink-800', !n.read && 'bg-brand-50/60 dark:bg-brand-500/5')}>
                <p className="text-sm font-semibold">{n.title}</p>
                <p className="mt-0.5 text-xs text-ink-500 dark:text-ink-300">{n.body}</p>
                <p className="mt-1 text-[10px] uppercase tracking-wider text-ink-400">{new Date(n.at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

function UserMenu() {
  const { user, logout } = useStore()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const loc = useLocation()
  useEffect(() => setOpen(false), [loc.pathname])
  useEffect(() => { const h = (e) => !ref.current?.contains(e.target) && setOpen(false); document.addEventListener('mousedown', h); return () => document.removeEventListener('mousedown', h) }, [])
  if (!user) return <Link to="/login" className="icon-btn" aria-label="Login"><User size={19} /></Link>
  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(!open)} className="ml-1 grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-brand-400 to-brand-700 text-sm font-bold text-white ring-2 ring-white transition hover:scale-105 dark:ring-ink-950" aria-label="Account menu">
        {user.name?.[0]?.toUpperCase()}
      </button>
      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-60 animate-scale-in overflow-hidden rounded-2xl border border-ink-100 bg-white p-2 shadow-lift dark:border-ink-800 dark:bg-ink-900">
          <div className="px-3 py-2">
            <p className="truncate font-semibold">{user.name}</p>
            <p className="truncate text-xs text-ink-400">{user.email}</p>
            <p className="mt-2 inline-flex items-center gap-1 rounded-full bg-gold-400/20 px-2 py-0.5 text-xs font-bold text-gold-500"><Award size={12} />{user.points || 0} points</p>
          </div>
          {[['/account', 'My profile', User], ['/account/orders', 'Orders & tracking', Package], ['/wishlist', 'Wishlist', Heart], ['/compare', 'Compare', ArrowLeftRight]].map(([to, l, I]) => (
            <Link key={to} to={to} className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm hover:bg-ink-50 dark:hover:bg-ink-800"><I size={16} />{l}</Link>
          ))}
          {user.role === 'admin' && <Link to="/admin" className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold text-brand-600 hover:bg-ink-50 dark:hover:bg-ink-800"><LayoutDashboard size={16} />Admin dashboard</Link>}
          <button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10"><LogOut size={16} />Sign out</button>
        </div>
      )}
    </div>
  )
}

export default function Navbar() {
  const { theme, toggleTheme, cartCount, wishlist, setCartOpen, categories, user } = useStore()
  const [scrolled, setScrolled] = useState(false)
  const [mobile, setMobile] = useState(false)
  const [mobileSearch, setMobileSearch] = useState(false)
  const loc = useLocation()
  useEffect(() => { const f = () => setScrolled(window.scrollY > 8); f(); window.addEventListener('scroll', f, { passive: true }); return () => window.removeEventListener('scroll', f) }, [])
  useEffect(() => { setMobile(false); setMobileSearch(false) }, [loc.pathname, loc.search])

  return (
    <>
      <div className="relative overflow-hidden bg-ink-900 py-2 text-xs font-medium text-white dark:bg-black">
        <div className="flex w-max animate-marquee gap-12 whitespace-nowrap">
          {[0, 1].map((k) => (
            <div key={k} className="flex gap-12">
              <span>🎉 Festive Season Sale: extra 25% off with <b className="text-gold-400">FESTIVE25</b></span>
              <span>🚚 Free delivery on orders above ₹999</span>
              <span>🎁 Spin the wheel for a surprise discount</span>
              <span>⭐ Earn 5 loyalty points on every ₹100</span>
              <span>↩️ 30-day easy returns</span>
            </div>
          ))}
        </div>
      </div>
      <header className={cx('sticky top-0 z-50 transition-all duration-300', scrolled ? 'border-b border-ink-100 bg-white/85 shadow-soft backdrop-blur-xl dark:border-ink-800 dark:bg-ink-950/85' : 'bg-white dark:bg-ink-950')}>
        <div className="container-x flex h-16 items-center gap-3 lg:h-[72px] lg:gap-6">
          <button className="icon-btn lg:hidden" onClick={() => setMobile(true)} aria-label="Open menu"><Menu size={20} /></button>
          <Logo />
          <nav className="ml-4 hidden items-center gap-1 xl:flex" aria-label="Main">
            {LINKS.map((l) => l.mega ? (
              <div key={l.to} className="group relative">
                <NavLink to={l.to} className={({ isActive }) => cx('flex items-center gap-1 rounded-full px-3 py-2 text-sm font-medium transition hover:text-brand-600', isActive && 'text-brand-600')}>{l.label}<ChevronDown size={14} className="transition group-hover:rotate-180" /></NavLink>
                <div className="invisible absolute left-1/2 top-full z-50 w-[560px] -translate-x-1/2 translate-y-2 pt-3 opacity-0 transition-all duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                  <div className="grid grid-cols-4 gap-3 rounded-2xl border border-ink-100 bg-white p-4 shadow-lift dark:border-ink-800 dark:bg-ink-900">
                    {categories.map((c) => (
                      <Link key={c.id} to={`/shop?category=${c.id}`} className="group/c text-center">
                        <div className="aspect-square overflow-hidden rounded-xl"><img src={c.image} alt="" className="h-full w-full object-cover transition duration-500 group-hover/c:scale-110" /></div>
                        <p className="mt-1.5 text-xs font-semibold">{c.name}</p>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => cx('rounded-full px-3 py-2 text-sm font-medium transition hover:text-brand-600', isActive && 'text-brand-600')}>{l.label}</NavLink>
            ))}
          </nav>
          <div className="ml-auto hidden max-w-md flex-1 md:block"><SearchBox /></div>
          <div className="ml-auto flex items-center md:ml-0">
            <button className="icon-btn md:hidden" onClick={() => setMobileSearch((s) => !s)} aria-label="Search"><Search size={19} /></button>
            <button className="icon-btn" onClick={toggleTheme} aria-label="Toggle dark mode">{theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}</button>
            <span className="hidden sm:block"><Notifications /></span>
            <Link to="/wishlist" className="icon-btn hidden sm:inline-flex" aria-label="Wishlist">
              <Heart size={19} />{wishlist.length > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-brand-500 px-1 text-[10px] font-bold text-white">{wishlist.length}</span>}
            </Link>
            <button className="icon-btn" onClick={() => setCartOpen(true)} aria-label={`Cart (${cartCount} items)`}>
              <ShoppingBag size={19} />{cartCount > 0 && <span key={cartCount} className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 animate-scale-in place-items-center rounded-full bg-ink-900 px-1 text-[10px] font-bold text-white dark:bg-white dark:text-ink-900">{cartCount}</span>}
            </button>
            <UserMenu />
          </div>
        </div>
        {mobileSearch && <div className="container-x pb-3 md:hidden animate-fade-in"><SearchBox autoFocus onDone={() => setMobileSearch(false)} /></div>}
      </header>

      <Drawer open={mobile} onClose={() => setMobile(false)} side="left">
        <div className="flex items-center justify-between border-b border-ink-100 p-4 dark:border-ink-800">
          <Logo /><button className="icon-btn" onClick={() => setMobile(false)} aria-label="Close menu"><X size={20} /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          <nav className="space-y-1">
            {LINKS.map((l) => <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => cx('block rounded-xl px-4 py-3 font-medium', isActive ? 'bg-ink-900 text-white dark:bg-white dark:text-ink-900' : 'hover:bg-ink-50 dark:hover:bg-ink-800')}>{l.label}</NavLink>)}
          </nav>
          <p className="label mt-6 px-1">Shop by category</p>
          <div className="grid grid-cols-4 gap-2">
            {categories.map((c) => (
              <Link key={c.id} to={`/shop?category=${c.id}`} className="text-center">
                <img src={c.image} alt="" className="aspect-square w-full rounded-xl object-cover" /><span className="mt-1 block text-[11px] font-medium">{c.name}</span>
              </Link>
            ))}
          </div>
          <div className="mt-6 grid grid-cols-2 gap-2">
            <Link to="/wishlist" className="btn-outline"><Heart size={16} />Wishlist</Link>
            <Link to={user ? '/account' : '/login'} className="btn-primary"><User size={16} />{user ? 'Account' : 'Login'}</Link>
            {user?.role === 'admin' && <Link to="/admin" className="btn-accent col-span-2"><LayoutDashboard size={16} />Admin dashboard</Link>}
          </div>
          <div className="mt-6 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 p-4 text-white">
            <p className="flex items-center gap-2 font-semibold"><Sparkles size={16} />Festive Offer</p>
            <p className="mt-1 text-sm opacity-90">Extra 25% off with code FESTIVE25</p>
          </div>
        </div>
      </Drawer>
    </>
  )
}
