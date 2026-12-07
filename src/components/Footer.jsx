import { Link } from 'react-router-dom'
import { Mail, Phone, MapPin, ShieldCheck, Truck, RotateCcw, Headphones } from 'lucide-react'
import { Logo } from './ui'

const Social = ({ d, label }) => (
  <a href="#" onClick={(e) => e.preventDefault()} aria-label={label} className="grid h-9 w-9 place-items-center rounded-full bg-white/10 transition hover:bg-brand-500">
    <svg viewBox="0 0 24 24" className="h-4 w-4 fill-white"><path d={d} /></svg>
  </a>
)

export default function Footer() {
  const cols = [
    ['Shop', [['All products', '/shop'], ['Trending now', '/trending'], ['Deals & offers', '/deals'], ['New arrivals', '/shop?sort=newest'], ['Categories', '/categories']]],
    ['Account', [['My profile', '/account'], ['Orders & tracking', '/account/orders'], ['Wishlist', '/wishlist'], ['Compare', '/compare'], ['Cart', '/cart']]],
    ['Company', [['About us', '/about'], ['Contact', '/contact'], ['Admin dashboard', '/admin']]],
  ]
  return (
    <footer className="mt-24 bg-ink-950 text-ink-200">
      <div className="border-b border-white/10">
        <div className="container-x grid grid-cols-2 gap-6 py-8 md:grid-cols-4">
          {[[Truck, 'Free delivery', 'On orders above ₹999'], [RotateCcw, '30-day returns', 'Hassle-free exchanges'], [ShieldCheck, 'Secure payments', '256-bit SSL encryption'], [Headphones, '24/7 support', 'We are here to help']].map(([I, t, s]) => (
            <div key={t} className="flex items-center gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/5 text-brand-400"><I size={20} /></span>
              <div><p className="text-sm font-semibold text-white">{t}</p><p className="text-xs text-ink-400">{s}</p></div>
            </div>
          ))}
        </div>
      </div>
      <div className="container-x grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Logo light />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-400">Velora curates premium fashion, footwear, tech and lifestyle essentials, delivered fast with care. Shop beautifully.</p>
          <div className="mt-5 space-y-2 text-sm">
            <p className="flex items-center gap-2"><MapPin size={15} className="text-brand-400" />Lower Parel, Mumbai 400013</p>
            <p className="flex items-center gap-2"><Phone size={15} className="text-brand-400" />1800-123-4567 (toll free)</p>
            <p className="flex items-center gap-2"><Mail size={15} className="text-brand-400" />support@velora.store</p>
          </div>
          <div className="mt-5 flex gap-2">
            <Social label="Instagram" d="M12 7a5 5 0 100 10 5 5 0 000-10zm0 8.2A3.2 3.2 0 1112 8.8a3.2 3.2 0 010 6.4zM17.3 5.5a1.2 1.2 0 100 2.4 1.2 1.2 0 000-2.4zM12 2c-2.7 0-3 0-4.1.1C4.3 2.3 2.3 4.3 2.1 7.9 2 9 2 9.3 2 12s0 3 .1 4.1c.2 3.6 2.2 5.6 5.8 5.8 1.1.1 1.4.1 4.1.1s3 0 4.1-.1c3.6-.2 5.6-2.2 5.8-5.8.1-1.1.1-1.4.1-4.1s0-3-.1-4.1c-.2-3.6-2.2-5.6-5.8-5.8C15 2 14.7 2 12 2z" />
            <Social label="X" d="M17.7 3h3.1l-6.8 7.8L22 21h-6.3l-4.9-6.4L5.2 21H2.1l7.3-8.3L2 3h6.4l4.4 5.9L17.7 3zm-1.1 16.2h1.7L7.5 4.7H5.6l11 14.5z" />
            <Social label="Facebook" d="M14 8V6.1c0-.9.2-1.4 1.6-1.4H17V2h-2.6C11.3 2 10.3 3.6 10.3 6.3V8H8v3h2.3v11H14V11h2.6l.4-3H14z" />
            <Social label="YouTube" d="M23 7.2a3 3 0 00-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 001 7.2 31 31 0 00.5 12a31 31 0 00.5 4.8 3 3 0 002.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 002.1-2.1 31 31 0 00.5-4.8 31 31 0 00-.5-4.8zM9.7 15V9l5.8 3-5.8 3z" />
          </div>
        </div>
        {cols.map(([t, links]) => (
          <div key={t}>
            <p className="mb-4 text-sm font-bold uppercase tracking-wider text-white">{t}</p>
            <ul className="space-y-2.5 text-sm">{links.map(([l, to]) => <li key={l}><Link to={to} className="text-ink-400 transition hover:text-white">{l}</Link></li>)}</ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-3 py-6 text-xs text-ink-400 sm:flex-row">
          <p>© {new Date().getFullYear()} Velora Retail. All rights reserved. {import.meta.env.VITE_OFFLINE_IMAGES === 'true' ? 'Product illustrations are placeholders.' : 'Product photos via Unsplash.'}</p>
          <div className="flex items-center gap-2">
            {['VISA', 'Mastercard', 'RuPay', 'UPI', 'COD'].map((m) => <span key={m} className="rounded-md border border-white/15 px-2 py-1 font-semibold text-ink-300">{m}</span>)}
          </div>
        </div>
      </div>
    </footer>
  )
}
