// If a remote photo can't load (offline, blocked, removed), swap in a branded placeholder
// so layouts never show a broken-image icon.
const PALETTES = [['#24262f', '#5c6175'], ['#792518', '#f45b2a'], ['#3a3d4c', '#d4a64a'], ['#15161c', '#ba3216'], ['#484c5e', '#c5c7cf']]
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

export function placeholder(label = '') {
  let h = 0; for (const c of label) h = (h * 31 + c.charCodeAt(0)) | 0
  const [a, b] = PALETTES[Math.abs(h) % PALETTES.length]
  const text = esc(label.slice(0, 28))
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="400" height="500" fill="url(#g)"/><circle cx="320" cy="90" r="120" fill="#fff" opacity=".06"/><circle cx="60" cy="430" r="160" fill="#fff" opacity=".05"/><path d="M168 200h22l18 48 18-48h22l-30 76h-20z" fill="#fff" opacity=".9"/>${text ? `<text x="200" y="330" fill="#fff" opacity=".85" font-family="Inter,system-ui,sans-serif" font-size="20" font-weight="600" text-anchor="middle">${text}</text>` : ''}</svg>`
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
}

export function installImageFallback() {
  window.addEventListener('error', (e) => {
    const el = e.target
    if (el?.tagName !== 'IMG' || el.dataset.fallback) return
    el.dataset.fallback = '1'
    el.src = placeholder(el.alt || '')
  }, true)
}
