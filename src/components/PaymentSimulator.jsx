import { useState } from 'react'
import { Lock, CreditCard, Smartphone, ShieldCheck, Landmark } from 'lucide-react'
import { Modal, Field, Spinner } from './ui'
import { luhn } from '../lib/payments'
import { cx, inr } from '../lib/utils'

// A self-contained test-mode payment gateway used when no Razorpay key is configured.
export default function PaymentSimulator({ open, amount, method, onClose, onSuccess }) {
  const [step, setStep] = useState('details')
  const [card, setCard] = useState({ number: '4111 1111 1111 1111', name: '', exp: '12/30', cvv: '123' })
  const [upi, setUpi] = useState('success@velorapay')
  const [bank, setBank] = useState('HDFC Bank')
  const [otp, setOtp] = useState('')
  const [err, setErr] = useState({})
  const [busy, setBusy] = useState(false)

  const validate = () => {
    const e = {}
    if (method === 'card') {
      if (!luhn(card.number)) e.number = 'Enter a valid card number.'
      if (!card.name.trim()) e.name = 'Enter the name on the card.'
      const [m, y] = card.exp.split('/').map(Number)
      if (!m || m > 12 || !y || new Date(2000 + y, m) < new Date()) e.exp = 'Invalid expiry.'
      if (!/^\d{3,4}$/.test(card.cvv)) e.cvv = 'Invalid CVV.'
    }
    if (method === 'upi' && !/^[\w.-]{2,}@[a-z]{2,}$/i.test(upi)) e.upi = 'Enter a valid UPI ID, e.g. name@bank'
    setErr(e); return !Object.keys(e).length
  }
  const next = async () => {
    if (step === 'details') { if (!validate()) return; setBusy(true); await new Promise((r) => setTimeout(r, 900)); setBusy(false); setStep('otp'); return }
    if (otp !== '123456') return setErr({ otp: 'Incorrect OTP. In test mode use 123456.' })
    setBusy(true); await new Promise((r) => setTimeout(r, 1200)); setBusy(false)
    if (method === 'upi' && upi.startsWith('failure')) { setErr({ otp: 'Payment declined by bank (test failure).' }); return }
    onSuccess({ provider: 'velora-test', paymentId: 'pay_test_' + Math.random().toString(36).slice(2, 12) })
    setStep('details'); setOtp('')
  }
  const fmtCard = (v) => v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim()

  return (
    <Modal open={open} onClose={() => !busy && onClose()} className="max-w-md" label="Payment">
      <div className="bg-gradient-to-r from-ink-900 to-ink-700 p-6 text-white">
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-gold-400"><Lock size={13} />Velora Pay · Test mode</p>
        <p className="mt-2 text-3xl font-bold">{inr(amount)}</p>
        <p className="text-xs text-white/60">No real money is charged in test mode.</p>
      </div>
      <div className="space-y-4 p-6">
        {step === 'details' ? (
          <>
            {method === 'card' && (<>
              <p className="flex items-center gap-2 font-semibold"><CreditCard size={18} />Card details</p>
              <Field label="Card number" error={err.number} hint="Test card: 4111 1111 1111 1111"><input className={cx('input font-mono', err.number && 'input-error')} value={card.number} onChange={(e) => setCard({ ...card, number: fmtCard(e.target.value) })} inputMode="numeric" /></Field>
              <Field label="Name on card" error={err.name}><input className={cx('input', err.name && 'input-error')} value={card.name} onChange={(e) => setCard({ ...card, name: e.target.value })} autoComplete="cc-name" /></Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Expiry (MM/YY)" error={err.exp}><input className={cx('input font-mono', err.exp && 'input-error')} value={card.exp} onChange={(e) => setCard({ ...card, exp: e.target.value.replace(/[^\d/]/g, '').slice(0, 5) })} /></Field>
                <Field label="CVV" error={err.cvv}><input type="password" className={cx('input font-mono', err.cvv && 'input-error')} value={card.cvv} onChange={(e) => setCard({ ...card, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) })} /></Field>
              </div>
            </>)}
            {method === 'upi' && (<>
              <p className="flex items-center gap-2 font-semibold"><Smartphone size={18} />Pay with UPI</p>
              <Field label="UPI ID" error={err.upi} hint="Use success@velorapay, or failure@velorapay to test a decline"><input className={cx('input', err.upi && 'input-error')} value={upi} onChange={(e) => setUpi(e.target.value)} /></Field>
            </>)}
            {method === 'netbanking' && (<>
              <p className="flex items-center gap-2 font-semibold"><Landmark size={18} />Net banking</p>
              <div className="grid grid-cols-2 gap-2">{['HDFC Bank', 'ICICI Bank', 'State Bank of India', 'Axis Bank', 'Kotak Bank', 'Yes Bank'].map((b) => <button key={b} onClick={() => setBank(b)} className={cx('rounded-xl border p-3 text-left text-sm font-medium', bank === b ? 'border-ink-900 bg-ink-50 dark:border-white dark:bg-ink-800' : 'border-ink-200 dark:border-ink-700')}>{b}</button>)}</div>
            </>)}
          </>
        ) : (
          <div className="animate-fade-in space-y-3 text-center">
            <ShieldCheck size={40} className="mx-auto text-emerald-500" />
            <p className="font-semibold">Enter the OTP sent to your phone</p>
            <p className="text-xs text-ink-400">Test mode OTP: <b>123456</b></p>
            <input autoFocus className={cx('input text-center font-mono text-2xl tracking-[0.5em]', err.otp && 'input-error')} value={otp} onChange={(e) => { setOtp(e.target.value.replace(/\D/g, '').slice(0, 6)); setErr({}) }} inputMode="numeric" aria-label="OTP" />
            {err.otp && <p className="text-xs font-medium text-red-500">{err.otp}</p>}
          </div>
        )}
        <button onClick={next} disabled={busy} className="btn-accent w-full py-3.5">{busy ? <><Spinner />Processing…</> : step === 'details' ? `Pay ${inr(amount)}` : 'Verify & pay'}</button>
        <p className="flex items-center justify-center gap-1.5 text-xs text-ink-400"><Lock size={12} />256-bit encrypted · PCI DSS compliant flow</p>
      </div>
    </Modal>
  )
}
