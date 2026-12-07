import { useState } from 'react'
import { Tag, X, ChevronDown } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { cx } from '../lib/utils'

export default function CouponBox() {
  const { applyCoupon, couponCode, setCouponCode, totals, allCoupons } = useStore()
  const [code, setCode] = useState('')
  const [err, setErr] = useState('')
  const [open, setOpen] = useState(false)
  const t = totals()
  const apply = (c) => { const e = applyCoupon(c || code); setErr(e || ''); if (!e) { setCode(''); setOpen(false) } }
  if (t.coupon) return (
    <div className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50 p-3 dark:border-emerald-500/30 dark:bg-emerald-500/10">
      <div className="flex items-center gap-2 text-sm"><Tag size={16} className="text-emerald-600" /><div><p className="font-bold text-emerald-700 dark:text-emerald-400">{t.coupon.code} applied</p><p className="text-xs text-emerald-700/80 dark:text-emerald-400/80">{t.coupon.description}</p></div></div>
      <button onClick={() => setCouponCode('')} className="icon-btn h-8 w-8" aria-label="Remove coupon"><X size={16} /></button>
    </div>
  )
  return (
    <div>
      <form onSubmit={(e) => { e.preventDefault(); apply() }} className="flex gap-2">
        <div className="relative flex-1"><Tag size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" /><input value={code} onChange={(e) => { setCode(e.target.value.toUpperCase()); setErr('') }} placeholder="Coupon code" className={cx('input pl-10 font-mono uppercase', err && 'input-error')} aria-label="Coupon code" /></div>
        <button disabled={!code} className="btn-primary shrink-0">Apply</button>
      </form>
      {couponCode && !t.coupon && <p className="mt-1.5 text-xs text-amber-600">Coupon {couponCode} isn't valid for this cart any more.</p>}
      {err && <p className="mt-1.5 text-xs font-medium text-red-500">{err}</p>}
      <button onClick={() => setOpen(!open)} className="mt-2 flex items-center gap-1 text-xs font-semibold text-brand-600">View available coupons<ChevronDown size={13} className={cx('transition', open && 'rotate-180')} /></button>
      {open && (
        <ul className="mt-2 space-y-2 animate-fade-in">
          {allCoupons.map((c) => {
            const short = t.subtotal < (c.minOrder || 0)
            return (
              <li key={c.code} className="flex items-center justify-between gap-2 rounded-xl border border-dashed border-ink-200 p-3 dark:border-ink-700">
                <div><p className="font-mono text-sm font-bold">{c.code}</p><p className="text-xs text-ink-500">{c.description}</p>{short && <p className="text-[11px] text-amber-600">Min. order ₹{c.minOrder.toLocaleString('en-IN')}</p>}</div>
                <button onClick={() => apply(c.code)} disabled={short} className="text-xs font-bold text-brand-600 disabled:text-ink-300">APPLY</button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
