import { useState } from 'react'
import { NavLink, Navigate, Outlet, Link } from 'react-router-dom'
import { User, Package, MapPin, Heart, Award, Lock, LogOut, Plus, Pencil, Trash2, Gift, Crown } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { Field, PageTitle, Spinner } from '../components/ui'
import AddressForm from '../components/AddressForm'
import { db } from '../lib/db'
import { cx, fmtDate, PHONE_RE } from '../lib/utils'

export function AccountLayout() {
  const { user, authReady, logout } = useStore()
  if (!authReady) return <div className="grid min-h-[50vh] place-items-center"><Spinner className="h-8 w-8" /></div>
  if (!user) return <Navigate to="/login?next=/account" replace />
  const tier = (user.points || 0) >= 1000 ? 'Gold' : (user.points || 0) >= 400 ? 'Silver' : 'Bronze'
  const links = [['/account', 'Profile', User, true], ['/account/orders', 'Orders & tracking', Package], ['/account/addresses', 'Saved addresses', MapPin], ['/account/rewards', 'Loyalty rewards', Award], ['/wishlist', 'Wishlist', Heart], ['/account/security', 'Password', Lock]]
  return (
    <PageTitle title="My account">
      <div className="container-x py-8">
        <div className="mb-8 flex items-center gap-4 rounded-3xl bg-gradient-to-r from-ink-900 to-ink-700 p-6 text-white">
          <span className="grid h-16 w-16 place-items-center rounded-full bg-gradient-to-br from-brand-400 to-brand-700 text-2xl font-bold">{user.name[0]}</span>
          <div className="flex-1"><p className="text-sm text-white/60">Hello,</p><p className="font-display text-2xl font-bold">{user.name}</p></div>
          <div className="text-right"><p className="flex items-center justify-end gap-1 text-xs font-bold uppercase tracking-wider text-gold-400"><Crown size={14} />{tier} member</p><p className="text-2xl font-bold">{user.points || 0}<span className="text-sm font-normal text-white/60"> pts</span></p></div>
        </div>
        <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
          <nav className="no-scrollbar flex gap-2 overflow-x-auto lg:flex-col">
            {links.map(([to, l, I, end]) => <NavLink key={to} to={to} end={end} className={({ isActive }) => cx('flex shrink-0 items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition', isActive ? 'bg-ink-900 text-white dark:bg-white dark:text-ink-900' : 'hover:bg-ink-50 dark:hover:bg-ink-800')}><I size={17} />{l}</NavLink>)}
            <button onClick={logout} className="flex shrink-0 items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10"><LogOut size={17} />Sign out</button>
          </nav>
          <div className="min-w-0 animate-fade-in"><Outlet /></div>
        </div>
      </div>
    </PageTitle>
  )
}

export function Profile() {
  const { user, updateProfile, toast } = useStore()
  const [v, setV] = useState({ name: user.name, phone: user.phone || '' })
  const [err, setErr] = useState({})
  const [busy, setBusy] = useState(false)
  const save = async (e) => {
    e.preventDefault()
    const er = {}; if (v.name.trim().length < 2) er.name = 'Enter your name'; if (v.phone && !PHONE_RE.test(v.phone)) er.phone = 'Enter a valid 10-digit mobile number'
    setErr(er); if (Object.keys(er).length) return
    setBusy(true); try { await updateProfile({ name: v.name.trim(), phone: v.phone }); toast('Profile updated') } catch (x) { toast(x.message, 'error') } setBusy(false)
  }
  return (
    <div className="card p-6">
      <h2 className="font-display text-2xl font-bold">Profile details</h2>
      <form onSubmit={save} className="mt-6 grid max-w-xl gap-4 sm:grid-cols-2" noValidate>
        <Field label="Full name" error={err.name}><input className={cx('input', err.name && 'input-error')} value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} /></Field>
        <Field label="Mobile number" error={err.phone}><input className={cx('input', err.phone && 'input-error')} value={v.phone} inputMode="numeric" maxLength={10} onChange={(e) => setV({ ...v, phone: e.target.value.replace(/\D/g, '') })} /></Field>
        <div className="sm:col-span-2"><Field label="Email" hint="Email can't be changed"><input className="input opacity-60" value={user.email} disabled /></Field></div>
        <p className="text-xs text-ink-400 sm:col-span-2">Member since {fmtDate(user.createdAt || Date.now())}</p>
        <div><button disabled={busy} className="btn-primary">{busy && <Spinner />}Save changes</button></div>
      </form>
    </div>
  )
}

export function Addresses() {
  const { user, updateProfile, toast } = useStore()
  const [editing, setEditing] = useState(null)
  const list = user.addresses || []
  const save = async (a) => {
    let next = list.some((x) => x.id === a.id) ? list.map((x) => (x.id === a.id ? a : x)) : [...list, a]
    if (a.isDefault) next = next.map((x) => ({ ...x, isDefault: x.id === a.id }))
    await updateProfile({ addresses: next }); setEditing(null); toast('Address saved')
  }
  const remove = async (id) => { await updateProfile({ addresses: list.filter((x) => x.id !== id) }); toast('Address removed', 'info') }
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between"><h2 className="font-display text-2xl font-bold">Saved addresses</h2>{!editing && <button onClick={() => setEditing('new')} className="btn-primary"><Plus size={16} />Add address</button>}</div>
      {editing && <div className="card p-6 animate-fade-up"><AddressForm initial={editing === 'new' ? undefined : editing} onSave={save} onCancel={() => setEditing(null)} /></div>}
      {!list.length && !editing && <p className="card p-8 text-center text-sm text-ink-400">No saved addresses yet.</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        {list.map((a) => (
          <div key={a.id} className="card p-5">
            <p className="flex items-center gap-2 font-semibold">{a.name}<span className="badge bg-ink-100 text-ink-600 dark:bg-ink-800 dark:text-ink-200">{a.label}</span>{a.isDefault && <span className="badge bg-emerald-100 text-emerald-700">Default</span>}</p>
            <p className="mt-2 text-sm text-ink-500 dark:text-ink-300">{a.line1}{a.line2 && `, ${a.line2}`}<br />{a.city}, {a.state} {a.pincode}<br />📞 {a.phone}</p>
            <div className="mt-4 flex gap-2"><button onClick={() => setEditing(a)} className="btn-ghost px-3 py-1.5 text-xs"><Pencil size={14} />Edit</button><button onClick={() => remove(a.id)} className="btn-ghost px-3 py-1.5 text-xs text-red-600"><Trash2 size={14} />Delete</button></div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function Rewards() {
  const { user, personalCoupons } = useStore()
  const pts = user.points || 0
  const tiers = [['Bronze', 0, '5 pts per ₹100'], ['Silver', 400, '+ free express delivery'], ['Gold', 1000, '+ early sale access & birthday gift']]
  const nextTier = tiers.find(([, min]) => min > pts)
  return (
    <div className="space-y-6">
      <div className="card overflow-hidden">
        <div className="bg-gradient-to-r from-gold-500 to-brand-500 p-6 text-white">
          <p className="text-sm font-semibold uppercase tracking-widest">Velora Rewards</p>
          <p className="mt-2 font-display text-5xl font-bold">{pts} <span className="text-xl">points</span></p>
          <p className="mt-1 text-sm text-white/90">Worth ₹{pts} on your next order (1 point = ₹1)</p>
          {nextTier && <><div className="mt-5 h-2 overflow-hidden rounded-full bg-white/30"><div className="h-full rounded-full bg-white" style={{ width: `${(pts / nextTier[1]) * 100}%` }} /></div><p className="mt-2 text-xs">{nextTier[1] - pts} points to {nextTier[0]}</p></>}
        </div>
        <div className="grid gap-4 p-6 sm:grid-cols-3">
          {tiers.map(([t, min, perk]) => <div key={t} className={cx('rounded-2xl border p-4', pts >= min ? 'border-gold-500 bg-gold-400/10' : 'border-ink-100 dark:border-ink-800')}><p className="flex items-center gap-2 font-bold"><Crown size={16} className="text-gold-500" />{t}</p><p className="text-xs text-ink-400">{min}+ points</p><p className="mt-2 text-sm">{perk}</p></div>)}
        </div>
      </div>
      <div className="card p-6">
        <h3 className="font-bold">How to earn</h3>
        <ul className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
          {[['🛍️', 'Shop', '5 points for every ₹100 spent'], ['🎁', 'Spin & Win', 'Win up to 50 bonus points daily'], ['✍️', 'Review', 'Share reviews to help others'], ['🎂', 'Sign up', '100 welcome points']].map(([e, t, d]) => <li key={t} className="flex gap-3 rounded-xl bg-ink-50 p-3 dark:bg-ink-800"><span className="text-xl">{e}</span><span><b>{t}</b><br /><span className="text-ink-500 dark:text-ink-300">{d}</span></span></li>)}
        </ul>
      </div>
      {personalCoupons.length > 0 && (
        <div className="card p-6"><h3 className="flex items-center gap-2 font-bold"><Gift size={18} />My won coupons</h3>
          <ul className="mt-3 space-y-2">{personalCoupons.map((c) => <li key={c.code} className="flex justify-between rounded-xl border border-dashed border-brand-300 p-3 text-sm"><span className="font-mono font-bold text-brand-600">{c.code}</span><span className="text-ink-500">{c.description}{c.expiresAt && ` · expires ${fmtDate(c.expiresAt)}`}</span></li>)}</ul>
        </div>
      )}
      <Link to="/shop" className="btn-primary">Shop & earn points</Link>
    </div>
  )
}

export function Security() {
  const { user, toast } = useStore()
  const [v, setV] = useState({ current: '', next: '', confirm: '' })
  const [err, setErr] = useState({})
  const [busy, setBusy] = useState(false)
  const save = async (e) => {
    e.preventDefault()
    const er = {}
    if (!v.current) er.current = 'Enter your current password'
    if (v.next.length < 8 || !/\d/.test(v.next)) er.next = 'At least 8 characters including a number'
    if (v.next !== v.confirm) er.confirm = 'Passwords do not match'
    setErr(er); if (Object.keys(er).length) return
    setBusy(true); try { await db.auth.changePassword(user.id, v.current, v.next); toast('Password updated'); setV({ current: '', next: '', confirm: '' }) } catch (x) { setErr({ current: x.message }) } setBusy(false)
  }
  return (
    <div className="card p-6">
      <h2 className="font-display text-2xl font-bold">Change password</h2>
      <form onSubmit={save} className="mt-6 max-w-md space-y-4" noValidate>
        {[['current', 'Current password'], ['next', 'New password'], ['confirm', 'Confirm new password']].map(([k, l]) => <Field key={k} label={l} error={err[k]}><input type="password" className={cx('input', err[k] && 'input-error')} value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} /></Field>)}
        <button disabled={busy} className="btn-primary">{busy && <Spinner />}Update password</button>
      </form>
    </div>
  )
}
