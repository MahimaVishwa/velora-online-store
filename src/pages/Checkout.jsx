import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { MapPin, CreditCard, Smartphone, Landmark, Banknote, Plus, Check, Award, Lock, ShoppingBag } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { PageTitle, Breadcrumbs, Empty, Spinner } from '../components/ui'
import AddressForm from '../components/AddressForm'
import CouponBox from '../components/CouponBox'
import OrderSummary from '../components/OrderSummary'
import PaymentSimulator from '../components/PaymentSimulator'
import { RAZORPAY_KEY, payWithRazorpay } from '../lib/payments'
import { db } from '../lib/db'
import { cx, inr, addDays, fmtDate } from '../lib/utils'

const METHODS = [
  ['upi', 'UPI', 'Google Pay, PhonePe, Paytm & more', Smartphone],
  ['card', 'Credit / Debit card', 'Visa, Mastercard, RuPay, Amex', CreditCard],
  ['netbanking', 'Net banking', 'All major Indian banks', Landmark],
  ['cod', 'Cash on Delivery', 'Pay when your order arrives (+₹0)', Banknote],
]

export default function Checkout() {
  const { user, authReady, lines, totals, updateProfile, onOrderPlaced, toast } = useStore()
  const nav = useNavigate()
  const addresses = user?.addresses || []
  const [addrId, setAddrId] = useState(null)
  const [adding, setAdding] = useState(false)
  const [method, setMethod] = useState('upi')
  const [usePoints, setUsePoints] = useState(false)
  const [paying, setPaying] = useState(false)
  const [placing, setPlacing] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => { if (!addrId && addresses.length) setAddrId((addresses.find((a) => a.isDefault) || addresses[0]).id) }, [addresses, addrId])
  useEffect(() => { if (user && !addresses.length) setAdding(true) }, [user, addresses.length])

  if (!authReady) return <div className="grid min-h-[50vh] place-items-center"><Spinner className="h-8 w-8" /></div>
  if (!user) return <Navigate to="/login?next=/checkout" replace />
  if (!lines.length && !placing) return <Empty icon={ShoppingBag} title="Nothing to check out" text="Your bag is empty. Add a few favourites first." action={<Link to="/shop" className="btn-primary">Shop now</Link>} />

  const t = totals(usePoints ? user.points || 0 : 0)
  const address = addresses.find((a) => a.id === addrId)

  const saveAddress = async (a) => {
    const list = [...addresses.map((x) => (a.isDefault ? { ...x, isDefault: false } : x)), { ...a, isDefault: a.isDefault || !addresses.length }]
    await updateProfile({ addresses: list }); setAddrId(a.id); setAdding(false); toast('Address saved')
  }

  const place = async (payment) => {
    setPlacing(true); setError('')
    try {
      const order = await db.createOrder({
        userId: user.id, userEmail: user.email, userName: user.name, address,
        items: lines.map((l) => ({ id: l.id, name: l.product.name, image: l.product.thumbs[0], price: l.product.price, mrp: l.product.mrp, qty: l.qty, size: l.size, color: l.color, category: l.product.category })),
        payment: { method, status: method === 'cod' ? 'pending' : 'paid', ...payment },
        totals: { subtotal: t.subtotal, mrp: t.mrpTotal, discount: t.couponDiscount, coupon: t.coupon?.code || null, points: t.pointsDiscount, shipping: t.shipping, tax: t.tax, total: t.total },
        eta: addDays(new Date(), 4).toISOString(),
      })
      await onOrderPlaced(order, t.pointsDiscount)
      nav(`/order-success/${order.id}`, { replace: true })
    } catch (e) { setError(e.message || 'Could not place the order. Please try again.'); setPlacing(false) }
  }

  const submit = async () => {
    setError('')
    if (!address) return setError('Please add or select a delivery address.')
    if (method === 'cod') return place({})
    if (RAZORPAY_KEY) {
      try { const p = await payWithRazorpay({ amount: t.total, user, method }); await place(p) } catch (e) { setError(e.message) }
    } else setPaying(true)
  }

  const Step = ({ n, title, icon: I, children, done }) => (
    <section className="card p-5 sm:p-6">
      <h2 className="mb-5 flex items-center gap-3 text-lg font-bold"><span className={cx('grid h-8 w-8 place-items-center rounded-full text-sm', done ? 'bg-emerald-500 text-white' : 'bg-ink-900 text-white dark:bg-white dark:text-ink-900')}>{done ? <Check size={16} /> : n}</span><I size={18} className="text-ink-400" />{title}</h2>
      {children}
    </section>
  )

  return (
    <PageTitle title="Checkout">
      <div className="container-x py-8">
        <Breadcrumbs items={[{ label: 'Bag', to: '/cart' }, { label: 'Checkout' }]} />
        <h1 className="mb-8 font-display text-3xl font-bold sm:text-4xl">Secure checkout</h1>
        <div className="grid gap-8 lg:grid-cols-[1fr_420px]">
          <div className="space-y-6">
            <Step n={1} title="Delivery address" icon={MapPin} done={!!address && !adding}>
              {addresses.length > 0 && !adding && (
                <div className="grid gap-3 sm:grid-cols-2">
                  {addresses.map((a) => (
                    <button key={a.id} onClick={() => setAddrId(a.id)} className={cx('rounded-2xl border-2 p-4 text-left transition', addrId === a.id ? 'border-ink-900 bg-ink-50 dark:border-white dark:bg-ink-800' : 'border-ink-100 hover:border-ink-300 dark:border-ink-800')}>
                      <p className="flex items-center gap-2 font-semibold">{a.name}<span className="badge bg-ink-100 text-ink-600 dark:bg-ink-700 dark:text-ink-200">{a.label}</span></p>
                      <p className="mt-1 text-sm text-ink-500 dark:text-ink-300">{a.line1}{a.line2 && `, ${a.line2}`}, {a.city}, {a.state} {a.pincode}</p>
                      <p className="mt-1 text-sm text-ink-500">📞 {a.phone}</p>
                    </button>
                  ))}
                  <button onClick={() => setAdding(true)} className="flex min-h-[120px] items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-ink-200 text-sm font-semibold text-ink-500 transition hover:border-ink-900 hover:text-ink-900 dark:border-ink-700 dark:hover:border-white dark:hover:text-white"><Plus size={18} />Add new address</button>
                </div>
              )}
              {adding && <AddressForm initial={{ label: 'Home', name: user.name, phone: user.phone || '', line1: '', line2: '', city: '', state: '', pincode: '', isDefault: !addresses.length }} onSave={saveAddress} onCancel={addresses.length ? () => setAdding(false) : null} submitLabel="Deliver here" />}
              {address && !adding && <p className="mt-4 text-sm text-emerald-600">🚚 Estimated delivery by <b>{fmtDate(addDays(new Date(), 4), { weekday: 'long', day: 'numeric', month: 'short' })}</b></p>}
            </Step>

            <Step n={2} title="Payment method" icon={CreditCard}>
              <div className="space-y-3">
                {METHODS.map(([id, label, sub, I]) => (
                  <label key={id} className={cx('flex cursor-pointer items-center gap-4 rounded-2xl border-2 p-4 transition', method === id ? 'border-ink-900 bg-ink-50 dark:border-white dark:bg-ink-800' : 'border-ink-100 hover:border-ink-300 dark:border-ink-800')}>
                    <input type="radio" name="pay" checked={method === id} onChange={() => setMethod(id)} className="h-4 w-4 accent-brand-500" />
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-white shadow-soft dark:bg-ink-900"><I size={20} /></span>
                    <span><span className="block font-semibold">{label}</span><span className="text-xs text-ink-500">{sub}</span></span>
                  </label>
                ))}
              </div>
              <p className="mt-4 rounded-xl bg-sky-50 px-3 py-2 text-xs text-sky-800 dark:bg-sky-500/10 dark:text-sky-300">
                {RAZORPAY_KEY ? 'Online payments run through Razorpay in test mode.' : 'Test mode: online payments use the Velora Pay simulator. No real money is charged.'}
              </p>
            </Step>

            {(user.points || 0) > 0 && (
              <section className="card flex items-center justify-between gap-4 p-5">
                <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-full bg-gold-400/20 text-gold-500"><Award size={20} /></span><div><p className="font-semibold">Use loyalty points</p><p className="text-xs text-ink-500">You have {user.points} points. Redeem up to {inr(t.maxPoints)} on this order.</p></div></div>
                <label className="relative inline-flex cursor-pointer items-center"><input type="checkbox" checked={usePoints} onChange={(e) => setUsePoints(e.target.checked)} className="peer sr-only" /><span className="h-6 w-11 rounded-full bg-ink-200 transition after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition peer-checked:bg-brand-500 peer-checked:after:translate-x-5 dark:bg-ink-700" /></label>
              </section>
            )}
          </div>

          <div className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            <OrderSummary t={t}><CouponBox /></OrderSummary>
            {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600 dark:bg-red-500/10">{error}</p>}
            <button onClick={submit} disabled={placing} className="btn-accent w-full py-4 text-base">{placing ? <><Spinner />Placing your order…</> : <><Lock size={16} />{method === 'cod' ? 'Place order' : `Pay ${inr(t.total)}`}</>}</button>
            <p className="text-center text-xs text-ink-400">You'll earn <b className="text-gold-500">{t.earnPoints} loyalty points</b> with this order.</p>
          </div>
        </div>
      </div>
      <PaymentSimulator open={paying} amount={t.total} method={method} onClose={() => setPaying(false)} onSuccess={(p) => { setPaying(false); place(p) }} />
    </PageTitle>
  )
}
