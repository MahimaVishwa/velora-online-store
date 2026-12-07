// Smart search: token matching across name/brand/category/tags/colours with synonyms and typo tolerance.
const SYN = {
  shoe: ['footwear', 'sneaker', 'trainer'], shoes: ['footwear', 'sneaker'], sneakers: ['footwear', 'sneaker'], kicks: ['footwear'],
  headphone: ['electronics', 'headphones'], earphones: ['headphones'], audio: ['headphones'], music: ['headphones'],
  laptop: ['electronics', 'book'], tech: ['electronics'], gadget: ['electronics'],
  watch: ['watches'], clock: ['watches'], purse: ['bags', 'bag'], handbag: ['bags'], bag: ['bags'], backpack: ['bags', 'backpack'],
  perfume: ['parfum', 'cologne', 'fragrance'], fragrance: ['parfum', 'cologne'], scent: ['parfum', 'cologne'],
  skincare: ['beauty', 'serum', 'cream', 'lotion'], makeup: ['beauty'], sunglasses: ['eyewear'], shades: ['eyewear'], glasses: ['eyewear'],
  tshirt: ['tee'], 't-shirt': ['tee'], shirt: ['tee', 'sleeve'], jacket: ['jacket', 'bomber', 'trench', 'blazer'], coat: ['trench', 'jacket'],
  decor: ['home'], furniture: ['home', 'sofa', 'dining'], lamp: ['home'], plant: ['monstera'],
}
function lev(a, b) {
  if (Math.abs(a.length - b.length) > 1) return 2
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) dp[0][j] = j
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
  return dp[a.length][b.length]
}
const words = (p) => `${p.name} ${p.brand} ${p.category} ${p.tags.join(' ')} ${p.colors.map((c) => c.name).join(' ')} ${p.description}`.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean)

export function searchProducts(products, query) {
  const q = query.toLowerCase().trim()
  if (!q) return products
  const tokens = q.split(/\s+/).filter(Boolean)
  const scored = products.map((p) => {
    const w = words(p); const name = p.name.toLowerCase()
    let score = name.includes(q) ? 20 : 0
    for (const t of tokens) {
      const alts = [t, ...(SYN[t] || [])]
      let best = 0
      for (const a of alts) {
        if (name.includes(a)) best = Math.max(best, 8)
        else if (p.category === a || p.brand.toLowerCase().includes(a)) best = Math.max(best, 6)
        else if (w.some((x) => x.startsWith(a))) best = Math.max(best, 4)
        else if (a.length >= 4 && w.some((x) => lev(x, a) <= 1)) best = Math.max(best, 3)
      }
      if (!best) return { p, score: 0 }
      score += best
    }
    return { p, score: score + p.rating / 5 }
  })
  return scored.filter((s) => s.score > 0).sort((a, b) => b.score - a.score).map((s) => s.p)
}
