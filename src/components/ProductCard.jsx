import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Heart, Eye, ArrowLeftRight, ShoppingBag, Zap } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { Rating, Price } from './ui'
import { cx, pctOff } from '../lib/utils'

export default function ProductCard({ product: p, className = '' }) {
  const { wishlist, toggleWishlist, compare, toggleCompare, addToCart, setQuickView } = useStore()
  const nav = useNavigate()
  const [loaded, setLoaded] = useState(false)
  const liked = wishlist.includes(p.id)
  const comparing = compare.includes(p.id)
  const off = pctOff(p.price, p.mrp)
  const needsOptions = p.sizes.length > 0

  const add = (buy) => {
    if (needsOptions) return setQuickView({ product: p, buy })
    addToCart(p, { color: p.colors[0]?.name || '' }, buy)
    if (buy) nav('/checkout')
  }

  return (
    <article className={cx('group relative flex flex-col', className)}>
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-ink-50 shadow-soft transition-shadow duration-300 group-hover:shadow-lift dark:bg-ink-800">
        <Link to={`/product/${p.id}`} aria-label={p.name}>
          {!loaded && <div className="skeleton absolute inset-0 rounded-none" />}
          <img src={p.thumbs?.[0] || p.images[0]} alt={p.name} loading="lazy" onLoad={() => setLoaded(true)}
            className={cx('h-full w-full object-cover transition duration-700 group-hover:scale-105', p.thumbs?.[1] && 'group-hover:opacity-0', loaded ? 'opacity-100' : 'opacity-0')} />
          {p.thumbs?.[1] && <img src={p.thumbs[1]} alt="" loading="lazy" className="absolute inset-0 h-full w-full scale-105 object-cover opacity-0 transition duration-700 group-hover:scale-100 group-hover:opacity-100" />}
        </Link>
        <div className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {off >= 30 && <span className="badge bg-brand-500 text-white">-{off}%</span>}
          {p.tags.includes('new') && <span className="badge bg-white/90 text-ink-900 backdrop-blur">New</span>}
          {p.tags.includes('bestseller') && <span className="badge bg-ink-900/85 text-gold-400 backdrop-blur">Bestseller</span>}
          {p.stock > 0 && p.stock <= 5 && <span className="badge bg-red-600 text-white">Only {p.stock} left</span>}
          {p.stock === 0 && <span className="badge bg-ink-500 text-white">Sold out</span>}
        </div>
        <div className="absolute right-3 top-3 flex flex-col gap-2">
          <button onClick={() => toggleWishlist(p)} aria-label={liked ? 'Remove from wishlist' : 'Add to wishlist'}
            className={cx('grid h-9 w-9 place-items-center rounded-full bg-white/90 shadow-soft backdrop-blur transition hover:scale-110 dark:bg-ink-900/80', liked ? 'text-brand-500' : 'text-ink-700 dark:text-ink-200')}>
            <Heart size={17} fill={liked ? 'currentColor' : 'none'} className={liked ? 'animate-scale-in' : ''} />
          </button>
          <button onClick={() => setQuickView({ product: p })} aria-label="Quick view"
            className="grid h-9 w-9 translate-x-12 place-items-center rounded-full bg-white/90 text-ink-700 shadow-soft backdrop-blur transition duration-300 hover:scale-110 group-hover:translate-x-0 dark:bg-ink-900/80 dark:text-ink-200 max-sm:translate-x-0">
            <Eye size={17} />
          </button>
          <button onClick={() => toggleCompare(p)} aria-label="Compare"
            className={cx('grid h-9 w-9 translate-x-12 place-items-center rounded-full shadow-soft backdrop-blur transition delay-75 duration-300 hover:scale-110 group-hover:translate-x-0 max-sm:hidden', comparing ? 'bg-ink-900 text-white' : 'bg-white/90 text-ink-700 dark:bg-ink-900/80 dark:text-ink-200')}>
            <ArrowLeftRight size={16} />
          </button>
        </div>
        <div className="absolute inset-x-3 bottom-3 flex translate-y-[120%] gap-2 transition duration-300 group-hover:translate-y-0 max-lg:hidden">
          <button disabled={p.stock === 0} onClick={() => add(false)} className="btn flex-1 bg-white/95 px-3 py-2 text-ink-900 shadow-soft backdrop-blur hover:bg-white"><ShoppingBag size={15} />Add</button>
          <button disabled={p.stock === 0} onClick={() => add(true)} className="btn flex-1 bg-ink-900 px-3 py-2 text-white hover:bg-brand-500"><Zap size={15} />Buy now</button>
        </div>
      </div>
      <div className="mt-3 flex flex-1 flex-col gap-1 px-0.5">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">{p.brand}</p>
        <Link to={`/product/${p.id}`} className="line-clamp-1 text-sm font-semibold text-ink-900 hover:text-brand-600 dark:text-white">{p.name}</Link>
        <Rating value={p.rating} count={p.reviewCount} size={12} />
        <div className="mt-0.5"><Price price={p.price} mrp={p.mrp} /></div>
        {p.colors.length > 1 && (
          <div className="mt-1 flex gap-1">{p.colors.map((c) => <span key={c.name} title={c.name} className="h-3 w-3 rounded-full ring-1 ring-ink-200 dark:ring-ink-600" style={{ background: c.hex }} />)}</div>
        )}
        <div className="mt-2 flex gap-2 lg:hidden">
          <button disabled={p.stock === 0} onClick={() => add(false)} className="btn-outline flex-1 px-2 py-1.5 text-xs"><ShoppingBag size={13} />Add</button>
          <button disabled={p.stock === 0} onClick={() => add(true)} className="btn-primary flex-1 px-2 py-1.5 text-xs">Buy now</button>
        </div>
      </div>
    </article>
  )
}
