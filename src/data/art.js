// Original vector product illustrations (no external files, no licensing concerns).
// Used for the self-contained preview build (VITE_OFFLINE_IMAGES=true), where remote photos can't load.

const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)))
const hexToRgb = (h) => { h = h.replace('#', ''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) }
const rgbToHex = (r) => '#' + r.map((v) => clamp(v).toString(16).padStart(2, '0')).join('')
// amt > 0 mixes toward white, < 0 toward black
export const shade = (hex, amt) => rgbToHex(hexToRgb(hex).map((v) => (amt >= 0 ? v + (255 - v) * amt : v * (1 + amt))))
const lum = (hex) => { const [r, g, b] = hexToRgb(hex); return (0.299 * r + 0.587 * g + 0.114 * b) / 255 }

let seq = 0
function ctx(color) {
  const p = 'a' + (seq++).toString(36)
  const c = color || '#555b6e'
  const light = lum(c) > 0.85
  const hi = light ? '#ffffff' : shade(c, 0.32)
  const lo = light ? shade(c, -0.2) : shade(c, -0.35)
  return {
    p, c, hi, lo, light,
    grad: (id, a, b, x2 = 0, y2 = 1) => `<linearGradient id="${p}${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`,
    url: (id) => `url(#${p}${id})`,
  }
}
const METAL = { gold: ['#f6e2a8', '#c9972f', '#8a6418'], silver: ['#f4f6f8', '#b9bec8', '#7b818d'] }

// Each drawer returns { defs, body } on a 400x500 stage, product resting on y≈410.
const D = {
  headphones(k) {
    return { defs: k.grad('b', k.hi, k.lo) + k.grad('m', '#f4f6f8', '#8f949e'), body: `
      <path d="M112 262 C104 120 296 120 288 262" fill="none" stroke="${k.lo}" stroke-width="26" stroke-linecap="round"/>
      <path d="M112 262 C104 120 296 120 288 262" fill="none" stroke="${k.url('b')}" stroke-width="18" stroke-linecap="round"/>
      <path d="M135 170 C170 130 230 130 265 170" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="4" stroke-linecap="round"/>
      <rect x="104" y="238" width="16" height="44" rx="6" fill="${k.url('m')}"/><rect x="280" y="238" width="16" height="44" rx="6" fill="${k.url('m')}"/>
      <rect x="70" y="262" width="76" height="132" rx="36" fill="${k.url('b')}"/><rect x="254" y="262" width="76" height="132" rx="36" fill="${k.url('b')}"/>
      <rect x="120" y="276" width="34" height="104" rx="16" fill="${shade(k.c, -0.55)}"/><rect x="246" y="276" width="34" height="104" rx="16" fill="${shade(k.c, -0.55)}"/>
      <rect x="82" y="280" width="10" height="70" rx="5" fill="#fff" opacity=".35"/><rect x="266" y="280" width="10" height="70" rx="5" fill="#fff" opacity=".35"/>` }
  },
  laptop(k) {
    return { defs: k.grad('b', k.hi, k.lo) + `<linearGradient id="${k.p}s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b4b7a"/><stop offset=".55" stop-color="#ff7a4d"/><stop offset="1" stop-color="#d4a64a"/></linearGradient>`, body: `
      <rect x="86" y="160" width="228" height="160" rx="12" fill="${k.url('b')}"/>
      <rect x="96" y="170" width="208" height="138" rx="5" fill="${k.url('s')}"/>
      <path d="M96 170 L196 170 L130 308 L96 308Z" fill="#fff" opacity=".12"/>
      <path d="M60 322 L340 322 L356 346 Q356 352 348 352 L52 352 Q44 352 44 346Z" fill="${k.url('b')}"/>
      <rect x="170" y="324" width="60" height="6" rx="3" fill="${k.lo}"/>` }
  },
  camera(k) {
    return { defs: k.grad('b', '#4a4e5c', '#15161c') + `<radialGradient id="${k.p}l" cx=".35" cy=".35" r=".8"><stop offset="0" stop-color="#7aa7ff"/><stop offset=".4" stop-color="#1b2a55"/><stop offset="1" stop-color="#05070d"/></radialGradient>`, body: `
      <rect x="92" y="196" width="216" height="150" rx="22" fill="${k.url('b')}"/>
      <path d="M140 196 L156 166 L232 166 L248 196Z" fill="#2a2d38"/>
      <rect x="252" y="176" width="34" height="14" rx="4" fill="#3a3d4c"/>
      <circle cx="200" cy="272" r="62" fill="#0b0b0f"/><circle cx="200" cy="272" r="52" fill="#2a2d38"/><circle cx="200" cy="272" r="40" fill="${k.url('l')}"/>
      <circle cx="186" cy="258" r="10" fill="#fff" opacity=".55"/><circle cx="214" cy="290" r="4" fill="#fff" opacity=".3"/>
      <rect x="110" y="214" width="26" height="12" rx="4" fill="#f45b2a"/>
      <rect x="318" y="250" width="22" height="96" rx="11" fill="#24262f"/><rect x="314" y="232" width="30" height="30" rx="15" fill="#3a3d4c"/>` }
  },
  watch(k, o) {
    const m = METAL[o.metal || 'silver']; const dial = o.dial || '#15161c'; const dk = lum(dial) < 0.5
    let marks = ''
    for (let i = 0; i < 12; i++) marks += `<rect x="198" y="${i % 3 ? 196 : 192}" width="4" height="${i % 3 ? 8 : 14}" rx="1.5" fill="${dk ? '#e8e8ea' : '#24262f'}" transform="rotate(${i * 30} 200 250)"/>`
    return { defs: k.grad('s', k.hi, k.lo, 1, 0) + `<linearGradient id="${k.p}m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${m[0]}"/><stop offset=".5" stop-color="${m[1]}"/><stop offset="1" stop-color="${m[2]}"/></linearGradient><radialGradient id="${k.p}d" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="${shade(dial, dk ? 0.25 : 0)}"/><stop offset="1" stop-color="${shade(dial, dk ? -0.2 : -0.08)}"/></radialGradient>`, body: `
      <path d="M168 60 L232 60 L236 190 L164 190Z" fill="${k.url('s')}"/><path d="M164 310 L236 310 L232 440 L168 440Z" fill="${k.url('s')}"/>
      ${o.metal === 'gold' || o.bracelet ? [80, 110, 140, 340, 370, 400].map((y) => `<rect x="${y < 250 ? 168 : 166}" y="${y}" width="${y < 250 ? 64 : 68}" height="3" fill="${k.lo}" opacity=".5"/>`).join('') : '<rect x="196" y="70" width="8" height="110" rx="4" fill="#000" opacity=".12"/>'}
      <rect x="276" y="238" width="18" height="24" rx="4" fill="${k.url('m')}"/>
      <circle cx="200" cy="250" r="86" fill="${k.url('m')}"/><circle cx="200" cy="250" r="74" fill="${m[2]}"/><circle cx="200" cy="250" r="70" fill="${k.url('d')}"/>
      ${marks}
      ${o.chrono ? `<circle cx="200" cy="222" r="14" fill="none" stroke="${dk ? '#ffffff55' : '#00000033'}" stroke-width="2"/><circle cx="176" cy="262" r="14" fill="none" stroke="${dk ? '#ffffff55' : '#00000033'}" stroke-width="2"/><circle cx="224" cy="262" r="14" fill="none" stroke="${dk ? '#ffffff55' : '#00000033'}" stroke-width="2"/>` : ''}
      <rect x="197" y="200" width="6" height="54" rx="3" fill="${dk ? '#f4f4f4' : '#15161c'}" transform="rotate(-50 200 250)"/>
      <rect x="198" y="186" width="4" height="68" rx="2" fill="${dk ? '#f4f4f4' : '#15161c'}" transform="rotate(62 200 250)"/>
      <rect x="199.2" y="190" width="1.6" height="72" fill="#f45b2a" transform="rotate(150 200 250)"/><circle cx="200" cy="250" r="5" fill="${m[1]}"/>
      <path d="M150 205 A70 70 0 0 1 220 182" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="5" stroke-linecap="round"/>` }
  },
  tote(k) {
    return { defs: k.grad('b', k.hi, k.lo, 1, 1), body: `
      <path d="M150 210 C150 120 250 120 250 210" fill="none" stroke="${k.lo}" stroke-width="12"/>
      <path d="M100 200 L300 200 L322 404 Q322 412 314 412 L86 412 Q78 412 78 404Z" fill="${k.url('b')}"/>
      <path d="M100 200 L300 200 L304 236 L96 236Z" fill="#000" opacity=".1"/>
      <rect x="186" y="226" width="28" height="20" rx="4" fill="#d4a64a"/><path d="M112 214 L124 398" stroke="#fff" stroke-opacity=".18" stroke-width="8" stroke-linecap="round"/>` }
  },
  quilted(k) {
    let q = ''
    for (let i = -6; i < 10; i++) q += `<path d="M${90 + i * 34} 200 l170 200" stroke="#fff" stroke-opacity=".12" stroke-width="2"/><path d="M${260 + i * 34} 200 l-170 200" stroke="#000" stroke-opacity=".18" stroke-width="2"/>`
    return { defs: k.grad('b', k.hi, k.lo, 1, 1) + `<clipPath id="${k.p}c"><rect x="92" y="216" width="216" height="180" rx="22"/></clipPath>`, body: `
      <path d="M118 222 C118 110 282 110 282 222" fill="none" stroke="#d4a64a" stroke-width="7" stroke-dasharray="10 5" stroke-linecap="round"/>
      <rect x="92" y="216" width="216" height="180" rx="22" fill="${k.url('b')}"/><g clip-path="url(#${k.p}c)">${q}</g>
      <path d="M92 238 Q92 216 114 216 L286 216 Q308 216 308 238 L308 300 Q200 330 92 300Z" fill="${k.lo}" opacity=".55"/>
      <rect x="182" y="290" width="36" height="22" rx="6" fill="#d4a64a"/><rect x="190" y="296" width="20" height="10" rx="3" fill="#a77b26"/>` }
  },
  satchel(k) {
    return { defs: k.grad('b', k.hi, k.lo, 1, 1), body: `
      <path d="M160 200 C160 150 240 150 240 200" fill="none" stroke="${k.lo}" stroke-width="12" stroke-linecap="round"/>
      <rect x="84" y="196" width="232" height="206" rx="20" fill="${k.url('b')}"/>
      <path d="M84 216 Q84 196 104 196 L296 196 Q316 196 316 216 L316 288 Q200 306 84 288Z" fill="${k.lo}" opacity=".45"/>
      ${[140, 260].map((x) => `<rect x="${x - 10}" y="270" width="20" height="74" rx="4" fill="${k.lo}"/><rect x="${x - 15}" y="300" width="30" height="20" rx="4" fill="none" stroke="#d4a64a" stroke-width="5"/>`).join('')}` }
  },
  sling(k) {
    return { defs: k.grad('b', k.hi, k.lo, 1, 1), body: `
      <path d="M110 250 C60 90 320 70 300 250" fill="none" stroke="${k.lo}" stroke-width="10"/>
      <rect x="96" y="232" width="208" height="160" rx="40" fill="${k.url('b')}"/>
      <path d="M96 290 Q200 320 304 290" fill="none" stroke="${k.lo}" stroke-width="4"/>
      <rect x="186" y="298" width="28" height="16" rx="4" fill="#d4a64a"/><path d="M118 252 Q130 240 150 238" stroke="#fff" stroke-opacity=".3" stroke-width="6" fill="none" stroke-linecap="round"/>` }
  },
  backpack(k) {
    return { defs: k.grad('b', k.hi, k.lo, 1, 1), body: `
      <path d="M170 140 C170 106 230 106 230 140" fill="none" stroke="${k.lo}" stroke-width="10"/>
      <path d="M110 200 Q110 136 200 136 Q290 136 290 200 L296 394 Q296 412 278 412 L122 412 Q104 412 104 394Z" fill="${k.url('b')}"/>
      <path d="M134 290 Q134 270 154 270 L246 270 Q266 270 266 290 L266 380 Q266 396 250 396 L150 396 Q134 396 134 380Z" fill="${k.lo}" opacity=".55"/>
      <path d="M140 300 L260 300" stroke="#d4a64a" stroke-width="3"/><rect x="190" y="292" width="20" height="16" rx="3" fill="#d4a64a"/>
      <path d="M150 170 Q200 150 250 170" stroke="#fff" stroke-opacity=".25" stroke-width="6" fill="none" stroke-linecap="round"/>` }
  },
  sneaker(k, o) {
    const hi = o.high
    const upper = hi ? 'M70 362 C70 330 86 305 118 294 L160 280 C172 262 176 200 186 168 L262 160 C276 160 280 178 280 196 C282 240 300 280 336 304 C350 314 354 336 352 362Z'
      : 'M70 362 C70 332 88 306 122 296 L186 274 C204 266 216 246 230 236 L262 228 C278 224 288 238 292 252 C300 282 330 300 346 326 C352 336 352 350 352 362Z'
    return { defs: k.grad('b', k.hi, k.lo) + k.grad('s', '#ffffff', '#d9dbe0'), body: `
      <path d="${upper}" fill="${k.url('b')}"/>
      <path d="M66 360 L356 360 L358 378 Q358 398 336 398 L92 398 Q66 398 64 380Z" fill="${k.url('s')}"/>
      <path d="M64 386 L358 386 L356 392 Q352 400 336 400 L90 400 Q70 400 64 392Z" fill="${o.accent || '#f45b2a'}"/>
      <path d="M120 300 C170 330 230 334 300 300" fill="none" stroke="${o.accent || '#f45b2a'}" stroke-width="10" stroke-linecap="round" opacity=".9"/>
      ${(hi ? [190, 210, 230, 250] : [236, 250, 264]).map((x, i) => `<path d="M${x - 2} ${hi ? 190 + i * 22 : 244 + i * 6} l22 ${hi ? 6 : 4}" stroke="${k.light ? '#9ea2b0' : '#fff'}" stroke-width="4" stroke-linecap="round"/>`).join('')}
      <path d="M96 338 C130 316 170 310 200 314" stroke="#fff" stroke-opacity=".3" stroke-width="5" fill="none" stroke-linecap="round"/>` }
  },
  oxford(k) {
    return { defs: k.grad('b', k.hi, k.lo), body: `
      <path d="M64 364 C62 330 84 316 120 312 L190 300 C212 294 228 270 248 262 L282 258 C300 258 308 270 312 286 C318 312 338 330 346 352 L348 364Z" fill="${k.url('b')}"/>
      <path d="M60 362 L350 362 L350 380 Q348 390 336 390 L76 390 Q60 390 60 378Z" fill="${shade(k.c, -0.6)}"/>
      <path d="M100 318 C120 340 124 356 122 362" fill="none" stroke="${k.lo}" stroke-width="3"/>
      <path d="M220 280 L264 270" stroke="${k.lo}" stroke-width="3"/>${[0, 1, 2].map((i) => `<path d="M${230 + i * 12} ${276 - i * 3} l10 10" stroke="#f3e6d6" stroke-width="3" stroke-linecap="round"/>`).join('')}
      <path d="M80 330 C110 316 150 312 170 314" stroke="#fff" stroke-opacity=".35" stroke-width="5" fill="none" stroke-linecap="round"/>` }
  },
  tee(k, o) {
    const long = o.long
    const sl = long ? 'L330 330 L296 342 L266 226' : 'L322 196 L294 230 L266 210'
    const sr = long ? 'L134 226 L104 342 L70 330' : 'L134 210 L106 230 L78 196'
    return { defs: k.grad('b', k.hi, k.lo, 1, 1), body: `
      <path d="M150 120 L182 108 Q200 128 218 108 L250 120 ${sl} L266 410 L134 410 ${sr} Z" fill="${k.url('b')}" stroke="${k.lo}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M182 108 Q200 136 218 108" fill="none" stroke="${k.lo}" stroke-width="6"/>
      <path d="M160 160 C170 240 168 330 150 400" stroke="#000" stroke-opacity=".07" stroke-width="18" fill="none"/>
      <path d="M240 150 C232 230 236 330 250 400" stroke="#fff" stroke-opacity=".12" stroke-width="14" fill="none"/>` }
  },
  jacket(k, o) {
    return { defs: k.grad('b', k.hi, k.lo, 1, 1), body: `
      <path d="M146 112 L184 100 L200 130 L216 100 L254 112 L300 160 L330 350 L296 360 L270 236 L272 ${o.long ? 446 : 404} L128 ${o.long ? 446 : 404} L130 236 L104 360 L70 350 L100 160Z" fill="${k.url('b')}" stroke="${k.lo}" stroke-width="2" stroke-linejoin="round"/>
      ${o.hood ? `<path d="M150 116 Q200 40 250 116 Q200 150 150 116Z" fill="${k.lo}"/><path d="M186 140 L184 220 M214 140 L216 220" stroke="#fff" stroke-width="3"/><path d="M150 320 L250 320 L262 380 L138 380Z" fill="${k.lo}" opacity=".5"/>` : ''}
      ${o.lapel ? `<path d="M184 100 L200 130 L178 230 L156 150Z" fill="${k.lo}"/><path d="M216 100 L200 130 L222 230 L244 150Z" fill="${k.lo}"/>` : ''}
      ${o.zip ? `<path d="M200 130 L200 ${o.long ? 446 : 404}" stroke="#c0c4cc" stroke-width="4"/>` : ''}
      ${o.buttons ? [250, 300, 350].map((y) => `<circle cx="184" cy="${y}" r="5" fill="${k.lo}"/><circle cx="216" cy="${y}" r="5" fill="${k.lo}"/>`).join('') : ''}
      ${o.belt ? `<rect x="128" y="300" width="144" height="16" fill="${k.lo}"/><rect x="192" y="296" width="18" height="24" rx="3" fill="none" stroke="#d4a64a" stroke-width="4"/>` : ''}
      ${o.pockets ? `<rect x="146" y="320" width="40" height="8" rx="3" fill="${k.lo}"/><rect x="214" y="320" width="40" height="8" rx="3" fill="${k.lo}"/>` : ''}
      <path d="M240 160 C234 230 240 330 252 390" stroke="#fff" stroke-opacity=".14" stroke-width="12" fill="none"/>` }
  },
  dropper(k) {
    return { defs: `<linearGradient id="${k.p}g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${shade(k.c, -0.45)}"/><stop offset=".35" stop-color="${k.c}"/><stop offset="1" stop-color="${shade(k.c, -0.55)}"/></linearGradient>`, body: `
      <path d="M186 120 Q186 90 200 90 Q214 90 214 120 L216 170 L184 170Z" fill="#15161c"/>
      <rect x="176" y="166" width="48" height="40" rx="6" fill="#d4a64a"/><rect x="176" y="190" width="48" height="4" fill="#a77b26"/>
      <rect x="140" y="204" width="120" height="206" rx="26" fill="${k.url('g')}"/>
      <rect x="156" y="270" width="88" height="88" rx="6" fill="#f6f1e8"/><rect x="170" y="290" width="60" height="6" rx="3" fill="#15161c"/><rect x="178" y="304" width="44" height="4" rx="2" fill="#9ea2b0"/><rect x="178" y="314" width="44" height="4" rx="2" fill="#9ea2b0"/>
      <rect x="150" y="214" width="10" height="170" rx="5" fill="#fff" opacity=".35"/>` }
  },
  tube(k) {
    return { defs: k.grad('b', '#ffffff', shade(k.c === '#f5f5f5' ? '#e6e3dc' : k.c, -0.05), 1, 0), body: `
      <path d="M150 80 L250 80 L238 330 L162 330Z" fill="${k.url('b')}" stroke="#d9d5cc" stroke-width="2"/>
      <rect x="146" y="72" width="108" height="16" rx="3" fill="#ece8df"/>
      <rect x="160" y="328" width="80" height="80" rx="10" fill="#d4a64a"/><rect x="160" y="340" width="80" height="4" fill="#a77b26" opacity=".6"/>
      <rect x="176" y="170" width="48" height="6" rx="3" fill="#15161c"/><rect x="182" y="184" width="36" height="4" rx="2" fill="#9ea2b0"/>
      <path d="M170 100 L178 310" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".7"/>` }
  },
  duo(k) {
    const b = (x, h, w) => `<rect x="${x}" y="${410 - h}" width="${w}" height="${h}" rx="18" fill="${k.url('b')}"/><rect x="${x + w / 2 - 16}" y="${410 - h - 34}" width="32" height="38" rx="6" fill="#f6f1e8"/><rect x="${x + 14}" y="${410 - h + 50}" width="${w - 28}" height="${h * 0.38}" rx="4" fill="#fffaf2" opacity=".92"/><rect x="${x + 8}" y="${420 - h}" width="8" height="${h - 40}" rx="4" fill="#fff" opacity=".3"/>`
    return { defs: k.grad('b', k.hi, k.lo, 1, 0), body: b(104, 230, 92) + b(208, 180, 92) }
  },
  jar(k) {
    return { defs: k.grad('b', '#ffffff', '#d9d5cc', 1, 0) + k.grad('l', '#e8c372', '#a77b26'), body: `
      <rect x="110" y="268" width="180" height="140" rx="26" fill="${k.url('b')}"/>
      <rect x="104" y="228" width="192" height="52" rx="14" fill="${k.url('l')}"/><rect x="104" y="266" width="192" height="6" fill="#000" opacity=".12"/>
      <rect x="150" y="318" width="100" height="8" rx="4" fill="#24262f"/><rect x="164" y="334" width="72" height="5" rx="2.5" fill="#9ea2b0"/>
      <rect x="122" y="282" width="10" height="110" rx="5" fill="#fff" opacity=".8"/>` }
  },
  perfume(k) {
    const glass = k.c === '#c0c4cc' ? '#dfe6ee' : k.c
    return { defs: `<linearGradient id="${k.p}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${shade(glass, 0.5)}"/><stop offset=".5" stop-color="${shade(glass, 0.1)}"/><stop offset="1" stop-color="${shade(glass, -0.35)}"/></linearGradient>` + k.grad('c', '#f6e2a8', '#8a6418', 1, 1), body: `
      <rect x="168" y="120" width="64" height="70" rx="8" fill="${lum(k.c) < 0.3 ? k.url('c') : '#15161c'}"/><rect x="186" y="186" width="28" height="20" fill="#c9972f"/>
      <path d="M110 214 Q110 204 120 204 L280 204 Q290 204 290 214 L298 396 Q298 410 284 410 L116 410 Q102 410 102 396Z" fill="${k.url('g')}"/>
      <path d="M126 236 L274 236 L280 384 L120 384Z" fill="#fff" opacity=".12"/>
      <rect x="150" y="290" width="100" height="40" rx="3" fill="#fff" opacity=".85"/><rect x="168" y="302" width="64" height="6" rx="3" fill="#15161c"/><rect x="180" y="314" width="40" height="4" rx="2" fill="#777c8f"/>
      <path d="M124 222 L132 396" stroke="#fff" stroke-width="7" stroke-opacity=".5" stroke-linecap="round"/>` }
  },
  vases(k) {
    const c2 = k.light ? '#24262f' : '#f2efe9'
    return { defs: k.grad('b', k.hi, k.lo, 1, 0) + k.grad('d', shade(c2, 0.2), shade(c2, -0.2), 1, 0), body: `
      <path d="M150 410 C96 400 92 300 128 262 C142 246 140 200 140 160 L170 160 C170 200 168 246 182 262 C218 300 214 400 160 410Z" fill="${k.url('b')}"/>
      <path d="M232 410 C200 404 196 330 214 300 L218 250 L246 250 L250 300 C268 330 264 404 232 410Z" fill="${k.url('d')}"/>
      <ellipse cx="300" cy="374" rx="44" ry="38" fill="${k.url('b')}"/><rect x="288" y="326" width="24" height="16" rx="4" fill="${k.lo}"/>
      <path d="M130 300 C126 340 132 380 146 398" stroke="#fff" stroke-opacity=".3" stroke-width="6" fill="none" stroke-linecap="round"/>` }
  },
  plant() {
    const leaf = (x, y, r, rot, c) => `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M0 0 C-60 -20 -70 -110 0 -140 C70 -110 60 -20 0 0Z" fill="${c}"/><path d="M0 0 L0 -132" stroke="#1d4d2c" stroke-width="3"/>${[-40, -70, -100].map((yy) => `<path d="M0 ${yy} L-40 ${yy + 18} M0 ${yy} L40 ${yy + 18}" stroke="#f7f3ea" stroke-width="5" stroke-opacity=".9"/>`).join('')}</g>`
    return { defs: '<linearGradient id="pp" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d7d3cb"/></linearGradient>', body: `
      ${leaf(200, 300, 1, -38, '#3f8a54')}${leaf(200, 300, 1, 30, '#2f7344')}${leaf(200, 300, 1, -6, '#4f9c63')}${leaf(200, 300, 1, 62, '#3a8250')}
      <path d="M130 300 L270 300 L254 410 L146 410Z" fill="url(#pp)"/><rect x="124" y="292" width="152" height="20" rx="6" fill="#eeeae2"/>` }
  },
  lamp(k) {
    return { defs: k.grad('b', '#f6e2a8', '#8a6418', 1, 1) + '<radialGradient id="lg" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#fff3c4" stop-opacity=".9"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient>', body: `
      <path d="M250 180 L320 410 L180 410Z" fill="url(#lg)" opacity=".7"/>
      <path d="M150 400 L150 170 Q150 110 220 110 L240 120" fill="none" stroke="${k.url('b')}" stroke-width="9" stroke-linecap="round"/>
      <path d="M210 130 L290 130 L310 190 L190 190Z" fill="${k.c === '#111111' ? '#24262f' : k.url('b')}"/><ellipse cx="250" cy="190" rx="60" ry="8" fill="#fff3c4"/>
      <rect x="104" y="392" width="92" height="20" rx="8" fill="#e7e3dc"/><rect x="104" y="392" width="92" height="6" rx="3" fill="#fff" opacity=".6"/>` }
  },
  dining() {
    const chair = (x, flip) => `<g transform="translate(${x} 0) scale(${flip ? -1 : 1} 1)"><path d="M0 250 Q0 230 18 230 L36 230 Q48 230 48 244 L48 330 L0 330Z" fill="#b7895a"/><rect x="-6" y="326" width="70" height="14" rx="5" fill="#a77b4f"/><rect x="0" y="338" width="7" height="72" fill="#8b6239"/><rect x="50" y="338" width="7" height="72" fill="#8b6239"/></g>`
    return { defs: '<linearGradient id="tg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9b88f"/><stop offset="1" stop-color="#a77b4f"/></linearGradient>', body: `
      ${chair(52)}${chair(348, true)}
      <ellipse cx="200" cy="300" rx="120" ry="22" fill="url(#tg)"/><rect x="80" y="300" width="240" height="10" fill="#a77b4f"/>
      <path d="M190 310 L186 400 L214 400 L210 310Z" fill="#8b6239"/><ellipse cx="200" cy="404" rx="46" ry="8" fill="#8b6239"/>
      <path d="M180 286 C180 260 220 260 220 286" fill="#e7e3dc"/>` }
  },
  sofa(k) {
    return { defs: k.grad('b', k.hi, k.lo), body: `
      <rect x="54" y="210" width="292" height="110" rx="26" fill="${k.lo}"/>
      <rect x="40" y="250" width="56" height="130" rx="20" fill="${k.url('b')}"/><rect x="304" y="250" width="56" height="130" rx="20" fill="${k.url('b')}"/>
      <rect x="86" y="290" width="114" height="70" rx="14" fill="${k.url('b')}"/><rect x="200" y="290" width="114" height="70" rx="14" fill="${k.url('b')}"/>
      <rect x="70" y="350" width="260" height="30" rx="8" fill="${k.lo}"/>
      ${[80, 312].map((x) => `<rect x="${x}" y="378" width="10" height="30" rx="3" fill="#5c4630"/>`).join('')}
      <rect x="96" y="236" width="80" height="60" rx="16" fill="#d4a64a" opacity=".9" transform="rotate(-8 136 266)"/>` }
  },
  sunglasses(k, o) {
    const lens = o.tint || '#2a2d38'
    const shape = (cx) => o.round ? `<circle cx="${cx}" cy="260" r="62"/>` : `<rect x="${cx - 74}" y="206" width="148" height="112" rx="${o.soft ? 44 : 26}"/>`
    return { defs: `<linearGradient id="${k.p}l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(lens, -0.3)}"/><stop offset="1" stop-color="${shade(lens, 0.25)}"/></linearGradient>`, body: `
      <g fill="${k.url('l')}" stroke="${k.c}" stroke-width="${o.round ? 6 : 14}">${shape(118)}${shape(282)}</g>
      <path d="M${o.round ? 180 : 192} 250 Q200 ${o.round ? 232 : 236} ${o.round ? 220 : 208} 250" fill="none" stroke="${k.c}" stroke-width="${o.round ? 6 : 12}"/>
      <path d="M${o.round ? 56 : 44} 236 L24 226 M${o.round ? 344 : 356} 236 L376 226" stroke="${k.c}" stroke-width="${o.round ? 6 : 12}" stroke-linecap="round"/>
      <path d="M78 236 L118 222" stroke="#fff" stroke-opacity=".45" stroke-width="7" stroke-linecap="round"/><path d="M242 236 L282 222" stroke="#fff" stroke-opacity=".45" stroke-width="7" stroke-linecap="round"/>` }
  },
}

const BACKDROPS = [
  (c) => [shade(c, 0.86), shade(c, 0.7)],
  () => ['#f4f1ec', '#e3ddd3'],
  () => ['#eef0f4', '#d5d9e2'],
]

function frame(kind, color, variant = 0, opts = {}) {
  const k = ctx(color)
  const { defs, body } = D[kind](k, opts)
  const bgc = (opts.bg || BACKDROPS[variant % BACKDROPS.length](lum(color) > 0.85 ? '#c69c6d' : color))
  const flip = variant % 2 === 1
  const pedestal = variant % 3 === 1 ? `<rect x="70" y="408" width="260" height="46" rx="10" fill="#fff" opacity=".65"/><rect x="70" y="408" width="260" height="8" rx="4" fill="#fff"/>` : ''
  return { defs: `${defs}<linearGradient id="${k.p}bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${bgc[0]}"/><stop offset="1" stop-color="${bgc[1]}"/></linearGradient><filter id="${k.p}sh" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10"/></filter>`,
    bg: `<rect width="400" height="500" fill="url(#${k.p}bg)"/><circle cx="${flip ? 90 : 320}" cy="110" r="150" fill="#fff" opacity=".22"/>${pedestal}`,
    item: `<ellipse cx="200" cy="414" rx="140" ry="14" fill="#000" opacity=".22" filter="url(#${k.p}sh)"/><g transform="${flip ? 'translate(400 0) scale(-1 1)' : ''} translate(200 410) scale(${(variant === 2 ? 1.12 : 1) * (SCALE[kind] || 1)}) translate(-200 -410)">${body}</g>` }
}

const SCALE = { sneaker: 1.22, oxford: 1.22, sunglasses: 1.05 }
const enc = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace(/\s{2,}/g, ' '))

export function productArt(kind, color, variant = 0, opts = {}) {
  const f = frame(kind, color, variant, opts)
  return enc(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice"><defs>${f.defs}</defs>${f.bg}${f.item}</svg>`)
}

// Wide scene with several products, for banners and heroes.
export function sceneArt(items, { w = 1600, h = 900, bg = ['#2a1a14', '#792518'], glow = '#f45b2a' } = {}) {
  let defs = '', out = ''
  items.forEach(([kind, color, x, y, s, opts = {}]) => {
    const f = frame(kind, color, 0, opts)
    defs += f.defs
    out += `<g transform="translate(${x} ${y}) scale(${s})">${f.item}</g>`
  })
  return enc(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice"><defs>${defs}<linearGradient id="sbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${bg[0]}"/><stop offset="1" stop-color="${bg[1]}"/></linearGradient><radialGradient id="sgl" cx=".7" cy=".45" r=".5"><stop offset="0" stop-color="${glow}" stop-opacity=".55"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient></defs><rect width="${w}" height="${h}" fill="url(#sbg)"/><rect width="${w}" height="${h}" fill="url(#sgl)"/><circle cx="${w * 0.72}" cy="${h * 0.48}" r="${h * 0.36}" fill="#fff" opacity=".07"/><rect x="${w * 0.42}" y="${h * 0.8}" width="${w * 0.6}" height="${h * 0.2}" fill="#000" opacity=".12"/>${out}</svg>`)
}
