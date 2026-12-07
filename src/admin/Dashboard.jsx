import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { IndianRupee, ShoppingCart, Users, TrendingUp, TriangleAlert, Download } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { db } from '../lib/db'
import { AdminCard, AdminTitle, STATUS_STYLE } from './AdminLayout'
import { Skeleton } from '../components/ui'
import { inr, fmtDate, cx, ORDER_STEPS } from '../lib/utils'

const SERIES = { light: '#257de0', dark: '#338ced' }
const compact = (n) => (n >= 100000 ? `₹${(n / 100000).toFixed(1)}L` : n >= 1000 ? `₹${(n / 1000).toFixed(0)}k` : `₹${n}`)

export function useAdminData() {
  const [data, setData] = useState(null)
  const load = () => Promise.all([db.listOrders(), db.listCustomers()]).then(([orders, customers]) => setData({ orders, customers }))
  useEffect(() => { load() }, [])
  return [data, load]
}

function ChartTip({ active, payload, label, fmt = inr }) {
  if (!active || !payload?.length) return null
  return <div className="rounded-xl border border-ink-100 bg-white px-3 py-2 text-xs shadow-lift dark:border-ink-700 dark:bg-ink-800"><p className="text-ink-400">{label}</p>{payload.map((p) => <p key={p.dataKey} className="font-semibold text-ink-900 dark:text-white">{p.name}: {fmt(p.value)}</p>)}</div>
}

export function useStats(data, days = 30) {
  return useMemo(() => {
    if (!data) return null
    const valid = data.orders.filter((o) => o.status !== 'Cancelled')
    const since = Date.now() - days * 86400000
    const inRange = valid.filter((o) => new Date(o.createdAt).getTime() >= since)
    const prevRange = valid.filter((o) => { const t = new Date(o.createdAt).getTime(); return t < since && t >= since - days * 86400000 })
    const sum = (l) => l.reduce((a, o) => a + o.totals.total, 0)
    const series = Array.from({ length: days }, (_, i) => {
      const d = new Date(Date.now() - (days - 1 - i) * 86400000); const key = d.toISOString().slice(0, 10)
      const day = valid.filter((o) => o.createdAt.slice(0, 10) === key)
      return { date: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }), revenue: sum(day), orders: day.length }
    })
    const byCat = {}; const byProduct = {}; const byPay = { online: 0, cod: 0 }
    inRange.forEach((o) => { byPay[o.payment.method === 'cod' ? 'cod' : 'online'] += o.totals.total; o.items.forEach((i) => { byCat[i.category] = (byCat[i.category] || 0) + i.price * i.qty; byProduct[i.id] = byProduct[i.id] || { name: i.name, image: i.image, qty: 0, revenue: 0 }; byProduct[i.id].qty += i.qty; byProduct[i.id].revenue += i.price * i.qty }) })
    const statusCounts = ORDER_STEPS.concat('Cancelled').map((s) => ({ status: s, count: data.orders.filter((o) => o.status === s).length }))
    return {
      revenue: sum(inRange), prevRevenue: sum(prevRange), orders: inRange.length, prevOrders: prevRange.length,
      customers: data.customers.filter((c) => c.role !== 'admin').length, aov: inRange.length ? sum(inRange) / inRange.length : 0,
      series, byCat: Object.entries(byCat).map(([k, v]) => ({ category: k[0].toUpperCase() + k.slice(1), revenue: v })).sort((a, b) => b.revenue - a.revenue),
      top: Object.values(byProduct).sort((a, b) => b.revenue - a.revenue).slice(0, 5), byPay, statusCounts,
    }
  }, [data, days])
}

const delta = (a, b) => (b ? Math.round(((a - b) / b) * 100) : null)

export function Kpi({ icon: I, label, value, change }) {
  return (
    <div className="rounded-2xl border border-ink-100 bg-white p-5 shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift dark:border-ink-800 dark:bg-ink-900">
      <div className="flex items-center justify-between"><p className="text-sm text-ink-500 dark:text-ink-300">{label}</p><span className="grid h-9 w-9 place-items-center rounded-xl bg-ink-50 text-ink-700 dark:bg-ink-800 dark:text-ink-200"><I size={18} /></span></div>
      <p className="mt-3 text-3xl font-bold tabular-nums">{value}</p>
      {change != null && <p className={cx('mt-1 text-xs font-semibold', change >= 0 ? 'text-emerald-600' : 'text-red-600')}>{change >= 0 ? '▲' : '▼'} {Math.abs(change)}% <span className="font-normal text-ink-400">vs previous period</span></p>}
    </div>
  )
}

export function RevenueChart({ series, theme }) {
  const color = theme === 'dark' ? SERIES.dark : SERIES.light
  const axis = theme === 'dark' ? '#9c9c9c' : '#777c8f'
  return (
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart data={series} margin={{ left: 0, right: 8, top: 8 }}>
        <defs><linearGradient id="rev" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={color} stopOpacity={0.25} /><stop offset="1" stopColor={color} stopOpacity={0} /></linearGradient></defs>
        <CartesianGrid vertical={false} stroke={theme === 'dark' ? '#2a2c36' : '#eceef2'} />
        <XAxis dataKey="date" tick={{ fontSize: 11, fill: axis }} tickLine={false} axisLine={false} minTickGap={24} />
        <YAxis tickFormatter={compact} tick={{ fontSize: 11, fill: axis }} tickLine={false} axisLine={false} width={52} />
        <Tooltip content={<ChartTip />} cursor={{ stroke: axis, strokeDasharray: '3 3' }} />
        <Area type="monotone" dataKey="revenue" name="Revenue" stroke={color} strokeWidth={2} fill="url(#rev)" activeDot={{ r: 5, strokeWidth: 2, stroke: theme === 'dark' ? '#191919' : '#fff' }} />
      </AreaChart>
    </ResponsiveContainer>
  )
}

export function CategoryChart({ data, theme }) {
  const color = theme === 'dark' ? SERIES.dark : SERIES.light
  const axis = theme === 'dark' ? '#9c9c9c' : '#777c8f'
  return (
    <ResponsiveContainer width="100%" height={Math.max(200, data.length * 36)}>
      <BarChart data={data} layout="vertical" margin={{ left: 8, right: 16 }} barCategoryGap={6}>
        <XAxis type="number" tickFormatter={compact} tick={{ fontSize: 11, fill: axis }} tickLine={false} axisLine={false} />
        <YAxis type="category" dataKey="category" tick={{ fontSize: 12, fill: axis }} tickLine={false} axisLine={false} width={90} />
        <Tooltip content={<ChartTip />} cursor={{ fill: theme === 'dark' ? '#ffffff0d' : '#0000000a' }} />
        <Bar dataKey="revenue" name="Revenue" fill={color} radius={[0, 4, 4, 0]} maxBarSize={22} />
      </BarChart>
    </ResponsiveContainer>
  )
}

export default function Dashboard() {
  const { theme, products } = useStore()
  const [data] = useAdminData()
  const s = useStats(data, 30)
  if (!s) return <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-32" />)}</div>
  const low = products.filter((p) => p.stock <= 8).sort((a, b) => a.stock - b.stock)
  return (
    <div className="space-y-6">
      <AdminTitle title="Dashboard" subtitle="Last 30 days at a glance" action={<Link to="/admin/reports" className="btn-outline"><Download size={16} />Reports</Link>} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi icon={IndianRupee} label="Total sales" value={inr(s.revenue)} change={delta(s.revenue, s.prevRevenue)} />
        <Kpi icon={ShoppingCart} label="Total orders" value={s.orders.toLocaleString('en-IN')} change={delta(s.orders, s.prevOrders)} />
        <Kpi icon={Users} label="Total customers" value={s.customers.toLocaleString('en-IN')} />
        <Kpi icon={TrendingUp} label="Avg. order value" value={inr(s.aov)} />
      </div>
      <div className="grid gap-6 xl:grid-cols-3">
        <AdminCard title="Revenue, last 30 days" className="xl:col-span-2"><RevenueChart series={s.series} theme={theme} /></AdminCard>
        <AdminCard title="Sales by category"><CategoryChart data={s.byCat} theme={theme} /></AdminCard>
      </div>
      <div className="grid gap-6 xl:grid-cols-3">
        <AdminCard title="Recent orders" className="xl:col-span-2" action={<Link to="/admin/orders" className="text-sm font-semibold text-brand-600">View all</Link>}>
          <div className="overflow-x-auto"><table className="w-full min-w-[520px] text-sm">
            <thead><tr className="text-left text-xs uppercase tracking-wider text-ink-400"><th className="pb-2">Order</th><th className="pb-2">Customer</th><th className="pb-2">Date</th><th className="pb-2">Status</th><th className="pb-2 text-right">Total</th></tr></thead>
            <tbody>{data.orders.slice(0, 7).map((o) => <tr key={o.id} className="border-t border-ink-100 dark:border-ink-800"><td className="py-2.5 font-mono text-xs">{o.id}</td><td>{o.userName}</td><td className="text-ink-400">{fmtDate(o.createdAt, { day: 'numeric', month: 'short' })}</td><td><span className={cx('badge', STATUS_STYLE[o.status])}>{o.status}</span></td><td className="text-right font-semibold">{inr(o.totals.total)}</td></tr>)}</tbody>
          </table></div>
        </AdminCard>
        <div className="space-y-6">
          <AdminCard title="Top products">
            <ul className="space-y-3">{s.top.map((p, i) => <li key={p.name} className="flex items-center gap-3"><span className="w-4 text-xs font-bold text-ink-400">{i + 1}</span><img src={p.image} alt="" className="h-10 w-10 rounded-lg object-cover" /><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{p.name}</span><span className="text-xs text-ink-400">{p.qty} sold</span></span><span className="text-sm font-semibold">{inr(p.revenue)}</span></li>)}</ul>
          </AdminCard>
          <AdminCard title={<span className="flex items-center gap-2"><TriangleAlert size={16} className="text-amber-500" />Low stock</span>} action={<Link to="/admin/inventory" className="text-sm font-semibold text-brand-600">Manage</Link>}>
            {low.length ? <ul className="space-y-2">{low.slice(0, 5).map((p) => <li key={p.id} className="flex justify-between text-sm"><span className="truncate">{p.name}</span><span className={cx('font-bold', p.stock === 0 ? 'text-red-600' : 'text-amber-600')}>{p.stock} left</span></li>)}</ul> : <p className="text-sm text-ink-400">All products are well stocked.</p>}
          </AdminCard>
        </div>
      </div>
    </div>
  )
}
