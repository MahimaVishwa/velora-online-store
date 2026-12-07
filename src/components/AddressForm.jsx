import { useState } from 'react'
import { Field, Spinner } from './ui'
import { cx, validate, req, PHONE_RE, PIN_RE, uid } from '../lib/utils'

const STATES = ['Andhra Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Odisha', 'Punjab', 'Rajasthan', 'Tamil Nadu', 'Telangana', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal']
const RULES = {
  name: [req('Enter the full name'), [(v) => v.trim().length >= 3, 'Name looks too short']],
  phone: [req('Enter a mobile number'), [(v) => PHONE_RE.test(v), 'Enter a valid 10-digit mobile number']],
  line1: [req('Enter house no. and street'), [(v) => v.trim().length >= 5, 'Address looks too short']],
  city: [req('Enter the city')],
  state: [req('Select a state')],
  pincode: [req('Enter the pincode'), [(v) => PIN_RE.test(v), 'Enter a valid 6-digit pincode']],
}

export default function AddressForm({ initial, onSave, onCancel, submitLabel = 'Save address' }) {
  const [v, setV] = useState(initial || { label: 'Home', name: '', phone: '', line1: '', line2: '', city: '', state: '', pincode: '', isDefault: false })
  const [err, setErr] = useState({})
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => { setV({ ...v, [k]: e.target.value }); setErr({ ...err, [k]: undefined }) }
  const submit = async (e) => {
    e.preventDefault()
    const er = validate(v, RULES); setErr(er); if (Object.keys(er).length) return
    setBusy(true); try { await onSave({ ...v, id: v.id || uid('a_') }) } finally { setBusy(false) }
  }
  const input = (k, props = {}) => <input className={cx('input', err[k] && 'input-error')} value={v[k]} onChange={set(k)} {...props} />
  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2" noValidate>
      <Field label="Full name" error={err.name}>{input('name', { autoComplete: 'name' })}</Field>
      <Field label="Mobile number" error={err.phone}>{input('phone', { inputMode: 'numeric', maxLength: 10, autoComplete: 'tel-national' })}</Field>
      <div className="sm:col-span-2"><Field label="House no., building, street" error={err.line1}>{input('line1', { autoComplete: 'address-line1' })}</Field></div>
      <div className="sm:col-span-2"><Field label="Area, landmark (optional)">{input('line2', { autoComplete: 'address-line2' })}</Field></div>
      <Field label="City" error={err.city}>{input('city', { autoComplete: 'address-level2' })}</Field>
      <Field label="Pincode" error={err.pincode}>{input('pincode', { inputMode: 'numeric', maxLength: 6, autoComplete: 'postal-code' })}</Field>
      <Field label="State" error={err.state}>
        <select className={cx('input', err.state && 'input-error')} value={v.state} onChange={set('state')}><option value="">Select state</option>{STATES.map((s) => <option key={s}>{s}</option>)}</select>
      </Field>
      <Field label="Address type">
        <div className="flex gap-2">{['Home', 'Work', 'Other'].map((l) => <button type="button" key={l} onClick={() => setV({ ...v, label: l })} className={cx('chip flex-1 justify-center py-2.5', v.label === l && 'chip-active')}>{l}</button>)}</div>
      </Field>
      <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" checked={!!v.isDefault} onChange={(e) => setV({ ...v, isDefault: e.target.checked })} className="h-4 w-4 accent-brand-500" />Make this my default address</label>
      <div className="flex gap-3 sm:col-span-2">
        <button disabled={busy} className="btn-primary">{busy && <Spinner />}{submitLabel}</button>
        {onCancel && <button type="button" onClick={onCancel} className="btn-ghost">Cancel</button>}
      </div>
    </form>
  )
}
