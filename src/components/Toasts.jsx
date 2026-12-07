import { CircleCheck, Info, CircleAlert } from 'lucide-react'
import { useStore } from '../context/StoreContext'

export default function Toasts() {
  const { toasts } = useStore()
  const icon = { success: <CircleCheck size={18} className="text-emerald-400" />, info: <Info size={18} className="text-sky-400" />, error: <CircleAlert size={18} className="text-red-400" /> }
  return (
    <div className="pointer-events-none fixed bottom-4 left-1/2 z-[90] flex w-full max-w-sm -translate-x-1/2 flex-col gap-2 px-4" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className="pointer-events-auto flex animate-fade-up items-center gap-3 rounded-2xl bg-ink-900 px-4 py-3 text-sm text-white shadow-lift dark:bg-white dark:text-ink-900">
          {icon[t.type] || icon.info}<span className="line-clamp-2">{t.message}</span>
        </div>
      ))}
    </div>
  )
}
