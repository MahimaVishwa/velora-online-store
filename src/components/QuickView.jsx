import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Heart, ShoppingBag, Zap } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { Modal, Rating, Price } from './ui'
import { ColorPicker, SizePicker, Qty } from './ProductOptions'
import { cx } from '../lib/utils'

export default function QuickView() {
  const { quickView, setQuickView, addToCart, wishlist, toggleWishlist } = useStore()
  const p = quickView?.product
  const nav = useNavigate()
  const [img, setImg] = useState(0)
  const [size, setSize] = useState('')
  const [color, setColor] = useState('')
  const [qty, setQty] = useState(1)
  const [err, setErr] = useState(false)

  useEffect(() => { if (p) { setImg(0); setSize(''); setColor(p.colors[0]?.name || ''); setQty(1); setErr(false) } }, [p])
  if (!p) return null
  const close = () => setQuickView(null)
  const add = (buy) => {
    if (p.sizes.length && !size) return setErr(true)
    addToCart(p, { size, color, qty }, buy)
    close()
    if (buy) nav('/checkout')
  }
  return (
    <Modal open={!!p} onClose={close} className="max-w-4xl" label={`Quick view: ${p.name}`}>
      <div className="grid md:grid-cols-2">
        <div className="bg-ink-50 p-4 dark:bg-ink-800">
          <img src={p.images[img]} alt={p.name} className="aspect-square w-full rounded-2xl object-cover" />
          {p.images.length > 1 && (
            <div className="mt-3 flex gap-2">
              {p.thumbs.map((t, i) => (
                <button key={t} onClick={() => setImg(i)} className={cx('h-16 w-16 overflow-hidden rounded-xl ring-2 transition', img === i ? 'ring-ink-900 dark:ring-white' : 'ring-transparent opacity-70 hover:opacity-100')}>
                  <img src={t} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="flex flex-col gap-4 p-6 sm:p-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand-500">{p.brand}</p>
            <h2 className="mt-1 font-display text-2xl font-bold">{p.name}</h2>
            <Rating value={p.rating} count={p.reviewCount} className="mt-2" />
          </div>
          <Price price={p.price} mrp={p.mrp} size="lg" />
          <p className="text-sm leading-relaxed text-ink-500 dark:text-ink-300">{p.description}</p>
          <ColorPicker colors={p.colors} value={color} onChange={setColor} />
          <SizePicker sizes={p.sizes} value={size} onChange={setSize} error={err} />
          <div className="flex items-center gap-3">
            <Qty value={qty} onChange={setQty} />
            <button onClick={() => toggleWishlist(p)} className={cx('icon-btn h-11 w-11 border border-ink-200 dark:border-ink-700', wishlist.includes(p.id) && 'text-brand-500')} aria-label="Wishlist">
              <Heart size={18} fill={wishlist.includes(p.id) ? 'currentColor' : 'none'} />
            </button>
          </div>
          <div className="mt-auto grid grid-cols-2 gap-3">
            <button onClick={() => add(false)} disabled={!p.stock} className="btn-outline py-3"><ShoppingBag size={16} />Add to bag</button>
            <button onClick={() => add(true)} disabled={!p.stock} className="btn-accent py-3"><Zap size={16} />Buy now</button>
          </div>
          <Link to={`/product/${p.id}`} onClick={close} className="text-center text-sm font-semibold text-ink-500 underline-offset-4 hover:text-ink-900 hover:underline dark:hover:text-white">View full details</Link>
        </div>
      </div>
    </Modal>
  )
}
