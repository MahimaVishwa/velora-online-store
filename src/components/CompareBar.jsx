import { Link } from 'react-router-dom'
import { X } from 'lucide-react'
import { useStore } from '../context/StoreContext'

export default function CompareBar() {
  const { compare, byId, setCompare } = useStore()
  const items = compare.map((id) => byId[id]).filter(Boolean)
  if (items.length < 1) return null
  return (
    <div className="fixed bottom-24 left-1/2 z-30 flex -translate-x-1/2 animate-fade-up items-center gap-3 rounded-full bg-ink-900 py-2 pl-2 pr-2 text-white shadow-lift dark:bg-white dark:text-ink-900 max-sm:hidden">
      <div className="flex -space-x-2">{items.map((p) => <img key={p.id} src={p.thumbs[0]} alt="" className="h-9 w-9 rounded-full border-2 border-ink-900 object-cover dark:border-white" />)}</div>
      <span className="text-sm font-medium">{items.length} to compare</span>
      <Link to="/compare" className="rounded-full bg-brand-500 px-4 py-1.5 text-sm font-semibold text-white">Compare</Link>
      <button onClick={() => setCompare([])} className="grid h-8 w-8 place-items-center rounded-full hover:bg-white/10" aria-label="Clear compare"><X size={15} /></button>
    </div>
  )
}
