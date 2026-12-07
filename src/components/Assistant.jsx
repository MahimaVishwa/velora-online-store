import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bot, Send, X, Sparkles } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { searchProducts } from '../lib/search'
import { inr, cx } from '../lib/utils'

const GIFTS = { her: ['bags', 'beauty', 'eyewear'], him: ['watches', 'electronics', 'footwear'], mom: ['bags', 'beauty', 'home'], dad: ['watches', 'fashion', 'electronics'], home: ['home'], friend: ['eyewear', 'beauty', 'electronics'] }
const parseNum = (s) => { const m = s.replace(/,/g, '').match(/(\d+(?:\.\d+)?)\s*(k)?/i); return m ? Math.round(parseFloat(m[1]) * (m[2] ? 1000 : 1)) : null }

function answer(text, { products, allCoupons, user }) {
  const q = text.toLowerCase()
  if (/^(hi|hello|hey|namaste)\b/.test(q)) return { text: `Hi${user ? ' ' + user.name.split(' ')[0] : ''}! 👋 Tell me what you're looking for, your budget, or who it's for. For example: “running shoes under 4000” or “gift for her”.` }
  if (/track|where.*order|order status/.test(q)) return { text: 'You can follow every order live from Orders & tracking. Each order shows a step-by-step timeline from Placed to Delivered.', link: ['/account/orders', 'Open my orders'] }
  if (/coupon|promo|code|discount|offer/.test(q) && !/under|below/.test(q)) return { text: 'Here are the codes you can use right now:\n' + allCoupons.slice(0, 6).map((c) => `• ${c.code}: ${c.description}`).join('\n') + '\nAlso try the Spin & Win wheel for a daily surprise!' }
  if (/return|refund|exchange/.test(q)) return { text: 'Returns are free within 30 days of delivery. Start one from your order page and we pick it up from your door. Refunds reach your original payment method in 5–7 days.' }
  if (/deliver|shipping|ship/.test(q)) return { text: 'Delivery is free above ₹999 (otherwise ₹79) and usually takes 2–6 days. Check the exact date with your pincode on any product page.' }
  if (/point|loyalty|reward/.test(q)) return { text: `You earn 5 points for every ₹100 spent and can redeem points at checkout (1 point = ₹1, up to 20% of the order).${user ? ` You currently have ${user.points || 0} points.` : ' Sign in to start earning.'}` }

  let list = products
  let why = []
  let max = null, min = null
  const between = q.match(/between\s*₹?\s*([\d,.]+k?)\s*(?:and|-|to)\s*₹?\s*([\d,.]+k?)/)
  if (between) { min = parseNum(between[1]); max = parseNum(between[2]) }
  else {
    const under = q.match(/(?:under|below|less than|within|upto|up to|<|budget(?: of)?|max)\s*(?:rs\.?|inr|₹)?\s*([\d,.]+\s*k?)/)
    if (under) max = parseNum(under[1])
    const over = q.match(/(?:over|above|more than|>)\s*(?:rs\.?|inr|₹)?\s*([\d,.]+\s*k?)/)
    if (over) min = parseNum(over[1])
  }
  const gift = Object.keys(GIFTS).find((k) => new RegExp(`\\b(for )?(${k}|${k === 'her' ? 'wife|girlfriend|sister|women' : k === 'him' ? 'husband|boyfriend|brother|men' : k})\\b`).test(q) && /gift|present|for/.test(q))
  const stop = /\b(i|me|my|need|want|looking|for|show|find|some|a|an|the|under|below|above|over|between|and|to|rs|inr|budget|of|with|best|good|cheap|cheapest|gift|present|please|something|buy|recommend|suggest|top|rated|trending|less|than|more|within|upto|up|max|her|him|mom|dad|friend|wife|husband|girlfriend|boyfriend|sister|brother)\b/g
  const terms = q.replace(/[₹\d,.]+k?/g, ' ').replace(stop, ' ').replace(/[^a-z\s-]/g, ' ').trim()

  if (gift) { list = list.filter((p) => GIFTS[gift].includes(p.category)); why.push(`gift ideas for ${gift}`) }
  if (terms) { const found = searchProducts(list, terms); if (found.length) { list = found; why.push(`“${terms}”`) } }
  if (max) { list = list.filter((p) => p.price <= max); why.push(`under ${inr(max)}`) }
  if (min) { list = list.filter((p) => p.price >= min); why.push(`above ${inr(min)}`) }
  if (/cheap|lowest|affordable/.test(q)) list = [...list].sort((a, b) => a.price - b.price)
  else if (/best|top|rated|quality/.test(q)) list = [...list].sort((a, b) => b.rating - a.rating)
  else if (/trend|popular|hot/.test(q)) list = [...list].sort((a, b) => b.sold - a.sold)
  else if (/deal|sale|offer/.test(q)) list = [...list].sort((a, b) => (b.mrp - b.price) / b.mrp - (a.mrp - a.price) / a.mrp)

  if (!why.length && list === products) return { text: "I can help you find products by type, budget, colour or occasion. Try “black watch under 12000”, “best rated headphones” or “gift for dad”." }
  if (!list.length) return { text: `I couldn't find anything for ${why.join(', ')}. Try a higher budget or a different style?` }
  return { text: `Here are my top picks for ${why.join(', ') || 'you'}:`, products: list.slice(0, 4), more: list.length > 4 ? `/shop?q=${encodeURIComponent(terms)}${max ? `&max=${max}` : ''}` : null }
}

export default function Assistant() {
  const store = useStore()
  const { assistantOpen: open, setAssistantOpen: setOpen } = store
  const [msgs, setMsgs] = useState([{ from: 'bot', text: "Hi! I'm Vela, your AI shopping assistant ✨ What are you shopping for today?" }])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const end = useRef(null)
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }) }, [msgs, typing, open])

  const send = (text) => {
    const t = (text ?? input).trim(); if (!t) return
    setMsgs((m) => [...m, { from: 'me', text: t }]); setInput(''); setTyping(true)
    setTimeout(() => { setMsgs((m) => [...m, { from: 'bot', ...answer(t, store) }]); setTyping(false) }, 650)
  }
  return (
    <>
      <button onClick={() => setOpen(!open)} className="fixed bottom-5 right-5 z-40 grid h-14 w-14 place-items-center rounded-full bg-ink-900 text-white shadow-lift transition hover:scale-110 dark:bg-white dark:text-ink-900" aria-label="AI shopping assistant">
        {open ? <X /> : <Bot />}
        {!open && <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-75" /><span className="relative inline-flex h-4 w-4 rounded-full bg-brand-500" /></span>}
      </button>
      {open && (
        <div className="fixed bottom-24 right-4 z-50 flex h-[min(560px,75vh)] w-[calc(100vw-2rem)] max-w-sm animate-scale-in flex-col overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-2xl dark:border-ink-800 dark:bg-ink-900">
          <div className="flex items-center gap-3 bg-gradient-to-r from-ink-900 to-ink-700 px-5 py-4 text-white">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-brand-400 to-brand-600"><Sparkles size={18} /></span>
            <div><p className="font-semibold">Vela · Shopping Assistant</p><p className="text-xs text-ink-200">Finds products by need, budget & occasion</p></div>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {msgs.map((m, i) => (
              <div key={i} className={cx('flex animate-fade-in', m.from === 'me' && 'justify-end')}>
                <div className={cx('max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-sm', m.from === 'me' ? 'rounded-br-md bg-ink-900 text-white dark:bg-white dark:text-ink-900' : 'rounded-bl-md bg-ink-50 dark:bg-ink-800')}>
                  {m.text}
                  {m.products && (
                    <div className="mt-3 space-y-2">
                      {m.products.map((p) => (
                        <Link key={p.id} to={`/product/${p.id}`} onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-xl bg-white p-2 transition hover:shadow-soft dark:bg-ink-900">
                          <img src={p.thumbs[0]} alt="" className="h-12 w-12 rounded-lg object-cover" />
                          <span className="min-w-0 flex-1"><span className="block truncate text-xs font-semibold">{p.name}</span><span className="text-xs text-ink-400">★ {p.rating} · {inr(p.price)}</span></span>
                        </Link>
                      ))}
                      {m.more && <Link to={m.more} onClick={() => setOpen(false)} className="block text-center text-xs font-semibold text-brand-600">See more matches →</Link>}
                    </div>
                  )}
                  {m.link && <Link to={m.link[0]} onClick={() => setOpen(false)} className="mt-2 block font-semibold text-brand-600">{m.link[1]} →</Link>}
                </div>
              </div>
            ))}
            {typing && <div className="flex gap-1 rounded-2xl bg-ink-50 px-4 py-3 w-fit dark:bg-ink-800">{[0, 1, 2].map((i) => <span key={i} className="h-2 w-2 animate-bounce rounded-full bg-ink-400" style={{ animationDelay: `${i * 120}ms` }} />)}</div>}
            <div ref={end} />
          </div>
          <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 pb-2">
            {['Gift for her', 'Headphones under 6000', 'Best rated watches', 'Show me deals', 'Track my order'].map((s) => <button key={s} onClick={() => send(s)} className="chip shrink-0">{s}</button>)}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); send() }} className="flex gap-2 border-t border-ink-100 p-3 dark:border-ink-800">
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask me anything…" className="input rounded-full" aria-label="Message" />
            <button className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-500 text-white transition hover:bg-brand-600" aria-label="Send"><Send size={17} /></button>
          </form>
        </div>
      )}
    </>
  )
}
