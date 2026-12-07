import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { Breadcrumbs, PageTitle, Skeleton } from '../components/ui'
import { inr } from '../lib/utils'

export default function Categories() {
  const { categories, products, loading } = useStore()
  return (
    <PageTitle title="Categories">
      <div className="container-x py-8">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Categories' }]} />
        <h1 className="font-display text-4xl font-bold">Shop by category</h1>
        <p className="mt-2 text-ink-500">Discover curated collections across fashion, tech, beauty and home.</p>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {loading && Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-80 rounded-3xl" />)}
          {categories.map((c, i) => {
            const items = products.filter((p) => p.category === c.id)
            const from = items.length ? Math.min(...items.map((p) => p.price)) : 0
            return (
              <Link key={c.id} to={`/shop?category=${c.id}`} className="group relative h-80 overflow-hidden rounded-3xl animate-fade-up" style={{ animationDelay: `${i * 60}ms` }}>
                <img src={c.image} alt={c.name} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink-950/85 via-ink-950/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                  <p className="text-xs font-semibold uppercase tracking-widest text-white/70">{c.tagline}</p>
                  <p className="mt-1 font-display text-3xl font-bold">{c.name}</p>
                  <div className="mt-3 flex items-center justify-between text-sm">
                    <span>{items.length} products{from ? ` · from ${inr(from)}` : ''}</span>
                    <span className="grid h-10 w-10 place-items-center rounded-full bg-white text-ink-900 transition group-hover:bg-brand-500 group-hover:text-white"><ArrowRight size={16} /></span>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </PageTitle>
  )
}
