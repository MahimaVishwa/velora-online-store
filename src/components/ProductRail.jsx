import { useRef } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import ProductCard from './ProductCard'
import { CardSkeleton } from './ui'

export function ProductRail({ products, loading }) {
  const ref = useRef(null)
  const scroll = (d) => ref.current?.scrollBy({ left: d * ref.current.clientWidth * 0.8, behavior: 'smooth' })
  return (
    <div className="group/rail relative">
      <div ref={ref} className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:gap-6">
        {(loading ? Array.from({ length: 5 }) : products).map((p, i) => (
          <div key={p?.id || i} className="w-[46%] shrink-0 snap-start sm:w-[31%] lg:w-[23%] xl:w-[19%]">
            {loading ? <CardSkeleton /> : <ProductCard product={p} />}
          </div>
        ))}
      </div>
      {!loading && products.length > 4 && <>
        <button onClick={() => scroll(-1)} aria-label="Scroll left" className="absolute -left-4 top-1/3 hidden h-11 w-11 place-items-center rounded-full bg-white shadow-lift transition hover:scale-110 group-hover/rail:grid dark:bg-ink-800"><ChevronLeft /></button>
        <button onClick={() => scroll(1)} aria-label="Scroll right" className="absolute -right-4 top-1/3 hidden h-11 w-11 place-items-center rounded-full bg-white shadow-lift transition hover:scale-110 group-hover/rail:grid dark:bg-ink-800"><ChevronRight /></button>
      </>}
    </div>
  )
}

export function ProductGrid({ products, loading, cols = 'grid-cols-2 md:grid-cols-3 xl:grid-cols-4' }) {
  return (
    <div className={`grid ${cols} gap-x-4 gap-y-8 sm:gap-x-6`}>
      {loading ? Array.from({ length: 8 }).map((_, i) => <CardSkeleton key={i} />) : products.map((p, i) => (
        <div key={p.id} className="animate-fade-up" style={{ animationDelay: `${Math.min(i, 12) * 40}ms` }}><ProductCard product={p} /></div>
      ))}
    </div>
  )
}
