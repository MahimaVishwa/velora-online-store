import { Link, useNavigate } from 'react-router-dom'
import { ShoppingBag, Trash2, X, Truck } from 'lucide-react'
import { useStore, FREE_SHIP_MIN } from '../context/StoreContext'
import { Drawer, Empty } from './ui'
import { Qty } from './ProductOptions'
import { inr } from '../lib/utils'

export default function CartDrawer() {
  const { cartOpen, setCartOpen, lines, updateQty, removeFromCart, totals, cartCount } = useStore()
  const nav = useNavigate()
  const t = totals()
  const close = () => setCartOpen(false)
  const left = Math.max(0, FREE_SHIP_MIN - t.subtotal)
  return (
    <Drawer open={cartOpen} onClose={close}>
      <div className="flex items-center justify-between border-b border-ink-100 px-5 py-4 dark:border-ink-800">
        <h2 className="font-display text-xl font-bold">Your bag <span className="text-sm font-normal text-ink-400">({cartCount})</span></h2>
        <button className="icon-btn" onClick={close} aria-label="Close cart"><X size={20} /></button>
      </div>
      {lines.length === 0 ? (
        <div className="flex-1 px-6"><Empty icon={ShoppingBag} title="Your bag is empty" text="Looks like you haven't added anything yet. Explore our latest arrivals." action={<button onClick={() => { close(); nav('/shop') }} className="btn-primary">Start shopping</button>} /></div>
      ) : (
        <>
          <div className="border-b border-ink-100 px-5 py-3 dark:border-ink-800">
            <p className="flex items-center gap-2 text-xs font-medium"><Truck size={14} className="text-brand-500" />{left > 0 ? <>Add <b>{inr(left)}</b> more for FREE delivery</> : <span className="text-emerald-600">You've unlocked FREE delivery 🎉</span>}</p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink-100 dark:bg-ink-800"><div className="h-full rounded-full bg-gradient-to-r from-brand-400 to-brand-600 transition-all duration-500" style={{ width: `${Math.min(100, (t.subtotal / FREE_SHIP_MIN) * 100)}%` }} /></div>
          </div>
          <ul className="flex-1 divide-y divide-ink-100 overflow-y-auto px-5 dark:divide-ink-800">
            {lines.map((l) => (
              <li key={l.key} className="flex gap-4 py-4 animate-fade-in">
                <Link to={`/product/${l.id}`} onClick={close} className="h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-ink-50"><img src={l.product.thumbs[0]} alt="" className="h-full w-full object-cover" /></Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex justify-between gap-2">
                    <Link to={`/product/${l.id}`} onClick={close} className="line-clamp-2 text-sm font-semibold">{l.product.name}</Link>
                    <button onClick={() => removeFromCart(l.key)} className="text-ink-300 transition hover:text-red-500" aria-label="Remove"><Trash2 size={16} /></button>
                  </div>
                  <p className="mt-0.5 text-xs text-ink-400">{[l.color, l.size].filter(Boolean).join(' · ')}</p>
                  <div className="mt-auto flex items-center justify-between pt-2">
                    <Qty small value={l.qty} onChange={(q) => updateQty(l.key, q)} />
                    <div className="text-right"><p className="text-sm font-bold">{inr(l.product.price * l.qty)}</p>{l.product.mrp > l.product.price && <p className="text-xs text-ink-400 line-through">{inr(l.product.mrp * l.qty)}</p>}</div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <div className="space-y-3 border-t border-ink-100 p-5 dark:border-ink-800">
            <div className="flex justify-between text-sm"><span className="text-ink-500">Subtotal</span><span className="font-semibold">{inr(t.subtotal)}</span></div>
            {t.savings > 0 && <div className="flex justify-between text-sm text-emerald-600"><span>You save</span><span className="font-semibold">{inr(t.savings + t.couponDiscount)}</span></div>}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <button onClick={() => { close(); nav('/cart') }} className="btn-outline py-3">View bag</button>
              <button onClick={() => { close(); nav('/checkout') }} className="btn-accent py-3">Checkout</button>
            </div>
          </div>
        </>
      )}
    </Drawer>
  )
}
