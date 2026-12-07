import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Star, X, ChevronRight } from 'lucide-react'
import { cx, inr, pctOff } from '../lib/utils'

export function Logo({ className = '', light }) {
  return (
    <Link to="/" className={cx('group flex items-center gap-2', className)} aria-label="Velora home">
      <span className="relative grid h-9 w-9 place-items-center overflow-hidden rounded-xl bg-ink-900 shadow-soft transition-transform duration-300 group-hover:rotate-6 dark:bg-white">
        <svg viewBox="0 0 32 32" className="h-5 w-5"><path d="M5 7h5l6 15 6-15h5L18.5 27h-5z" className="fill-brand-500" /></svg>
      </span>
      <span className={cx('font-display text-2xl font-extrabold tracking-tight', light ? 'text-white' : 'text-ink-900 dark:text-white')}>
        Velora<span className="text-brand-500">.</span>
      </span>
    </Link>
  )
}

export function Rating({ value, count, size = 14, className = '' }) {
  return (
    <div className={cx('flex items-center gap-1.5', className)}>
      <div className="flex" aria-label={`Rated ${value} out of 5`}>
        {[1, 2, 3, 4, 5].map((i) => (
          <span key={i} className="relative" style={{ width: size, height: size }}>
            <Star size={size} className="absolute text-ink-200 dark:text-ink-700" fill="currentColor" strokeWidth={0} />
            <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${Math.max(0, Math.min(1, value - i + 1)) * 100}%` }}>
              <Star size={size} className="text-gold-500" fill="currentColor" strokeWidth={0} />
            </span>
          </span>
        ))}
      </div>
      {count != null && <span className="text-xs text-ink-400">({count.toLocaleString('en-IN')})</span>}
    </div>
  )
}

export function Price({ price, mrp, size = 'md' }) {
  const off = pctOff(price, mrp)
  const big = size === 'lg'
  return (
    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
      <span className={cx('font-bold text-ink-900 dark:text-white', big ? 'text-3xl' : 'text-base')}>{inr(price)}</span>
      {off > 0 && <span className={cx('text-ink-400 line-through', big ? 'text-lg' : 'text-xs')}>{inr(mrp)}</span>}
      {off > 0 && <span className={cx('font-bold text-emerald-600 dark:text-emerald-400', big ? 'text-lg' : 'text-xs')}>{off}% off</span>}
    </div>
  )
}

export function Modal({ open, onClose, children, className = '', label }) {
  useEffect(() => {
    if (!open) return
    const k = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', k)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', k); document.body.style.overflow = '' }
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center p-0 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={label}>
      <div className="absolute inset-0 animate-fade-in bg-ink-950/60 backdrop-blur-sm" onClick={onClose} />
      <div className={cx('relative max-h-[92vh] w-full animate-scale-in overflow-y-auto rounded-t-3xl bg-white shadow-2xl dark:bg-ink-900 sm:rounded-3xl', className)}>
        <button onClick={onClose} className="icon-btn absolute right-3 top-3 z-10 bg-white/80 backdrop-blur dark:bg-ink-800/80" aria-label="Close"><X size={18} /></button>
        {children}
      </div>
    </div>
  )
}

export function Drawer({ open, onClose, children, side = 'right', className = '' }) {
  useEffect(() => {
    if (!open) return
    const k = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', k); document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', k); document.body.style.overflow = '' }
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[65]">
      <div className="absolute inset-0 animate-fade-in bg-ink-950/50 backdrop-blur-sm" onClick={onClose} />
      <aside className={cx('absolute top-0 flex h-full w-full max-w-md flex-col bg-white shadow-2xl dark:bg-ink-900', side === 'right' ? 'right-0 animate-slide-in' : 'left-0 animate-fade-in', className)}>
        {children}
      </aside>
    </div>
  )
}

export function SectionHeader({ eyebrow, title, subtitle, action, to }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 sm:mb-8">
      <div>
        {eyebrow && <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-brand-500">{eyebrow}</p>}
        <h2 className="section-title">{title}</h2>
        {subtitle && <p className="mt-2 max-w-xl text-sm text-ink-500 dark:text-ink-300">{subtitle}</p>}
      </div>
      {to && <Link to={to} className="group inline-flex items-center gap-1 text-sm font-semibold text-ink-900 dark:text-white">{action || 'View all'}<ChevronRight size={16} className="transition group-hover:translate-x-1" /></Link>}
    </div>
  )
}

export function Countdown({ to, compact, className = '' }) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t) }, [])
  const diff = Math.max(0, to - now)
  const parts = [Math.floor(diff / 3600000), Math.floor((diff / 60000) % 60), Math.floor((diff / 1000) % 60)]
  const labels = ['Hrs', 'Min', 'Sec']
  if (compact) return <span className={cx('font-mono font-bold tabular-nums', className)}>{parts.map((p) => String(p).padStart(2, '0')).join(':')}</span>
  return (
    <div className={cx('flex items-center gap-2', className)}>
      {parts.map((p, i) => (
        <div key={i} className="flex items-center gap-2">
          <div className="grid min-w-[56px] place-items-center rounded-xl bg-white/10 px-2 py-2 backdrop-blur ring-1 ring-white/20">
            <span className="font-mono text-2xl font-bold tabular-nums">{String(p).padStart(2, '0')}</span>
            <span className="text-[10px] uppercase tracking-widest opacity-70">{labels[i]}</span>
          </div>
          {i < 2 && <span className="text-xl font-bold opacity-60">:</span>}
        </div>
      ))}
    </div>
  )
}

export function Skeleton({ className = '' }) { return <div className={cx('skeleton', className)} /> }
export function CardSkeleton() {
  return (
    <div className="space-y-3">
      <Skeleton className="aspect-[4/5] w-full rounded-2xl" />
      <Skeleton className="h-3 w-1/3" /><Skeleton className="h-4 w-4/5" /><Skeleton className="h-4 w-1/2" />
    </div>
  )
}

export function Empty({ icon: Icon, title, text, action }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-16 text-center animate-fade-up">
      <div className="mb-5 grid h-20 w-20 place-items-center rounded-full bg-brand-50 text-brand-500 dark:bg-brand-500/10"><Icon size={34} /></div>
      <h3 className="font-display text-2xl font-bold">{title}</h3>
      <p className="mt-2 text-sm text-ink-500 dark:text-ink-300">{text}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}

export function Breadcrumbs({ items }) {
  return (
    <nav className="mb-6 flex flex-wrap items-center gap-1 text-xs text-ink-400" aria-label="Breadcrumb">
      {items.map((it, i) => (
        <span key={i} className="flex items-center gap-1">
          {i > 0 && <ChevronRight size={12} />}
          {it.to ? <Link to={it.to} className="hover:text-ink-900 dark:hover:text-white">{it.label}</Link> : <span className="text-ink-700 dark:text-ink-200">{it.label}</span>}
        </span>
      ))}
    </nav>
  )
}

export function Field({ label, error, children, hint }) {
  return (
    <label className="block">
      {label && <span className="label">{label}</span>}
      {children}
      {error ? <span className="mt-1 block text-xs font-medium text-red-500">{error}</span> : hint ? <span className="mt-1 block text-xs text-ink-400">{hint}</span> : null}
    </label>
  )
}

export function Spinner({ className = '' }) {
  return <span className={cx('inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent', className)} />
}

export function PageTitle({ title, children }) {
  useEffect(() => { document.title = title ? `${title} | Velora` : 'Velora | Premium Fashion, Footwear, Tech & Lifestyle' }, [title])
  return children || null
}
