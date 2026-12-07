import { useMemo, useState } from 'react'
import { Plus, Pencil, Trash2, Search, Download, Eye } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { db } from '../lib/db'
import { AdminCard, AdminTitle, STATUS_STYLE } from './AdminLayout'
import { useAdminData, useStats, Kpi, RevenueChart, CategoryChart } from './Dashboard'
import { Modal, Field, Spinner, Skeleton } from '../components/ui'
import { cx, inr, fmtDate, pctOff, ORDER_STEPS } from '../lib/utils'
import { IndianRupee, ShoppingCart, Wallet, Banknote } from 'lucide-react'

const TAGS = ['trending', 'bestseller', 'new', 'flash', 'recommended']

function Confirm({ open, text, onYes, onNo }) {
  const [busy, setBusy] = useState(false)
  return (
    <Modal open={open} onClose={onNo} className="max-w-sm" label="Confirm">
      <div className="p-6"><p className="font-semibold">Are you sure?</p><p className="mt-1 text-sm text-ink-500">{text}</p>
        <div className="mt-6 flex justify-end gap-2"><button onClick={onNo} className="btn-ghost">Cancel</button><button disabled={busy} onClick={async () => { setBusy(true); await onYes(); setBusy(false) }} className="btn bg-red-600 text-white hover:bg-red-700">{busy && <Spinner />}Delete</button></div>
      </div>
    </Modal>
  )
}

function toForm(p) {
  return p ? {
    ...p, images: p.images.join('\n'), colors: p.colors.map((c) => `${c.name}:${c.hex}`).join(', '), sizes: p.sizes.join(', '),
    specs: Object.entries(p.specs).filter(([k]) => k !== 'Brand').map(([k, v]) => `${k}: ${v}`).join('\n'),
  } : { name: '', brand: '', category: '', price: '', mrp: '', stock: 20, images: '', colors: 'Black:#111111', sizes: '', tags: [], description: '', specs: '', rating: 4.5, reviewCount: 0, sold: 0 }
}

function ProductForm({ initial, categories, onSave, onCancel }) {
  const [v, setV] = useState(toForm(initial))
  const [err, setErr] = useState({})
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value })
  const submit = async (e) => {
    e.preventDefault()
    const er = {}
    if (v.name.trim().length < 3) er.name = 'Name is required (3+ characters)'
    if (!v.brand.trim()) er.brand = 'Brand is required'
    if (!v.category) er.category = 'Pick a category'
    if (!(Number(v.price) > 0)) er.price = 'Enter a price above 0'
    if (!(Number(v.mrp) >= Number(v.price))) er.mrp = 'MRP must be at least the price'
    if (!(Number(v.stock) >= 0)) er.stock = 'Stock cannot be negative'
    const images = v.images.split(/\s+/).filter(Boolean)
    if (!images.length || images.some((u) => !/^https?:\/\//.test(u))) er.images = 'Add at least one image URL (https://…)'
    if (v.description.trim().length < 10) er.description = 'Add a short description (10+ characters)'
    setErr(er); if (Object.keys(er).length) return
    const colors = v.colors.split(',').map((s) => s.trim()).filter(Boolean).map((s) => { const [name, hex] = s.split(':'); return { name: name.trim(), hex: (hex || '#888888').trim() } })
    const specs = { Brand: v.brand.trim(), ...Object.fromEntries(v.specs.split('\n').map((l) => l.split(':')).filter((a) => a.length > 1).map(([k, ...r]) => [k.trim(), r.join(':').trim()])) }
    setBusy(true)
    try {
      await onSave({ ...initial, name: v.name.trim(), brand: v.brand.trim(), category: v.category, price: Number(v.price), mrp: Number(v.mrp), stock: Number(v.stock), images, thumbs: images, colors, sizes: v.sizes.split(',').map((s) => s.trim()).filter(Boolean), tags: v.tags, description: v.description.trim(), highlights: initial?.highlights || ['30-day easy returns', 'Free delivery on orders above ₹999'], specs, rating: Number(v.rating) || 4.5, reviewCount: Number(v.reviewCount) || 0, sold: Number(v.sold) || 0 })
    } catch (x) { setErr({ form: x.message }) }
    setBusy(false)
  }
  const inp = (k, props = {}) => <input className={cx('input', err[k] && 'input-error')} value={v[k]} onChange={set(k)} {...props} />
  return (
    <form onSubmit={submit} className="grid gap-4 p-6 sm:grid-cols-2" noValidate>
      <h2 className="font-display text-2xl font-bold sm:col-span-2">{initial ? 'Edit product' : 'Add product'}</h2>
      <div className="sm:col-span-2"><Field label="Product name" error={err.name}>{inp('name')}</Field></div>
      <Field label="Brand" error={err.brand}>{inp('brand')}</Field>
      <Field label="Category" error={err.category}><select className={cx('input', err.category && 'input-error')} value={v.category} onChange={set('category')}><option value="">Select…</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
      <Field label="Selling price (₹)" error={err.price}>{inp('price', { type: 'number', min: 0 })}</Field>
      <Field label="MRP (₹)" error={err.mrp} hint={v.price && v.mrp ? `${pctOff(+v.price, +v.mrp)}% discount` : ''}>{inp('mrp', { type: 'number', min: 0 })}</Field>
      <Field label="Stock" error={err.stock}>{inp('stock', { type: 'number', min: 0 })}</Field>
      <Field label="Sizes" hint="Comma separated, e.g. S, M, L">{inp('sizes')}</Field>
      <div className="sm:col-span-2"><Field label="Colours" hint="Name:#hex, comma separated">{inp('colors')}</Field></div>
      <div className="sm:col-span-2"><Field label="Image URLs" error={err.images} hint="One per line. The first is the main image."><textarea rows={3} className={cx('input font-mono text-xs', err.images && 'input-error')} value={v.images} onChange={set('images')} /></Field></div>
      <div className="sm:col-span-2"><Field label="Description" error={err.description}><textarea rows={3} className={cx('input', err.description && 'input-error')} value={v.description} onChange={set('description')} /></Field></div>
      <div className="sm:col-span-2"><Field label="Specifications" hint="One per line, e.g. Material: Leather"><textarea rows={3} className="input" value={v.specs} onChange={set('specs')} /></Field></div>
      <div className="sm:col-span-2"><p className="label">Collections</p><div className="flex flex-wrap gap-2">{TAGS.map((t) => <button type="button" key={t} onClick={() => setV({ ...v, tags: v.tags.includes(t) ? v.tags.filter((x) => x !== t) : [...v.tags, t] })} className={cx('chip capitalize', v.tags.includes(t) && 'chip-active')}>{t}</button>)}</div></div>
      {err.form && <p className="text-sm text-red-600 sm:col-span-2">{err.form}</p>}
      <div className="flex gap-2 sm:col-span-2"><button disabled={busy} className="btn-primary">{busy && <Spinner />}Save product</button><button type="button" onClick={onCancel} className="btn-ghost">Cancel</button></div>
    </form>
  )
}

export function Products() {
  const { products, categories, reload, toast } = useStore()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('')
  const [edit, setEdit] = useState(null)
  const [del, setDel] = useState(null)
  const list = products.filter((p) => (!cat || p.category === cat) && (p.name + p.brand).toLowerCase().includes(q.toLowerCase()))
  const save = async (p) => { await db.saveProduct(p); await reload(); setEdit(null); toast(p.id ? 'Product updated' : 'Product added') }
  return (
    <div>
      <AdminTitle title="Products" subtitle={`${products.length} products in catalog`} action={<button onClick={() => setEdit('new')} className="btn-accent"><Plus size={16} />Add product</button>} />
      <AdminCard>
        <div className="mb-4 flex flex-wrap gap-3">
          <div className="relative min-w-[220px] flex-1"><Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products" className="input pl-10" /></div>
          <select value={cat} onChange={(e) => setCat(e.target.value)} className="input w-auto"><option value="">All categories</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        </div>
        <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-sm">
          <thead><tr className="text-left text-xs uppercase tracking-wider text-ink-400"><th className="pb-3">Product</th><th className="pb-3">Category</th><th className="pb-3">Price</th><th className="pb-3">Stock</th><th className="pb-3">Rating</th><th className="pb-3">Sold</th><th className="pb-3 text-right">Actions</th></tr></thead>
          <tbody>{list.map((p) => (
            <tr key={p.id} className="border-t border-ink-100 dark:border-ink-800">
              <td className="py-3"><div className="flex items-center gap-3"><img src={p.thumbs?.[0] || p.images[0]} alt="" className="h-11 w-11 rounded-lg object-cover" /><div className="min-w-0"><p className="max-w-[260px] truncate font-medium">{p.name}</p><p className="text-xs text-ink-400">{p.brand}</p></div></div></td>
              <td className="capitalize">{p.category}</td>
              <td><p className="font-semibold">{inr(p.price)}</p><p className="text-xs text-ink-400 line-through">{inr(p.mrp)}</p></td>
              <td><span className={cx('badge', p.stock === 0 ? 'bg-red-100 text-red-700' : p.stock <= 8 ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700')}>{p.stock}</span></td>
              <td>{p.rating}★</td><td>{p.sold.toLocaleString('en-IN')}</td>
              <td className="text-right"><button onClick={() => setEdit(p)} className="icon-btn h-8 w-8" aria-label="Edit"><Pencil size={15} /></button><button onClick={() => setDel(p)} className="icon-btn h-8 w-8 text-red-600" aria-label="Delete"><Trash2 size={15} /></button></td>
            </tr>
          ))}</tbody>
        </table></div>
        {!list.length && <p className="py-8 text-center text-sm text-ink-400">No products match.</p>}
      </AdminCard>
      <Modal open={!!edit} onClose={() => setEdit(null)} className="max-w-2xl" label="Product form">{edit && <ProductForm initial={edit === 'new' ? null : edit} categories={categories} onSave={save} onCancel={() => setEdit(null)} />}</Modal>
      <Confirm open={!!del} text={`Delete “${del?.name}”? This cannot be undone.`} onNo={() => setDel(null)} onYes={async () => { await db.deleteProduct(del.id); await reload(); setDel(null); toast('Product deleted', 'info') }} />
    </div>
  )
}

export function Categories() {
  const { categories, products, reload, toast } = useStore()
  const [edit, setEdit] = useState(null)
  const [del, setDel] = useState(null)
  const [err, setErr] = useState({})
  const save = async (e) => {
    e.preventDefault()
    const er = {}; if (edit.name.trim().length < 2) er.name = 'Name is required'; if (!/^https?:\/\//.test(edit.image)) er.image = 'Enter an image URL'
    setErr(er); if (Object.keys(er).length) return
    await db.saveCategory(edit); await reload(); setEdit(null); toast('Category saved')
  }
  return (
    <div>
      <AdminTitle title="Categories" subtitle={`${categories.length} categories`} action={<button onClick={() => { setErr({}); setEdit({ name: '', tagline: '', image: '' }) }} className="btn-accent"><Plus size={16} />Add category</button>} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {categories.map((c) => (
          <div key={c.id} className="overflow-hidden rounded-2xl border border-ink-100 bg-white shadow-soft dark:border-ink-800 dark:bg-ink-900">
            <img src={c.image} alt="" className="h-36 w-full object-cover" />
            <div className="flex items-center justify-between p-4"><div><p className="font-semibold">{c.name}</p><p className="text-xs text-ink-400">{products.filter((p) => p.category === c.id).length} products · {c.tagline}</p></div>
              <div className="flex"><button onClick={() => { setErr({}); setEdit(c) }} className="icon-btn h-8 w-8" aria-label="Edit"><Pencil size={15} /></button><button onClick={() => setDel(c)} className="icon-btn h-8 w-8 text-red-600" aria-label="Delete"><Trash2 size={15} /></button></div>
            </div>
          </div>
        ))}
      </div>
      <Modal open={!!edit} onClose={() => setEdit(null)} className="max-w-md" label="Category">
        {edit && <form onSubmit={save} className="space-y-4 p-6" noValidate>
          <h2 className="font-display text-2xl font-bold">{edit.id ? 'Edit category' : 'New category'}</h2>
          <Field label="Name" error={err.name}><input className={cx('input', err.name && 'input-error')} value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></Field>
          <Field label="Tagline"><input className="input" value={edit.tagline} onChange={(e) => setEdit({ ...edit, tagline: e.target.value })} /></Field>
          <Field label="Image URL" error={err.image}><input className={cx('input', err.image && 'input-error')} value={edit.image} onChange={(e) => setEdit({ ...edit, image: e.target.value })} /></Field>
          <button className="btn-primary">Save</button>
        </form>}
      </Modal>
      <Confirm open={!!del} text={`Delete the “${del?.name}” category? Products in it keep their data but won't be listed under it.`} onNo={() => setDel(null)} onYes={async () => { await db.deleteCategory(del.id); await reload(); setDel(null); toast('Category deleted', 'info') }} />
    </div>
  )
}

export function Inventory() {
  const { products, reload, toast } = useStore()
  const [draft, setDraft] = useState({})
  const [filter, setFilter] = useState('all')
  const list = products.filter((p) => filter === 'all' || (filter === 'low' ? p.stock > 0 && p.stock <= 8 : p.stock === 0)).sort((a, b) => a.stock - b.stock)
  const save = async (p) => { await db.saveProduct({ ...p, stock: Math.max(0, Number(draft[p.id])) }); setDraft((d) => { const n = { ...d }; delete n[p.id]; return n }); await reload(); toast(`Stock updated for ${p.name}`) }
  return (
    <div>
      <AdminTitle title="Inventory" subtitle={`${products.reduce((a, p) => a + p.stock, 0).toLocaleString('en-IN')} units across ${products.length} products`} />
      <div className="mb-4 flex gap-2">{[['all', 'All'], ['low', 'Low stock'], ['out', 'Out of stock']].map(([k, l]) => <button key={k} onClick={() => setFilter(k)} className={cx('chip py-1.5', filter === k && 'chip-active')}>{l} ({products.filter((p) => k === 'all' || (k === 'low' ? p.stock > 0 && p.stock <= 8 : p.stock === 0)).length})</button>)}</div>
      <AdminCard>
        <div className="overflow-x-auto"><table className="w-full min-w-[640px] text-sm">
          <thead><tr className="text-left text-xs uppercase tracking-wider text-ink-400"><th className="pb-3">Product</th><th className="pb-3">Status</th><th className="pb-3">In stock</th><th className="pb-3">Update stock</th></tr></thead>
          <tbody>{list.map((p) => (
            <tr key={p.id} className="border-t border-ink-100 dark:border-ink-800">
              <td className="py-3"><div className="flex items-center gap-3"><img src={p.thumbs?.[0]} alt="" className="h-10 w-10 rounded-lg object-cover" /><span className="font-medium">{p.name}</span></div></td>
              <td><span className={cx('badge', p.stock === 0 ? 'bg-red-100 text-red-700' : p.stock <= 8 ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700')}>{p.stock === 0 ? 'Out of stock' : p.stock <= 8 ? 'Low' : 'Healthy'}</span></td>
              <td className="font-semibold tabular-nums">{p.stock}</td>
              <td><div className="flex items-center gap-2"><input type="number" min={0} value={draft[p.id] ?? p.stock} onChange={(e) => setDraft({ ...draft, [p.id]: e.target.value })} className="input w-24 py-1.5" aria-label="Stock" /><button disabled={draft[p.id] == null || +draft[p.id] === p.stock} onClick={() => save(p)} className="btn-primary px-3 py-1.5 text-xs">Save</button><button onClick={() => setDraft({ ...draft, [p.id]: p.stock + 25 })} className="btn-ghost px-2 py-1.5 text-xs">+25</button></div></td>
            </tr>
          ))}</tbody>
        </table></div>
        {!list.length && <p className="py-8 text-center text-sm text-ink-400">Nothing here.</p>}
      </AdminCard>
    </div>
  )
}

export function Orders() {
  const [data, load] = useAdminData()
  const { toast } = useStore()
  const [status, setStatus] = useState('')
  const [q, setQ] = useState('')
  const [view, setView] = useState(null)
  if (!data) return <Skeleton className="h-96" />
  const list = data.orders.filter((o) => (!status || o.status === status) && (o.id + o.userName + o.userEmail).toLowerCase().includes(q.toLowerCase()))
  const change = async (o, s) => { await db.updateOrderStatus(o.id, s); await load(); toast(`Order ${o.id} marked ${s}`) }
  return (
    <div>
      <AdminTitle title="Orders" subtitle={`${data.orders.length} orders`} />
      <div className="no-scrollbar mb-4 flex gap-2 overflow-x-auto">{['', ...ORDER_STEPS, 'Cancelled'].map((s) => <button key={s} onClick={() => setStatus(s)} className={cx('chip shrink-0 py-1.5', status === s && 'chip-active')}>{s || 'All'} ({data.orders.filter((o) => !s || o.status === s).length})</button>)}</div>
      <AdminCard>
        <div className="relative mb-4"><Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by order ID, name or email" className="input pl-10" /></div>
        <div className="overflow-x-auto"><table className="w-full min-w-[820px] text-sm">
          <thead><tr className="text-left text-xs uppercase tracking-wider text-ink-400"><th className="pb-3">Order</th><th className="pb-3">Customer</th><th className="pb-3">Date</th><th className="pb-3">Items</th><th className="pb-3">Payment</th><th className="pb-3">Total</th><th className="pb-3">Status</th><th /></tr></thead>
          <tbody>{list.slice(0, 100).map((o) => (
            <tr key={o.id} className="border-t border-ink-100 dark:border-ink-800">
              <td className="py-3 font-mono text-xs">{o.id}</td>
              <td><p className="font-medium">{o.userName}</p><p className="text-xs text-ink-400">{o.userEmail}</p></td>
              <td className="text-ink-500">{fmtDate(o.createdAt, { day: 'numeric', month: 'short' })}</td>
              <td>{o.items.reduce((a, i) => a + i.qty, 0)}</td>
              <td className="uppercase text-xs">{o.payment.method}</td>
              <td className="font-semibold">{inr(o.totals.total)}</td>
              <td><select value={o.status} onChange={(e) => change(o, e.target.value)} className={cx('cursor-pointer rounded-full border-0 py-1 pl-3 pr-8 text-xs font-bold', STATUS_STYLE[o.status])}>{[...ORDER_STEPS, 'Cancelled'].map((s) => <option key={s}>{s}</option>)}</select></td>
              <td><button onClick={() => setView(o)} className="icon-btn h-8 w-8" aria-label="View"><Eye size={15} /></button></td>
            </tr>
          ))}</tbody>
        </table></div>
        {list.length > 100 && <p className="pt-4 text-center text-xs text-ink-400">Showing the latest 100 of {list.length}. Narrow with filters.</p>}
      </AdminCard>
      <Modal open={!!view} onClose={() => setView(null)} className="max-w-lg" label="Order">
        {view && <div className="space-y-4 p-6">
          <h2 className="font-display text-2xl font-bold">Order {view.id}</h2>
          <p className="text-sm text-ink-500">{view.userName} · {view.userEmail}<br />{view.address?.line1}, {view.address?.city} {view.address?.pincode}</p>
          <ul className="divide-y divide-ink-100 dark:divide-ink-800">{view.items.map((i, k) => <li key={k} className="flex items-center gap-3 py-2 text-sm"><img src={i.image} alt="" className="h-10 w-10 rounded-lg object-cover" /><span className="flex-1">{i.name} × {i.qty}</span><b>{inr(i.price * i.qty)}</b></li>)}</ul>
          <p className="flex justify-between border-t border-ink-100 pt-3 font-bold dark:border-ink-800"><span>Total</span>{inr(view.totals.total)}</p>
        </div>}
      </Modal>
    </div>
  )
}

export function Coupons() {
  const { coupons, reload, toast } = useStore()
  const [edit, setEdit] = useState(null)
  const [del, setDel] = useState(null)
  const [err, setErr] = useState({})
  const save = async (e) => {
    e.preventDefault()
    const er = {}
    if (!/^[A-Z0-9]{3,15}$/.test(edit.code.toUpperCase())) er.code = '3–15 letters or numbers'
    if (edit.type !== 'shipping' && !(Number(edit.value) > 0)) er.value = 'Enter a value above 0'
    if (edit.type === 'percent' && Number(edit.value) > 90) er.value = 'Max 90%'
    if (!edit.description.trim()) er.description = 'Add a description'
    setErr(er); if (Object.keys(er).length) return
    await db.saveCoupon({ ...edit, value: Number(edit.value) || 0, minOrder: Number(edit.minOrder) || 0, maxDiscount: Number(edit.maxDiscount) || null })
    await reload(); setEdit(null); toast('Coupon saved')
  }
  const toggle = async (c) => { await db.saveCoupon({ ...c, active: !c.active }); await reload() }
  return (
    <div>
      <AdminTitle title="Discounts & coupons" action={<button onClick={() => { setErr({}); setEdit({ code: '', type: 'percent', value: 10, minOrder: 0, maxDiscount: '', description: '', active: true }) }} className="btn-accent"><Plus size={16} />New coupon</button>} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {coupons.map((c) => (
          <div key={c.code} className={cx('rounded-2xl border-2 border-dashed bg-white p-5 dark:bg-ink-900', c.active ? 'border-brand-300' : 'border-ink-200 opacity-60 dark:border-ink-700')}>
            <div className="flex items-start justify-between"><p className="font-mono text-xl font-bold text-brand-600">{c.code}</p>
              <label className="relative inline-flex cursor-pointer"><input type="checkbox" checked={c.active} onChange={() => toggle(c)} className="peer sr-only" /><span className="h-5 w-9 rounded-full bg-ink-200 transition after:absolute after:left-0.5 after:top-0.5 after:h-4 after:w-4 after:rounded-full after:bg-white after:transition peer-checked:bg-emerald-500 peer-checked:after:translate-x-4" /></label>
            </div>
            <p className="mt-1 text-sm text-ink-500">{c.description}</p>
            <p className="mt-3 text-xs text-ink-400">{c.type === 'percent' ? `${c.value}% off${c.maxDiscount ? `, up to ${inr(c.maxDiscount)}` : ''}` : c.type === 'flat' ? `${inr(c.value)} off` : 'Free shipping'} · min order {inr(c.minOrder || 0)}</p>
            <div className="mt-3 flex gap-1"><button onClick={() => { setErr({}); setEdit({ ...c, maxDiscount: c.maxDiscount || '' }) }} className="btn-ghost px-3 py-1 text-xs"><Pencil size={13} />Edit</button><button onClick={() => setDel(c)} className="btn-ghost px-3 py-1 text-xs text-red-600"><Trash2 size={13} />Delete</button></div>
          </div>
        ))}
      </div>
      <Modal open={!!edit} onClose={() => setEdit(null)} className="max-w-md" label="Coupon">
        {edit && <form onSubmit={save} className="grid gap-4 p-6 sm:grid-cols-2" noValidate>
          <h2 className="font-display text-2xl font-bold sm:col-span-2">Coupon</h2>
          <Field label="Code" error={err.code}><input className={cx('input font-mono uppercase', err.code && 'input-error')} value={edit.code} onChange={(e) => setEdit({ ...edit, code: e.target.value.toUpperCase() })} /></Field>
          <Field label="Type"><select className="input" value={edit.type} onChange={(e) => setEdit({ ...edit, type: e.target.value })}><option value="percent">Percentage</option><option value="flat">Flat amount</option><option value="shipping">Free shipping</option></select></Field>
          {edit.type !== 'shipping' && <Field label={edit.type === 'percent' ? 'Percent off' : 'Amount off (₹)'} error={err.value}><input type="number" className={cx('input', err.value && 'input-error')} value={edit.value} onChange={(e) => setEdit({ ...edit, value: e.target.value })} /></Field>}
          <Field label="Min order (₹)"><input type="number" className="input" value={edit.minOrder} onChange={(e) => setEdit({ ...edit, minOrder: e.target.value })} /></Field>
          {edit.type === 'percent' && <Field label="Max discount (₹)"><input type="number" className="input" value={edit.maxDiscount} onChange={(e) => setEdit({ ...edit, maxDiscount: e.target.value })} /></Field>}
          <div className="sm:col-span-2"><Field label="Description" error={err.description}><input className={cx('input', err.description && 'input-error')} value={edit.description} onChange={(e) => setEdit({ ...edit, description: e.target.value })} /></Field></div>
          <button className="btn-primary sm:col-span-2">Save coupon</button>
        </form>}
      </Modal>
      <Confirm open={!!del} text={`Delete coupon ${del?.code}?`} onNo={() => setDel(null)} onYes={async () => { await db.deleteCoupon(del.code); await reload(); setDel(null); toast('Coupon deleted', 'info') }} />
    </div>
  )
}

export function Customers() {
  const [data] = useAdminData()
  const [q, setQ] = useState('')
  const [view, setView] = useState(null)
  const rows = useMemo(() => data ? data.customers.map((c) => { const os = data.orders.filter((o) => o.userId === c.id && o.status !== 'Cancelled'); return { ...c, orders: os.length, spent: os.reduce((a, o) => a + o.totals.total, 0), last: os[0]?.createdAt, list: os } }).sort((a, b) => b.spent - a.spent) : [], [data])
  if (!data) return <Skeleton className="h-96" />
  const list = rows.filter((c) => (c.name + c.email).toLowerCase().includes(q.toLowerCase()))
  return (
    <div>
      <AdminTitle title="Customers" subtitle={`${rows.length} registered accounts`} />
      <AdminCard>
        <div className="relative mb-4"><Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search customers" className="input pl-10" /></div>
        <div className="overflow-x-auto"><table className="w-full min-w-[720px] text-sm">
          <thead><tr className="text-left text-xs uppercase tracking-wider text-ink-400"><th className="pb-3">Customer</th><th className="pb-3">Role</th><th className="pb-3">Orders</th><th className="pb-3">Total spent</th><th className="pb-3">Points</th><th className="pb-3">Joined</th><th /></tr></thead>
          <tbody>{list.map((c) => (
            <tr key={c.id} className="border-t border-ink-100 dark:border-ink-800">
              <td className="py-3"><div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-full bg-ink-900 text-sm font-bold text-white dark:bg-ink-700">{c.name?.[0]}</span><div><p className="font-medium">{c.name}</p><p className="text-xs text-ink-400">{c.email}</p></div></div></td>
              <td><span className={cx('badge', c.role === 'admin' ? 'bg-brand-100 text-brand-700' : 'bg-ink-100 text-ink-600 dark:bg-ink-800 dark:text-ink-200')}>{c.role}</span></td>
              <td>{c.orders}</td><td className="font-semibold">{inr(c.spent)}</td><td>{c.points || 0}</td><td className="text-ink-500">{c.createdAt ? fmtDate(c.createdAt) : '—'}</td>
              <td><button onClick={() => setView(c)} className="icon-btn h-8 w-8" aria-label="View"><Eye size={15} /></button></td>
            </tr>
          ))}</tbody>
        </table></div>
      </AdminCard>
      <Modal open={!!view} onClose={() => setView(null)} className="max-w-lg" label="Customer">
        {view && <div className="space-y-4 p-6">
          <h2 className="font-display text-2xl font-bold">{view.name}</h2>
          <p className="text-sm text-ink-500">{view.email}{view.phone && ` · ${view.phone}`}</p>
          <div className="grid grid-cols-3 gap-3 text-center">{[['Orders', view.orders], ['Spent', inr(view.spent)], ['Points', view.points || 0]].map(([l, v]) => <div key={l} className="rounded-xl bg-ink-50 p-3 dark:bg-ink-800"><p className="text-lg font-bold">{v}</p><p className="text-xs text-ink-400">{l}</p></div>)}</div>
          {view.addresses?.[0] && <p className="text-sm"><b>Address:</b> {view.addresses[0].line1}, {view.addresses[0].city} {view.addresses[0].pincode}</p>}
          <ul className="max-h-60 space-y-2 overflow-y-auto">{view.list.map((o) => <li key={o.id} className="flex justify-between rounded-xl border border-ink-100 p-3 text-sm dark:border-ink-800"><span className="font-mono text-xs">{o.id}</span><span className={cx('badge', STATUS_STYLE[o.status])}>{o.status}</span><b>{inr(o.totals.total)}</b></li>)}</ul>
        </div>}
      </Modal>
    </div>
  )
}

export function Reports() {
  const { theme } = useStore()
  const [data] = useAdminData()
  const [days, setDays] = useState(30)
  const s = useStats(data, days)
  if (!s) return <Skeleton className="h-96" />
  const exportCsv = () => {
    const rows = [['Order ID', 'Date', 'Customer', 'Email', 'Items', 'Payment', 'Status', 'Total (INR)'], ...data.orders.map((o) => [o.id, o.createdAt.slice(0, 10), o.userName, o.userEmail, o.items.reduce((a, i) => a + i.qty, 0), o.payment.method, o.status, o.totals.total])]
    const blob = new Blob([rows.map((r) => r.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(',')).join('\n')], { type: 'text/csv' })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `velora-sales-${new Date().toISOString().slice(0, 10)}.csv`; a.click()
  }
  return (
    <div className="space-y-6">
      <AdminTitle title="Sales reports" action={<div className="flex flex-wrap gap-2">{[7, 14, 30].map((d) => <button key={d} onClick={() => setDays(d)} className={cx('chip py-1.5', days === d && 'chip-active')}>Last {d} days</button>)}<button onClick={exportCsv} className="btn-primary py-1.5"><Download size={15} />Export CSV</button></div>} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi icon={IndianRupee} label="Revenue" value={inr(s.revenue)} />
        <Kpi icon={ShoppingCart} label="Orders" value={s.orders} />
        <Kpi icon={Wallet} label="Online payments" value={inr(s.byPay.online)} />
        <Kpi icon={Banknote} label="Cash on delivery" value={inr(s.byPay.cod)} />
      </div>
      <AdminCard title={`Daily revenue, last ${days} days`}><RevenueChart series={s.series} theme={theme} /></AdminCard>
      <div className="grid gap-6 lg:grid-cols-2">
        <AdminCard title="Revenue by category"><CategoryChart data={s.byCat} theme={theme} /></AdminCard>
        <AdminCard title="Orders by status (all time)">
          <ul className="space-y-3">{s.statusCounts.map((r) => { const max = Math.max(...s.statusCounts.map((x) => x.count)) || 1; return (
            <li key={r.status} className="flex items-center gap-3 text-sm"><span className="w-32 shrink-0 text-ink-500">{r.status}</span><span className="h-5 flex-1 overflow-hidden rounded bg-ink-50 dark:bg-ink-800"><span className="block h-full rounded-r bg-[#257de0] dark:bg-[#338ced]" style={{ width: `${(r.count / max) * 100}%` }} /></span><span className="w-10 text-right font-semibold tabular-nums">{r.count}</span></li>
          ) })}</ul>
        </AdminCard>
      </div>
    </div>
  )
}
