import { Check, Package, Truck, Home, ClipboardCheck, Box, CircleX } from 'lucide-react'
import { ORDER_STEPS, cx } from '../lib/utils'

const ICONS = [ClipboardCheck, Check, Box, Truck, Package, Home]

export default function OrderTimeline({ order, vertical }) {
  if (order.status === 'Cancelled') return <p className="flex items-center gap-2 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-600 dark:bg-red-500/10"><CircleX size={18} />This order was cancelled.</p>
  const cur = ORDER_STEPS.indexOf(order.status)
  const at = (s) => order.timeline?.find((t) => t.status === s)?.at
  if (vertical) return (
    <ol className="relative space-y-6 pl-2">
      {ORDER_STEPS.map((s, i) => {
        const I = ICONS[i]; const done = i <= cur
        return (
          <li key={s} className="relative flex gap-4">
            {i < ORDER_STEPS.length - 1 && <span className={cx('absolute left-[19px] top-10 h-[calc(100%-8px)] w-0.5', i < cur ? 'bg-emerald-500' : 'bg-ink-100 dark:bg-ink-800')} />}
            <span className={cx('relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full transition', done ? 'bg-emerald-500 text-white' : 'bg-ink-100 text-ink-400 dark:bg-ink-800', i === cur && 'ring-4 ring-emerald-500/25')}>
              <I size={18} />{i === cur && i < 5 && <span className="absolute inset-0 animate-ping rounded-full bg-emerald-500/30" />}
            </span>
            <div className="pt-1.5">
              <p className={cx('font-semibold', !done && 'text-ink-400')}>{s}</p>
              {at(s) && <p className="text-xs text-ink-400">{new Date(at(s)).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</p>}
            </div>
          </li>
        )
      })}
    </ol>
  )
  return (
    <div className="flex items-center">
      {ORDER_STEPS.map((s, i) => (
        <div key={s} className="flex flex-1 items-center last:flex-none">
          <span title={s} className={cx('grid h-6 w-6 shrink-0 place-items-center rounded-full text-[10px]', i <= cur ? 'bg-emerald-500 text-white' : 'bg-ink-100 text-ink-400 dark:bg-ink-800')}>{i <= cur ? <Check size={12} /> : i + 1}</span>
          {i < ORDER_STEPS.length - 1 && <span className={cx('h-0.5 flex-1', i < cur ? 'bg-emerald-500' : 'bg-ink-100 dark:bg-ink-800')} />}
        </div>
      ))}
    </div>
  )
}
