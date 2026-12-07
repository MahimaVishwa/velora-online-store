import { useState } from 'react'
import { Gift, Copy } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { Modal } from './ui'

const PRIZES = [
  { label: '5% OFF', color: '#f45b2a', coupon: { type: 'percent', value: 5, maxDiscount: 500 } },
  { label: 'Free ship', color: '#15161c', coupon: { type: 'shipping', value: 0 } },
  { label: '10% OFF', color: '#d4a64a', coupon: { type: 'percent', value: 10, maxDiscount: 1000 } },
  { label: 'Try again', color: '#5c6175' },
  { label: '₹200 OFF', color: '#e0431a', coupon: { type: 'flat', value: 200, minOrder: 1499 } },
  { label: '50 points', color: '#24262f', points: 50 },
  { label: '15% OFF', color: '#ba3216', coupon: { type: 'percent', value: 15, maxDiscount: 1500, minOrder: 2999 } },
  { label: '₹500 OFF', color: '#3a3d4c', coupon: { type: 'flat', value: 500, minOrder: 3999 } },
]
const WEIGHTS = [22, 18, 16, 12, 12, 10, 7, 3]
const today = () => new Date().toISOString().slice(0, 10)

export default function SpinWheel() {
  const { addPersonalCoupon, applyCoupon, toast, notify, user, updateProfile } = useStore()
  const [open, setOpen] = useState(false)
  const [rot, setRot] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const [result, setResult] = useState(null)
  const spunToday = localStorage.getItem('velora.spin') === today()
  const seg = 360 / PRIZES.length

  const spin = () => {
    if (spinning || spunToday) return
    let r = Math.random() * 100, idx = 0
    for (; idx < WEIGHTS.length; idx++) { r -= WEIGHTS[idx]; if (r <= 0) break }
    const target = 360 * 6 + (360 - idx * seg - seg / 2)
    setSpinning(true); setResult(null)
    setRot((prev) => prev - (prev % 360) + target)
    setTimeout(async () => {
      setSpinning(false)
      localStorage.setItem('velora.spin', today())
      const p = PRIZES[idx]
      let code = null
      if (p.coupon) {
        code = 'SPIN' + Math.random().toString(36).slice(2, 7).toUpperCase()
        addPersonalCoupon({ code, ...p.coupon, minOrder: p.coupon.minOrder || 0, description: `Spin the Wheel: ${p.label}`, active: true, expiresAt: new Date(Date.now() + 86400000 * 2).toISOString() })
        notify('You won a reward 🎁', `${p.label} with code ${code}. Valid for 48 hours.`, 'reward')
      }
      if (p.points && user) { try { await updateProfile({ points: (user.points || 0) + p.points }) } catch { /* ignore */ } notify('Points added ⭐', '50 loyalty points were added to your account.', 'reward') }
      setResult({ ...p, code })
    }, 4600)
  }

  return (
    <>
      <button onClick={() => setOpen(true)} className="fixed bottom-5 left-5 z-40 flex items-center gap-2 rounded-full bg-gradient-to-r from-brand-500 to-gold-500 py-3 pl-3 pr-4 text-sm font-bold text-white shadow-lift transition hover:scale-105 animate-float" aria-label="Spin the wheel">
        <Gift size={20} /><span className="hidden sm:inline">Spin & Win</span>
      </button>
      <Modal open={open} onClose={() => !spinning && setOpen(false)} className="max-w-md" label="Spin the wheel">
        <div className="bg-gradient-to-b from-brand-50 to-white p-6 text-center dark:from-ink-800 dark:to-ink-900 sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-500">Daily reward</p>
          <h2 className="mt-1 font-display text-3xl font-bold">Spin the Wheel</h2>
          <p className="mt-1 text-sm text-ink-500 dark:text-ink-300">One free spin every day. Win discounts, free shipping or loyalty points.</p>
          <div className="relative mx-auto mt-6 aspect-square w-full max-w-[300px]">
            <div className="absolute left-1/2 top-[-6px] z-10 -translate-x-1/2"><div className="h-0 w-0 border-x-[14px] border-t-[24px] border-x-transparent border-t-ink-900 drop-shadow dark:border-t-white" /></div>
            <svg viewBox="0 0 200 200" className="h-full w-full drop-shadow-xl" style={{ transform: `rotate(${rot}deg)`, transition: spinning ? 'transform 4.5s cubic-bezier(.17,.67,.12,1)' : 'none' }}>
              {PRIZES.map((p, i) => {
                const a0 = ((i * seg - 90) * Math.PI) / 180, a1 = (((i + 1) * seg - 90) * Math.PI) / 180
                const mid = i * seg + seg / 2
                return (
                  <g key={i}>
                    <path d={`M100 100 L${100 + 98 * Math.cos(a0)} ${100 + 98 * Math.sin(a0)} A98 98 0 0 1 ${100 + 98 * Math.cos(a1)} ${100 + 98 * Math.sin(a1)} Z`} fill={p.color} stroke="#fff" strokeWidth="1.5" />
                    <text x="100" y="30" fill="#fff" fontSize="10" fontWeight="700" textAnchor="middle" transform={`rotate(${mid} 100 100)`}>{p.label}</text>
                  </g>
                )
              })}
              <circle cx="100" cy="100" r="18" fill="#fff" /><circle cx="100" cy="100" r="12" fill="#15161c" />
            </svg>
          </div>
          {result ? (
            <div className="mt-6 animate-scale-in rounded-2xl bg-white p-4 shadow-soft dark:bg-ink-800">
              {result.code ? (<>
                <p className="text-lg font-bold">🎉 You won {result.label}!</p>
                <button onClick={() => { navigator.clipboard?.writeText(result.code); toast('Code copied') }} className="mx-auto mt-2 flex items-center gap-2 rounded-xl border-2 border-dashed border-brand-400 px-4 py-2 font-mono text-lg font-bold text-brand-600">{result.code}<Copy size={15} /></button>
                <button onClick={() => { const e = applyCoupon(result.code); if (e) toast(e, 'info'); setOpen(false) }} className="btn-accent mt-3 w-full">Apply to my bag</button>
              </>) : result.points ? <p className="font-semibold">⭐ {user ? '50 loyalty points added to your account!' : 'Sign in to collect loyalty points next time.'}</p> : <p className="font-semibold">So close! Come back tomorrow for another spin.</p>}
            </div>
          ) : (
            <button onClick={spin} disabled={spinning || spunToday} className="btn-primary mt-6 w-full py-3.5 text-base">
              {spinning ? 'Spinning…' : spunToday ? 'Come back tomorrow for your next spin' : 'Spin now'}
            </button>
          )}
        </div>
      </Modal>
    </>
  )
}
