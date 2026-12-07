import { useState } from 'react'
import { NavLink, Navigate, Outlet, Link } from 'react-router-dom'
import { LayoutDashboard, Package, Layers, Boxes, ShoppingCart, Ticket, Users, TrendingUp, Store, Menu, X, Sun, Moon } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { Logo, Spinner, PageTitle } from '../components/ui'
import { BACKEND } from '../lib/supabase'
import { cx } from '../lib/utils'

const NAV = [['/admin', 'Dashboard', LayoutDashboard, true], ['/admin/products', 'Products', Package], ['/admin/categories', 'Categories', Layers], ['/admin/inventory', 'Inventory', Boxes], ['/admin/orders', 'Orders', ShoppingCart], ['/admin/coupons', 'Coupons', Ticket], ['/admin/customers', 'Customers', Users], ['/admin/reports', 'Reports', TrendingUp]]

export default function AdminLayout() {
  const { user, authReady, theme, toggleTheme } = useStore()
  const [open, setOpen] = useState(false)
  if (!authReady) return <div className="grid min-h-screen place-items-center"><Spinner className="h-8 w-8" /></div>
  if (!user) return <Navigate to="/login?next=/admin" replace />
  if (user.role !== 'admin') return (
    <div className="grid min-h-screen place-items-center p-6 text-center">
      <div><p className="font-display text-3xl font-bold">Admins only</p><p className="mt-2 text-ink-500">Your account doesn't have access to the dashboard.{BACKEND === 'local' && ' Sign in with the admin demo account to explore it.'}</p><Link to="/" className="btn-primary mt-6">Back to store</Link></div>
    </div>
  )
  const side = (
    <nav className="space-y-1 p-3">
      {NAV.map(([to, l, I, end]) => <NavLink key={to} to={to} end={end} onClick={() => setOpen(false)} className={({ isActive }) => cx('flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition', isActive ? 'bg-brand-500 text-white shadow-soft' : 'text-ink-300 hover:bg-white/5 hover:text-white')}><I size={18} />{l}</NavLink>)}
      <Link to="/" className="mt-6 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-300 hover:bg-white/5 hover:text-white"><Store size={18} />View store</Link>
    </nav>
  )
  return (
    <PageTitle title="Admin">
      <div className="min-h-screen bg-ink-50 dark:bg-ink-950">
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col bg-ink-950 lg:flex dark:border-r dark:border-ink-800">
          <div className="p-5"><Logo light /><p className="mt-1 text-xs font-semibold uppercase tracking-widest text-ink-400">Admin console</p></div>
          {side}
        </aside>
        {open && <div className="fixed inset-0 z-50 lg:hidden"><div className="absolute inset-0 bg-ink-950/60" onClick={() => setOpen(false)} /><aside className="relative h-full w-64 animate-fade-in bg-ink-950"><div className="flex items-center justify-between p-5"><Logo light /><button onClick={() => setOpen(false)} className="text-white" aria-label="Close"><X /></button></div>{side}</aside></div>}
        <div className="lg:pl-64">
          <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-ink-100 bg-white/90 px-4 backdrop-blur dark:border-ink-800 dark:bg-ink-900/90 sm:px-8">
            <button className="icon-btn lg:hidden" onClick={() => setOpen(true)} aria-label="Menu"><Menu /></button>
            <p className="font-semibold">Velora Admin</p>
            <span className={cx('badge', BACKEND === 'local' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700')}>{BACKEND === 'local' ? 'Demo data' : 'Supabase live'}</span>
            <div className="ml-auto flex items-center gap-2">
              <button className="icon-btn" onClick={toggleTheme} aria-label="Toggle theme">{theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</button>
              <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-500 font-bold text-white">{user.name[0]}</span>
            </div>
          </header>
          <main className="p-4 sm:p-8"><Outlet /></main>
        </div>
      </div>
    </PageTitle>
  )
}

export function AdminCard({ title, action, children, className = '' }) {
  return (
    <section className={cx('rounded-2xl border border-ink-100 bg-white p-5 shadow-soft dark:border-ink-800 dark:bg-ink-900', className)}>
      {(title || action) && <div className="mb-4 flex items-center justify-between gap-3"><h2 className="font-semibold">{title}</h2>{action}</div>}
      {children}
    </section>
  )
}

export function AdminTitle({ title, subtitle, action }) {
  return <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><h1 className="font-display text-3xl font-bold">{title}</h1>{subtitle && <p className="mt-1 text-sm text-ink-500">{subtitle}</p>}</div>{action}</div>
}

export const STATUS_STYLE = {
  Placed: 'bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300', Confirmed: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300',
  Packed: 'bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300', Shipped: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
  'Out for delivery': 'bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300', Delivered: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
  Cancelled: 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300',
}
