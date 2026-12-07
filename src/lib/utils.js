export const inr = (n) => '₹' + Math.round(n || 0).toLocaleString('en-IN')
export const pctOff = (price, mrp) => (mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0)
export const cx = (...a) => a.filter(Boolean).join(' ')
export const uid = (p = '') => p + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4)
export const fmtDate = (d, opts = { day: 'numeric', month: 'short', year: 'numeric' }) => new Date(d).toLocaleDateString('en-IN', opts)
export const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x }
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v))

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
export const PHONE_RE = /^[6-9]\d{9}$/
export const PIN_RE = /^[1-9]\d{5}$/

export function validate(values, rules) {
  const errors = {}
  for (const [k, list] of Object.entries(rules)) {
    for (const [test, msg] of list) {
      if (!test(values[k] ?? '', values)) { errors[k] = msg; break }
    }
  }
  return errors
}
export const req = (msg = 'This field is required') => [(v) => String(v).trim().length > 0, msg]

export async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export const ORDER_STEPS = ['Placed', 'Confirmed', 'Packed', 'Shipped', 'Out for delivery', 'Delivered']
