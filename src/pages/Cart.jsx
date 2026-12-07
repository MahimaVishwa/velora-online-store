import { Link, useNavigate } from 'react-router-dom'
import { ShoppingBag, Trash2, Heart, ShieldCheck } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { Breadcrumbs, Empty, PageTitle, SectionHeader } from '../components/ui'
import { Qty } from '../components/ProductOptions'
import { ProductRail } from '../components/ProductRail'
import CouponBox from '../components/CouponBox'
import OrderSummary from '../components/OrderSummary'
import { inr, pctOff } from '../lib/utils'

export default function Cart() {
  const { lines, updateQty, removeFromCart, toggleWishlist, wishlist, totals, recommended, cartCount } = useStore()
  const nav = useNavigate()
  const t = totals()
  const ids = new Set(lines.map((l) => l.id))
  return (
    <PageTitle title="Shopping bag">
      <div className="container-x py-8">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Shopping bag' }]} />
        <h1 className="font-display text-3xl font-bold sm:text-4xl">Shopping bag <span className="text-lg font-normal text-ink-400">({cartCount} item{cartCount === 1 ? '' : 's'})</span></h1>
        {lines.length === 0 ? (
          <Empty icon={ShoppingBag} title="Your bag is empty" text="Your bag is saved on this device, so anything you add stays here until you check out." action={<Link to="/shop" className="btn-primary">Start shopping</Link>} />
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_400px]">
            <ul className="space-y-4">
              {lines.map((l) => (
                <li key={l.key} className="card flex gap-4 p-4 animate-fade-in sm:gap-6">
                  <Link to={`/product/${l.id}`} className="h-32 w-24 shrink-0 overflow-hidden rounded-xl bg-ink-50 sm:h-40 sm:w-32"><img src={l.product.thumbs[0]} alt="" className="h-full w-full object-cover transition hover:scale-105" /></Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">{l.product.brand}</p>
                    <Link to={`/product/${l.id}`} className="font-semibold hover:text-brand-600">{l.product.name}</Link>
                    <p className="mt-1 text-xs text-ink-500">{[l.color && `Colour: ${l.color}`, l.size && `Size: ${l.size}`].filter(Boolean).join(' · ')}</p>
                    <div className="mt-2 flex items-baseline gap-2"><span className="font-bold">{inr(l.product.price)}</span>{l.product.mrp > l.product.price && <><span className="text-xs text-ink-400 line-through">{inr(l.product.mrp)}</span><span className="text-xs font-bold text-emerald-600">{pctOff(l.product.price, l.product.mrp)}% off</span></>}</div>
                    {l.product.stock > 0 && l.product.stock < l.qty && <p className="mt-1 text-xs text-red-500">Only {l.product.stock} in stock</p>}
                    <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
                      <Qty small value={l.qty} onChange={(q) => updateQty(l.key, q)} />
                      <div className="flex gap-1">
                        <button onClick={() => { if (!wishlist.includes(l.id)) toggleWishlist(l.product); removeFromCart(l.key) }} className="btn-ghost px-3 py-1.5 text-xs"><Heart size={14} />Move to wishlist</button>
                        <button onClick={() => removeFromCart(l.key)} className="btn-ghost px-3 py-1.5 text-xs text-red-600"><Trash2 size={14} />Remove</button>
                      </div>
                    </div>
                  </div>
                  <p className="hidden font-bold sm:block">{inr(l.product.price * l.qty)}</p>
                </li>
              ))}
            </ul>
            <div className="space-y-4 lg:sticky lg:top-24 lg:self-start">
              <OrderSummary t={t} compact><CouponBox /></OrderSummary>
              <button onClick={() => nav('/checkout')} className="btn-accent w-full py-4 text-base">Proceed to checkout · {inr(t.total)}</button>
              <p className="flex items-center justify-center gap-2 text-xs text-ink-400"><ShieldCheck size={14} />Safe & secure payments. 100% authentic products.</p>
            </div>
          </div>
        )}
        <section className="mt-16"><SectionHeader eyebrow="Complete your look" title="You might also like" /><ProductRail products={recommended.filter((p) => !ids.has(p.id))} /></section>
      </div>
    </PageTitle>
  )
}
