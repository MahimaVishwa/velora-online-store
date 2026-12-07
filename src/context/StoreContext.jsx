import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { db } from '../lib/db'
import { uid } from '../lib/utils'

const Ctx = createContext(null)
export const useStore = () => useContext(Ctx)

function usePersisted(key, initial) {
  const [v, setV] = useState(() => {
    try { const s = localStorage.getItem('velora.' + key); return s ? JSON.parse(s) : initial } catch { return initial }
  })
  useEffect(() => { try { localStorage.setItem('velora.' + key, JSON.stringify(v)) } catch { /* storage full */ } }, [key, v])
  return [v, setV]
}

export const FREE_SHIP_MIN = 999
export const SHIPPING_FEE = 79

export function StoreProvider({ children }) {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [coupons, setCoupons] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [user, setUser] = useState(null)
  const [authReady, setAuthReady] = useState(false)

  const [theme, setTheme] = usePersisted('theme', 'light')
  const [cart, setCart] = usePersisted('cart', [])
  const [wishlist, setWishlist] = usePersisted('wishlist', [])
  const [compare, setCompare] = usePersisted('compare', [])
  const [recent, setRecent] = usePersisted('recent', [])
  const [interests, setInterests] = usePersisted('interests', {})
  const [couponCode, setCouponCode] = usePersisted('coupon', '')
  const [personalCoupons, setPersonalCoupons] = usePersisted('myCoupons', [])
  const [notifications, setNotifications] = usePersisted('notifications', [
    { id: 'n1', title: 'Welcome to Velora ✨', body: 'Use code WELCOME10 for 10% off your first order.', type: 'offer', read: false, at: new Date().toISOString() },
    { id: 'n2', title: 'Flash Sale is live 🔥', body: 'Up to 50% off on headphones, watches and bags. Ends tonight.', type: 'offer', read: false, at: new Date().toISOString() },
  ])
  const [toasts, setToasts] = useState([])
  const [quickView, setQuickView] = useState(null)
  const [assistantOpen, setAssistantOpen] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)

  const loadAll = useCallback(async () => {
    setLoading(true); setError(null)
    try {
      const [p, c, k] = await Promise.all([db.listProducts(), db.listCategories(), db.listCoupons()])
      setProducts(p); setCategories(c); setCoupons(k)
    } catch (e) { setError(e.message || 'Could not load the store.') }
    setLoading(false)
  }, [])

  useEffect(() => {
    loadAll()
    db.auth.current().then(setUser).catch(() => {}).finally(() => setAuthReady(true))
  }, [loadAll])

  useEffect(() => { document.documentElement.classList.toggle('dark', theme === 'dark') }, [theme])

  // ---------- toasts & notifications ----------
  const toast = useCallback((message, type = 'success') => {
    const id = uid()
    setToasts((t) => [...t.slice(-3), { id, message, type }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200)
  }, [])
  const notify = useCallback((title, body, type = 'info') => {
    setNotifications((n) => [{ id: uid('n'), title, body, type, read: false, at: new Date().toISOString() }, ...n].slice(0, 30))
  }, [setNotifications])

  // ---------- auth ----------
  const login = async (creds) => { const u = await db.auth.signIn(creds); setUser(u); toast(`Welcome back, ${u.name.split(' ')[0]}!`); return u }
  const register = async (data) => {
    const r = await db.auth.signUp(data)
    if (r.user) { setUser(r.user); notify('Account created 🎉', 'You earned 100 welcome loyalty points.', 'reward'); toast('Account created!') }
    return r
  }
  const logout = async () => { await db.auth.signOut(); setUser(null); toast('Signed out', 'info') }
  const updateProfile = async (patch) => { const u = await db.auth.updateProfile(user.id, { ...patch }); setUser(u); return u }

  // ---------- product helpers ----------
  const byId = useMemo(() => Object.fromEntries(products.map((p) => [p.id, p])), [products])
  const trackView = useCallback((p) => {
    setRecent((r) => [p.id, ...r.filter((x) => x !== p.id)].slice(0, 12))
    setInterests((i) => ({ ...i, [p.category]: (i[p.category] || 0) + 1 }))
  }, [setRecent, setInterests])

  // ---------- cart ----------
  const addToCart = useCallback((p, { size = '', color = '', qty = 1 } = {}, silent) => {
    const key = `${p.id}|${size}|${color}`
    setCart((c) => {
      const ex = c.find((l) => l.key === key)
      if (ex) return c.map((l) => (l.key === key ? { ...l, qty: Math.min(10, l.qty + qty) } : l))
      return [...c, { key, id: p.id, size, color, qty }]
    })
    setInterests((i) => ({ ...i, [p.category]: (i[p.category] || 0) + 2 }))
    if (!silent) toast(`Added to bag: ${p.name}`)
  }, [setCart, setInterests, toast])
  const updateQty = (key, qty) => setCart((c) => c.map((l) => (l.key === key ? { ...l, qty: Math.max(1, Math.min(10, qty)) } : l)))
  const removeFromCart = (key) => setCart((c) => c.filter((l) => l.key !== key))
  const clearCart = () => { setCart([]); setCouponCode('') }

  const lines = useMemo(() => cart.map((l) => ({ ...l, product: byId[l.id] })).filter((l) => l.product), [cart, byId])
  const cartCount = lines.reduce((a, l) => a + l.qty, 0)

  // ---------- wishlist / compare ----------
  const toggleWishlist = (p) => {
    setWishlist((w) => {
      const has = w.includes(p.id)
      toast(has ? 'Removed from wishlist' : 'Saved to wishlist ❤️', has ? 'info' : 'success')
      return has ? w.filter((x) => x !== p.id) : [p.id, ...w]
    })
  }
  const toggleCompare = (p) => {
    setCompare((c) => {
      if (c.includes(p.id)) return c.filter((x) => x !== p.id)
      if (c.length >= 4) { toast('You can compare up to 4 products', 'error'); return c }
      toast('Added to compare')
      return [...c, p.id]
    })
  }

  // ---------- coupons & totals ----------
  const allCoupons = useMemo(() => [...coupons.filter((c) => c.active), ...personalCoupons], [coupons, personalCoupons])
  const findCoupon = (code) => allCoupons.find((c) => c.code === String(code).toUpperCase().trim())
  const couponError = (c, subtotal) => {
    if (!c) return 'This coupon code is not valid.'
    if (c.expiresAt && new Date(c.expiresAt) < new Date()) return 'This coupon has expired.'
    if (subtotal < (c.minOrder || 0)) return `Add items worth ₹${(c.minOrder - subtotal).toLocaleString('en-IN')} more to use ${c.code}.`
    return null
  }

  const totals = useCallback((pointsToUse = 0) => {
    const subtotal = lines.reduce((a, l) => a + l.product.price * l.qty, 0)
    const mrpTotal = lines.reduce((a, l) => a + l.product.mrp * l.qty, 0)
    const coupon = couponCode ? findCoupon(couponCode) : null
    const valid = coupon && !couponError(coupon, subtotal)
    let couponDiscount = 0
    if (valid && coupon.type === 'percent') couponDiscount = Math.min(Math.round((subtotal * coupon.value) / 100), coupon.maxDiscount || Infinity)
    if (valid && coupon.type === 'flat') couponDiscount = Math.min(coupon.value, subtotal)
    const freeShip = subtotal >= FREE_SHIP_MIN || (valid && coupon.type === 'shipping')
    const shipping = subtotal === 0 || freeShip ? 0 : SHIPPING_FEE
    const maxPoints = Math.floor((subtotal - couponDiscount) * 0.2)
    const pointsDiscount = Math.min(pointsToUse, maxPoints, user?.points || 0)
    const total = Math.max(0, subtotal - couponDiscount - pointsDiscount + shipping)
    return { subtotal, mrpTotal, savings: mrpTotal - subtotal, coupon: valid ? coupon : null, couponDiscount, shipping, pointsDiscount, maxPoints, total, tax: Math.round(total - total / 1.18), earnPoints: Math.floor(total / 100) * 5 }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lines, couponCode, allCoupons, user])

  const applyCoupon = (code) => {
    const subtotal = lines.reduce((a, l) => a + l.product.price * l.qty, 0)
    const c = findCoupon(code)
    const err = couponError(c, subtotal)
    if (err) return err
    setCouponCode(c.code); toast(`Coupon ${c.code} applied 🎉`); return null
  }

  const addPersonalCoupon = (c) => setPersonalCoupons((list) => [c, ...list.filter((x) => x.code !== c.code)])

  // ---------- recommendations ----------
  const recommended = useMemo(() => {
    const seen = new Set(recent)
    const score = (p) => (interests[p.category] || 0) * 3 + p.rating + (p.tags.includes('recommended') ? 2 : 0) - (seen.has(p.id) ? 4 : 0)
    return [...products].sort((a, b) => score(b) - score(a)).slice(0, 10)
  }, [products, interests, recent])

  // ---------- order placed ----------
  const onOrderPlaced = async (order, pointsUsed) => {
    clearCart()
    const earned = Math.floor(order.totals.total / 100) * 5
    if (user) {
      try { await updateProfile({ points: Math.max(0, (user.points || 0) - pointsUsed) + earned }) } catch { /* ignore */ }
    }
    notify(`Order ${order.id} placed ✅`, `We'll notify you as it moves. You earned ${earned} loyalty points.`, 'order')
  }

  // Simulated live order updates for the newest order (demo realism).
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])

  const value = {
    products, categories, coupons, setCoupons, loading, error, reload: loadAll, byId,
    user, authReady, login, register, logout, updateProfile, setUser,
    theme, toggleTheme: () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')),
    cart, lines, cartCount, addToCart, updateQty, removeFromCart, clearCart, cartOpen, setCartOpen,
    wishlist, toggleWishlist, compare, toggleCompare, setCompare,
    recent, trackView, recommended, interests,
    couponCode, setCouponCode, applyCoupon, totals, allCoupons, addPersonalCoupon, personalCoupons,
    notifications, setNotifications, notify, toasts, toast,
    quickView, setQuickView, assistantOpen, setAssistantOpen, onOrderPlaced,
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
