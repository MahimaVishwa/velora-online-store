// Razorpay test-mode integration. Set VITE_RAZORPAY_KEY_ID=rzp_test_xxx to use the real Razorpay Checkout.
// Without a key, the app uses the built-in test payment simulator (no money moves).
export const RAZORPAY_KEY = import.meta.env.VITE_RAZORPAY_KEY_ID || ''

function loadScript() {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve()
    const s = document.createElement('script')
    s.src = 'https://checkout.razorpay.com/v1/checkout.js'
    s.onload = resolve; s.onerror = () => reject(new Error('Could not load Razorpay. Check your connection.'))
    document.body.appendChild(s)
  })
}

export async function payWithRazorpay({ amount, user, method }) {
  await loadScript()
  return new Promise((resolve, reject) => {
    const rz = new window.Razorpay({
      key: RAZORPAY_KEY, amount: Math.round(amount * 100), currency: 'INR', name: 'Velora', description: 'Order payment (test mode)',
      prefill: { name: user?.name, email: user?.email, contact: user?.phone, method },
      theme: { color: '#f45b2a' },
      handler: (res) => resolve({ provider: 'razorpay', paymentId: res.razorpay_payment_id }),
      modal: { ondismiss: () => reject(new Error('Payment cancelled.')) },
    })
    rz.on('payment.failed', (r) => reject(new Error(r.error?.description || 'Payment failed.')))
    rz.open()
  })
}

export function luhn(num) {
  const d = num.replace(/\D/g, ''); if (d.length < 13) return false
  let sum = 0
  for (let i = 0; i < d.length; i++) { let n = +d[d.length - 1 - i]; if (i % 2) { n *= 2; if (n > 9) n -= 9 } sum += n }
  return sum % 10 === 0
}
