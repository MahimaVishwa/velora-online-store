import { Minus, Plus } from 'lucide-react'
import { cx } from '../lib/utils'

export function ColorPicker({ colors, value, onChange }) {
  if (!colors?.length) return null
  return (
    <div>
      <p className="label">Colour: <span className="normal-case text-ink-900 dark:text-white">{value}</span></p>
      <div className="flex flex-wrap gap-2">
        {colors.map((c) => (
          <button key={c.name} onClick={() => onChange(c.name)} title={c.name} aria-label={c.name} aria-pressed={value === c.name}
            className={cx('h-9 w-9 rounded-full ring-offset-2 transition hover:scale-110 dark:ring-offset-ink-900', value === c.name ? 'ring-2 ring-ink-900 dark:ring-white' : 'ring-1 ring-ink-200 dark:ring-ink-600')}
            style={{ background: c.hex }} />
        ))}
      </div>
    </div>
  )
}

export function SizePicker({ sizes, value, onChange, error }) {
  if (!sizes?.length) return null
  return (
    <div>
      <div className="flex items-center justify-between">
        <p className="label">Select size</p>
        <button type="button" onClick={() => alertSize()} className="mb-1.5 text-xs font-semibold text-brand-600 hover:underline">Size guide</button>
      </div>
      <div className="flex flex-wrap gap-2">
        {sizes.map((s) => (
          <button key={s} onClick={() => onChange(s)} aria-pressed={value === s}
            className={cx('min-w-[52px] rounded-xl border px-3 py-2 text-sm font-semibold transition', value === s ? 'border-ink-900 bg-ink-900 text-white dark:border-white dark:bg-white dark:text-ink-900' : 'border-ink-200 hover:border-ink-900 dark:border-ink-700 dark:hover:border-white', error && !value && 'border-red-400')}>
            {s}
          </button>
        ))}
      </div>
      {error && !value && <p className="mt-1.5 text-xs font-medium text-red-500">Please select a size</p>}
    </div>
  )
}
function alertSize() {
  document.getElementById('size-guide')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

export function Qty({ value, onChange, small }) {
  return (
    <div className={cx('inline-flex items-center rounded-full border border-ink-200 dark:border-ink-700', small ? 'h-8' : 'h-11')}>
      <button onClick={() => onChange(value - 1)} disabled={value <= 1} className={cx('grid h-full place-items-center rounded-l-full transition hover:bg-ink-50 disabled:opacity-30 dark:hover:bg-ink-800', small ? 'w-8' : 'w-11')} aria-label="Decrease quantity"><Minus size={small ? 13 : 16} /></button>
      <span className={cx('text-center font-semibold tabular-nums', small ? 'w-6 text-sm' : 'w-8')}>{value}</span>
      <button onClick={() => onChange(value + 1)} disabled={value >= 10} className={cx('grid h-full place-items-center rounded-r-full transition hover:bg-ink-50 disabled:opacity-30 dark:hover:bg-ink-800', small ? 'w-8' : 'w-11')} aria-label="Increase quantity"><Plus size={small ? 13 : 16} /></button>
    </div>
  )
}
