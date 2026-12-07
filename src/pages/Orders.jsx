import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { PartyPopper, Package, ArrowRight, MapPin, CreditCard, Truck } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { PageTitle, Empty, Spinner, Breadcrumbs } from '../components/ui'
import OrderTimeline from '../components/OrderTimeline'
import { db } from '../lib/db'
import { BACKEND } from '../lib/supabase'
import { ORDER_STEPS, addDays, fmtDate, inr, cx } from '../lib/utils'

export function OrderSuccess() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  useEffect(() => { db.getOrder(id).then(setOrder) }, [id])
  if (!order) return <div className="grid min-h-[50vh] place-items-center"><Spinner className="h-8 w-8" /></div>
  return (
    <PageTitle title="Order confirmed">
      <div className="container-x max-w-2xl py-12 text-center">
        <div className="relative mx-auto grid h-24 w-24 place-items-center rounded-full bg-emerald-500 text-white animate-scale-in"><PartyPopper size={40} /><span className="absolute inset-0 animate-ping rounded-full bg-emerald-500/30" /></div>
        <h1 className="mt-6 font-display text-4xl font-bold animate-fade-up">Order confirmed!</h1>
        <p className="mt-2 text-ink-500 animate-fade-up">Thank you for shopping with Velora. A confirmation has been sent to your email.</p>
        <div className="card mt-8 p-6 text-left animate-fade-up">
          <div className="flex flex-wrap justify-between gap-4 border-b border-ink-100 pb-4 dark:border-ink-800">
            <div><p className="label">Order ID</p><p className="font-mono font-bold">{order.id}</p></div>
            <div><p className="label">Expected delivery</p><p className="font-bold text-emerald-600">{fmtDate(addDays(order.createdAt, 4), { weekday: 'short', day: 'numeric', month: 'short' })}</p></div>
            <div><p className="label">Total</p><p className="font-bold">{inr(order.totals.total)}</p></div>
          </div>
          <ul className="mt-4 space-y-3">{order.items.map((i) => <li key={i.id + i.size + i.color} className="flex items-center gap-3"><img src={i.image} alt="" className="h-14 w-12 rounded-lg object-cover" /><span className="flex-1 text-sm"><b>{i.name}</b><br /><span className="text-xs text-ink-400">Qty {i.qty}{i.size && ` · ${i.size}`}{i.color && ` · ${i.color}`}</span></span><span className="text-sm font-semibold">{inr(i.price * i.qty)}</span></li>)}</ul>
          <p className="mt-4 rounded-xl bg-gold-400/15 px-3 py-2 text-sm font-semibold text-gold-500">⭐ You earned {Math.floor(order.totals.total / 100) * 5} loyalty points with this order</p>
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to={`/account/orders/${order.id}`} className="btn-primary"><Truck size={16} />Track order</Link>
          <Link to="/shop" className="btn-outline">Continue shopping</Link>
        </div>
      </div>
    </PageTitle>
  )
}

export function OrderList() {
  const { user } = useStore()
  const [orders, setOrders] = useState(null)
  useEffect(() => { if (user) db.listOrders(user.id).then(setOrders).catch(() => setOrders([])) }, [user])
  if (!orders) return <div className="grid place-items-center py-16"><Spinner className="h-8 w-8" /></div>
  if (!orders.length) return <Empty icon={Package} title="No orders yet" text="When you place an order, you can track it here." action={<Link to="/shop" className="btn-primary">Start shopping</Link>} />
  return (
    <ul className="space-y-4">
      {orders.map((o) => (
        <li key={o.id} className="card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-ink-50 px-5 py-3 text-sm dark:bg-ink-800/50">
            <div className="flex flex-wrap gap-x-6 gap-y-1"><span><span className="text-ink-400">Order</span> <b className="font-mono">{o.id}</b></span><span><span className="text-ink-400">Placed</span> {fmtDate(o.createdAt)}</span><span><span className="text-ink-400">Total</span> <b>{inr(o.totals.total)}</b></span></div>
            <span className={cx('badge', o.status === 'Delivered' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400' : o.status === 'Cancelled' ? 'bg-red-100 text-red-700' : 'bg-brand-100 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300')}>{o.status}</span>
          </div>
          <div className="flex flex-wrap items-center gap-4 p-5">
            <div className="flex -space-x-3">{o.items.slice(0, 4).map((i, k) => <img key={k} src={i.image} alt="" className="h-14 w-14 rounded-xl border-2 border-white object-cover dark:border-ink-900" />)}</div>
            <p className="min-w-0 flex-1 truncate text-sm">{o.items.map((i) => i.name).join(', ')}</p>
            <Link to={`/account/orders/${o.id}`} className="btn-outline">Track & details<ArrowRight size={15} /></Link>
          </div>
          <div className="px-5 pb-5"><OrderTimeline order={o} /></div>
        </li>
      ))}
    </ul>
  )
}

export function OrderDetail() {
  const { id } = useParams()
  const { notify, toast } = useStore()
  const [order, setOrder] = useState(null)
  const [missing, setMissing] = useState(false)
  useEffect(() => { db.getOrder(id).then((o) => (o ? setOrder(o) : setMissing(true))) }, [id])

  // Live tracking simulation (demo backend): the courier advances the order every 15 seconds while you watch.
  useEffect(() => {
    if (!order || BACKEND !== 'local' || ['Delivered', 'Cancelled'].includes(order.status)) return
    const t = setTimeout(async () => {
      const next = ORDER_STEPS[ORDER_STEPS.indexOf(order.status) + 1]
      const o = await db.updateOrderStatus(order.id, next)
      setOrder({ ...o }); notify(`Order ${order.id}: ${next}`, next === 'Delivered' ? 'Your package has been delivered. Enjoy!' : `Your order is now ${next.toLowerCase()}.`, 'order'); toast(`Order update: ${next}`, 'info')
    }, 15000)
    return () => clearTimeout(t)
  }, [order]) // eslint-disable-line react-hooks/exhaustive-deps

  const cancel = async () => { const o = await db.updateOrderStatus(order.id, 'Cancelled'); setOrder({ ...o }); toast('Order cancelled', 'info') }
  if (missing) return <Empty icon={Package} title="Order not found" text="We couldn't find that order." action={<Link to="/account/orders" className="btn-primary">My orders</Link>} />
  if (!order) return <div className="grid place-items-center py-16"><Spinner className="h-8 w-8" /></div>
  const canCancel = ORDER_STEPS.indexOf(order.status) >= 0 && ORDER_STEPS.indexOf(order.status) < 3
  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: 'Orders', to: '/account/orders' }, { label: order.id }]} />
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h2 className="font-display text-2xl font-bold">Order {order.id}</h2><p className="text-sm text-ink-400">Placed on {fmtDate(order.createdAt, { dateStyle: 'full' })}</p></div>
        {canCancel && <button onClick={cancel} className="btn-outline text-red-600">Cancel order</button>}
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="card p-6">
          <div className="mb-6 flex items-center justify-between"><p className="font-bold">Live tracking</p>{!['Delivered', 'Cancelled'].includes(order.status) && <span className="flex items-center gap-2 text-xs font-semibold text-emerald-600"><span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />Live</span>}</div>
          <OrderTimeline order={order} vertical />
          {order.status !== 'Delivered' && order.status !== 'Cancelled' && <p className="mt-6 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">Arriving by <b>{fmtDate(addDays(order.createdAt, 4), { weekday: 'long', day: 'numeric', month: 'short' })}</b></p>}
        </div>
        <div className="space-y-4">
          <div className="card p-5"><p className="mb-2 flex items-center gap-2 font-bold"><MapPin size={16} />Delivery address</p><p className="text-sm text-ink-500 dark:text-ink-300">{order.address?.name}<br />{order.address?.line1}{order.address?.line2 && `, ${order.address.line2}`}<br />{order.address?.city}, {order.address?.state} {order.address?.pincode}<br />📞 {order.address?.phone}</p></div>
          <div className="card p-5"><p className="mb-2 flex items-center gap-2 font-bold"><CreditCard size={16} />Payment</p><p className="text-sm capitalize text-ink-500 dark:text-ink-300">{order.payment.method === 'cod' ? 'Cash on Delivery' : order.payment.method} · {order.payment.status}</p>{order.payment.paymentId && <p className="mt-1 font-mono text-xs text-ink-400">{order.payment.paymentId}</p>}</div>
        </div>
      </div>
      <div className="card p-6">
        <ul className="divide-y divide-ink-100 dark:divide-ink-800">{order.items.map((i, k) => <li key={k} className="flex items-center gap-4 py-3"><Link to={`/product/${i.id}`}><img src={i.image} alt="" className="h-16 w-14 rounded-lg object-cover" /></Link><span className="flex-1 text-sm"><Link to={`/product/${i.id}`} className="font-semibold hover:text-brand-600">{i.name}</Link><br /><span className="text-xs text-ink-400">Qty {i.qty}{i.size && ` · ${i.size}`}{i.color && ` · ${i.color}`}</span></span><span className="font-semibold">{inr(i.price * i.qty)}</span></li>)}</ul>
        <div className="mt-4 space-y-1 border-t border-ink-100 pt-4 text-sm dark:border-ink-800">
          <p className="flex justify-between"><span className="text-ink-400">Subtotal</span>{inr(order.totals.subtotal)}</p>
          {order.totals.discount > 0 && <p className="flex justify-between text-emerald-600"><span>Coupon {order.totals.coupon}</span>− {inr(order.totals.discount)}</p>}
          {order.totals.points > 0 && <p className="flex justify-between text-emerald-600"><span>Points</span>− {inr(order.totals.points)}</p>}
          <p className="flex justify-between"><span className="text-ink-400">Delivery</span>{order.totals.shipping ? inr(order.totals.shipping) : 'FREE'}</p>
          <p className="flex justify-between pt-2 text-base font-bold"><span>Total</span>{inr(order.totals.total)}</p>
        </div>
      </div>
    </div>
  )
}
