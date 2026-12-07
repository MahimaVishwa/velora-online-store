// Data layer. Uses Supabase when VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are set,
// otherwise a local demo database persisted in localStorage so the store works out of the box.
import { supabase } from './supabase'
import { PRODUCTS, CATEGORIES, COUPONS, img } from '../data/catalog'
import { sha256, uid, ORDER_STEPS } from './utils'

const KEY = 'velora.db.v2' + (import.meta.env?.VITE_OFFLINE_IMAGES === 'true' ? '.art' : '')
const SESSION = 'velora.session'
const wait = (ms = 250) => new Promise((r) => setTimeout(r, ms))

// ---------- local demo database ----------
function sampleOrders(users) {
  const customers = users.filter((u) => u.role === 'customer')
  const orders = []
  let s = 11
  const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280)
  for (let d = 44; d >= 0; d--) {
    const count = 1 + Math.floor(r() * 4)
    for (let k = 0; k < count; k++) {
      const u = customers[Math.floor(r() * customers.length)]
      const items = Array.from({ length: 1 + Math.floor(r() * 3) }, () => {
        const p = PRODUCTS[Math.floor(r() * PRODUCTS.length)]
        return { id: p.id, name: p.name, image: p.thumbs[0], price: p.price, mrp: p.mrp, qty: 1 + Math.floor(r() * 2), size: p.sizes[2] || '', color: p.colors[0]?.name || '', category: p.category }
      })
      const subtotal = items.reduce((a, i) => a + i.price * i.qty, 0)
      const created = new Date(Date.now() - d * 86400000 - Math.floor(r() * 80000000))
      const stage = d > 6 ? 5 : Math.min(5, Math.floor(r() * 6))
      orders.push({
        id: 'VL' + (100000 + orders.length * 37 + d).toString(),
        userId: u.id, userEmail: u.email, userName: u.name,
        items, address: u.addresses[0],
        payment: { method: r() > 0.35 ? 'online' : 'cod', status: 'paid' },
        totals: { subtotal, discount: 0, shipping: subtotal > 999 ? 0 : 79, tax: 0, total: subtotal + (subtotal > 999 ? 0 : 79) },
        status: d > 3 && r() > 0.93 ? 'Cancelled' : ORDER_STEPS[stage],
        timeline: ORDER_STEPS.slice(0, stage + 1).map((st, i) => ({ status: st, at: new Date(created.getTime() + i * 86400000 * 0.8).toISOString() })),
        createdAt: created.toISOString(), sample: true,
      })
    }
  }
  return orders
}

async function seedDb() {
  const mk = async (name, email, password, role, city, pin) => ({
    id: uid('u_'), name, email, role, phone: '98' + String(Math.abs(hash(email))).slice(0, 8).padEnd(8, '0'),
    password: await sha256(password), points: role === 'customer' ? 150 : 0,
    addresses: [{ id: uid('a_'), label: 'Home', name, phone: '9876543210', line1: '42, Park Avenue', line2: 'Near City Mall', city, state: 'Maharashtra', pincode: pin, isDefault: true }],
    createdAt: new Date(Date.now() - Math.floor(Math.abs(hash(email)) % 90) * 86400000).toISOString(),
  })
  const users = [
    await mk('Store Admin', 'admin@velora.store', 'Admin@123', 'admin', 'Mumbai', '400001'),
    await mk('Demo Shopper', 'demo@velora.store', 'Demo@123', 'customer', 'Pune', '411001'),
    ...(await Promise.all([
      ['Riya Kapoor', 'riya.k@example.com', 'Mumbai', '400050'], ['Aditya Rao', 'aditya.rao@example.com', 'Bengaluru', '560001'],
      ['Sneha Iyer', 'sneha.i@example.com', 'Chennai', '600001'], ['Karan Mehta', 'karan.m@example.com', 'New Delhi', '110001'],
      ['Ishita Bose', 'ishita.b@example.com', 'Kolkata', '700001'], ['Farhan Ali', 'farhan.a@example.com', 'Hyderabad', '500001'],
      ['Neha Joshi', 'neha.j@example.com', 'Ahmedabad', '380001'], ['Rahul Verma', 'rahul.v@example.com', 'Jaipur', '302001'],
    ].map(([n, e, c, p]) => mk(n, e, 'Password@1', 'customer', c, p)))),
  ]
  return { products: PRODUCTS, categories: CATEGORIES.map((c) => ({ ...c, image: img(c.image, 700) })), coupons: COUPONS, users, orders: sampleOrders(users), subscribers: [] }
}
function hash(s) { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return h }

let cache = null
async function local() {
  if (cache) return cache
  try { cache = JSON.parse(localStorage.getItem(KEY)) } catch { cache = null }
  if (!cache) { cache = await seedDb(); persist() }
  return cache
}
function persist() { try { localStorage.setItem(KEY, JSON.stringify(cache)) } catch (e) { console.warn('Could not save', e) } }
const publicUser = (u) => (u ? (({ password, ...rest }) => rest)(u) : null)

// ---------- Supabase mappers ----------
const toProduct = (r) => ({ ...r, reviewCount: r.review_count, createdAt: r.created_at })
const fromProduct = ({ reviewCount, createdAt, review_count, created_at, ...p }) => ({ ...p, review_count: reviewCount ?? review_count ?? 0 })
const toOrder = (r) => ({ id: r.id, userId: r.user_id, userEmail: r.user_email, userName: r.user_name, items: r.items, address: r.address, payment: r.payment, totals: r.totals, status: r.status, timeline: r.timeline, createdAt: r.created_at })
const fromOrder = (o) => ({ id: o.id, user_id: o.userId, user_email: o.userEmail, user_name: o.userName, items: o.items, address: o.address, payment: o.payment, totals: o.totals, status: o.status, timeline: o.timeline })
const toCoupon = (r) => ({ code: r.code, type: r.type, value: r.value, minOrder: r.min_order, maxDiscount: r.max_discount, description: r.description, active: r.active })
const fromCoupon = (c) => ({ code: c.code, type: c.type, value: c.value, min_order: c.minOrder || 0, max_discount: c.maxDiscount || null, description: c.description, active: c.active })
const toProfile = (r, email) => r && ({ id: r.id, name: r.name, email: r.email || email, phone: r.phone, role: r.role, addresses: r.addresses || [], points: r.points || 0, createdAt: r.created_at })
const must = ({ data, error }) => { if (error) throw new Error(error.message); return data }

// ---------- public API ----------
export const db = {
  async listProducts() {
    if (supabase) {
      const rows = must(await supabase.from('products').select('*').order('created_at', { ascending: false }))
      return rows.length ? rows.map(toProduct) : PRODUCTS
    }
    await wait(350); return (await local()).products
  },
  async saveProduct(p) {
    const row = { ...p, id: p.id || p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + uid().slice(0, 4), createdAt: p.createdAt || new Date().toISOString() }
    if (supabase) return toProduct(must(await supabase.from('products').upsert(fromProduct(row)).select().single()))
    const d = await local(); const i = d.products.findIndex((x) => x.id === row.id)
    i >= 0 ? (d.products[i] = row) : d.products.unshift(row); persist(); return row
  },
  async deleteProduct(id) {
    if (supabase) return must(await supabase.from('products').delete().eq('id', id))
    const d = await local(); d.products = d.products.filter((p) => p.id !== id); persist()
  },

  async listCategories() {
    if (supabase) { const rows = must(await supabase.from('categories').select('*').order('name')); return rows.length ? rows : CATEGORIES.map((c) => ({ ...c, image: img(c.image, 700) })) }
    return (await local()).categories
  },
  async saveCategory(c) {
    const row = { ...c, id: c.id || c.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') }
    if (supabase) return must(await supabase.from('categories').upsert(row).select().single())
    const d = await local(); const i = d.categories.findIndex((x) => x.id === row.id)
    i >= 0 ? (d.categories[i] = row) : d.categories.push(row); persist(); return row
  },
  async deleteCategory(id) {
    if (supabase) return must(await supabase.from('categories').delete().eq('id', id))
    const d = await local(); d.categories = d.categories.filter((c) => c.id !== id); persist()
  },

  async listCoupons() {
    if (supabase) { const rows = must(await supabase.from('coupons').select('*')); return rows.length ? rows.map(toCoupon) : COUPONS }
    return (await local()).coupons
  },
  async saveCoupon(c) {
    const row = { ...c, code: c.code.toUpperCase().trim() }
    if (supabase) return toCoupon(must(await supabase.from('coupons').upsert(fromCoupon(row)).select().single()))
    const d = await local(); const i = d.coupons.findIndex((x) => x.code === row.code)
    i >= 0 ? (d.coupons[i] = row) : d.coupons.push(row); persist(); return row
  },
  async deleteCoupon(code) {
    if (supabase) return must(await supabase.from('coupons').delete().eq('code', code))
    const d = await local(); d.coupons = d.coupons.filter((c) => c.code !== code); persist()
  },

  async listOrders(userId) {
    if (supabase) {
      let q = supabase.from('orders').select('*').order('created_at', { ascending: false })
      if (userId) q = q.eq('user_id', userId)
      return must(await q).map(toOrder)
    }
    const d = await local()
    return d.orders.filter((o) => !userId || o.userId === userId).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  },
  async getOrder(id) {
    if (supabase) { const r = must(await supabase.from('orders').select('*').eq('id', id).maybeSingle()); return r && toOrder(r) }
    return (await local()).orders.find((o) => o.id === id) || null
  },
  async createOrder(order) {
    const row = { ...order, id: 'VL' + Date.now().toString().slice(-7), createdAt: new Date().toISOString(), status: 'Placed', timeline: [{ status: 'Placed', at: new Date().toISOString() }] }
    if (supabase) {
      const saved = toOrder(must(await supabase.from('orders').insert(fromOrder(row)).select().single()))
      await supabase.rpc('decrement_stock', { items: row.items.map((i) => ({ id: i.id, qty: i.qty })) }).then(() => {}, () => {})
      return saved
    }
    await wait(600)
    const d = await local()
    d.orders.unshift(row)
    row.items.forEach((i) => { const p = d.products.find((x) => x.id === i.id); if (p) { p.stock = Math.max(0, p.stock - i.qty); p.sold += i.qty } })
    persist(); return row
  },
  async updateOrderStatus(id, status) {
    const now = new Date().toISOString()
    if (supabase) {
      const cur = await db.getOrder(id)
      const timeline = [...(cur?.timeline || []), { status, at: now }]
      return toOrder(must(await supabase.from('orders').update({ status, timeline }).eq('id', id).select().single()))
    }
    const d = await local(); const o = d.orders.find((x) => x.id === id)
    if (o) { o.status = status; o.timeline = [...o.timeline.filter((t) => t.status !== status), { status, at: now }]; persist() }
    return o
  },

  async listCustomers() {
    if (supabase) return must(await supabase.from('profiles').select('*').order('created_at', { ascending: false })).map((r) => toProfile(r))
    return (await local()).users.map(publicUser)
  },
  async subscribe(email) {
    if (supabase) { const { error } = await supabase.from('subscribers').insert({ email }); if (error && !String(error.message).includes('duplicate')) throw new Error(error.message); return }
    const d = await local(); if (!d.subscribers.includes(email)) d.subscribers.push(email); persist(); await wait(400)
  },

  // ---------- auth ----------
  auth: {
    async current() {
      if (supabase) {
        const { data } = await supabase.auth.getSession()
        const u = data.session?.user; if (!u) return null
        const p = (await supabase.from('profiles').select('*').eq('id', u.id).maybeSingle()).data
        return toProfile(p, u.email) || { id: u.id, email: u.email, name: u.user_metadata?.name || u.email, role: 'customer', addresses: [], points: 0 }
      }
      const id = localStorage.getItem(SESSION); if (!id) return null
      return publicUser((await local()).users.find((u) => u.id === id))
    },
    async signUp({ name, email, password }) {
      email = email.toLowerCase().trim()
      if (supabase) {
        const data = must(await supabase.auth.signUp({ email, password, options: { data: { name } } }))
        if (!data.session) return { needsConfirmation: true }
        return { user: await db.auth.current() }
      }
      const d = await local(); await wait(500)
      if (d.users.some((u) => u.email === email)) throw new Error('An account with this email already exists.')
      const user = { id: uid('u_'), name, email, role: 'customer', phone: '', password: await sha256(password), points: 100, addresses: [], createdAt: new Date().toISOString() }
      d.users.push(user); persist(); localStorage.setItem(SESSION, user.id)
      return { user: publicUser(user) }
    },
    async signIn({ email, password }) {
      email = email.toLowerCase().trim()
      if (supabase) { must(await supabase.auth.signInWithPassword({ email, password })); return db.auth.current() }
      const d = await local(); await wait(500)
      const u = d.users.find((x) => x.email === email)
      if (!u || u.password !== (await sha256(password))) throw new Error('Incorrect email or password.')
      localStorage.setItem(SESSION, u.id); return publicUser(u)
    },
    async signOut() {
      if (supabase) await supabase.auth.signOut()
      localStorage.removeItem(SESSION)
    },
    async resetPassword(email) {
      if (supabase) { must(await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin })); return }
      await wait(700) // demo mode: pretend we sent an email
    },
    async updateProfile(id, patch) {
      if (supabase) {
        const row = must(await supabase.from('profiles').update({ name: patch.name, phone: patch.phone, addresses: patch.addresses, points: patch.points }).eq('id', id).select().single())
        return toProfile(row)
      }
      const d = await local(); const u = d.users.find((x) => x.id === id); if (!u) throw new Error('User not found')
      Object.assign(u, patch); persist(); return publicUser(u)
    },
    async changePassword(id, current, next) {
      if (supabase) { must(await supabase.auth.updateUser({ password: next })); return }
      const d = await local(); const u = d.users.find((x) => x.id === id)
      if (u.password !== (await sha256(current))) throw new Error('Current password is incorrect.')
      u.password = await sha256(next); persist()
    },
  },

  resetDemo() { localStorage.removeItem(KEY); cache = null },
}
