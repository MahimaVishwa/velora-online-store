import { useStore } from '../context/StoreContext'
import { inr } from '../lib/utils'

export default function OrderSummary({ t, children, compact }) {
  const { lines } = useStore()
  const Row = ({ l, v, className = '' }) => <div className={`flex justify-between text-sm ${className}`}><span className="text-ink-500 dark:text-ink-300">{l}</span><span className="font-medium">{v}</span></div>
  return (
    <div className="card space-y-4 p-5 sm:p-6">
      <h2 className="font-display text-xl font-bold">Order summary</h2>
      {!compact && (
        <ul className="max-h-64 space-y-3 overflow-y-auto">
          {lines.map((l) => (
            <li key={l.key} className="flex items-center gap-3">
              <span className="relative"><img src={l.product.thumbs[0]} alt="" className="h-14 w-12 rounded-lg object-cover" /><span className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-ink-900 text-[10px] font-bold text-white">{l.qty}</span></span>
              <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{l.product.name}</span><span className="text-xs text-ink-400">{[l.color, l.size].filter(Boolean).join(' · ')}</span></span>
              <span className="text-sm font-semibold">{inr(l.product.price * l.qty)}</span>
            </li>
          ))}
        </ul>
      )}
      {children}
      <div className="space-y-2 border-t border-ink-100 pt-4 dark:border-ink-800">
        <Row l="Total MRP" v={inr(t.mrpTotal)} />
        {t.savings > 0 && <Row l="Discount on MRP" v={`− ${inr(t.savings)}`} className="[&>span:last-child]:text-emerald-600" />}
        {t.couponDiscount > 0 && <Row l={`Coupon (${t.coupon.code})`} v={`− ${inr(t.couponDiscount)}`} className="[&>span:last-child]:text-emerald-600" />}
        {t.pointsDiscount > 0 && <Row l="Loyalty points" v={`− ${inr(t.pointsDiscount)}`} className="[&>span:last-child]:text-emerald-600" />}
        <Row l="Delivery" v={t.shipping ? inr(t.shipping) : <span className="font-semibold text-emerald-600">FREE</span>} />
      </div>
      <div className="flex items-end justify-between border-t border-ink-100 pt-4 dark:border-ink-800">
        <div><p className="font-bold">Total</p><p className="text-xs text-ink-400">Incl. GST of {inr(t.tax)}</p></div>
        <p className="text-2xl font-bold">{inr(t.total)}</p>
      </div>
      {t.savings + t.couponDiscount + t.pointsDiscount > 0 && <p className="rounded-xl bg-emerald-50 px-3 py-2 text-center text-sm font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">🎉 You're saving {inr(t.savings + t.couponDiscount + t.pointsDiscount)} on this order</p>}
    </div>
  )
}
