// Generates supabase/seed.sql from the sample catalog: node scripts/gen-seed.mjs
import { writeFileSync } from 'node:fs'
import { PRODUCTS, CATEGORIES, COUPONS, img } from '../src/data/catalog.js'
const q = (v) => (v == null ? 'null' : typeof v === 'number' ? String(v) : typeof v === 'boolean' ? String(v) : `'${String(v).replace(/'/g, "''")}'`)
const j = (v) => `'${JSON.stringify(v).replace(/'/g, "''")}'::jsonb`
let sql = '-- Sample data for Velora. Safe to re-run.\n\n'
for (const c of CATEGORIES) sql += `insert into public.categories (id, name, tagline, image) values (${q(c.id)}, ${q(c.name)}, ${q(c.tagline)}, ${q(img(c.image, 700))}) on conflict (id) do update set name = excluded.name, tagline = excluded.tagline, image = excluded.image;\n`
sql += '\n'
for (const p of PRODUCTS) sql += `insert into public.products (id, name, brand, category, price, mrp, rating, review_count, images, thumbs, colors, sizes, tags, description, highlights, specs, stock, sold, created_at) values (${[q(p.id), q(p.name), q(p.brand), q(p.category), p.price, p.mrp, p.rating, p.reviewCount, j(p.images), j(p.thumbs), j(p.colors), j(p.sizes), j(p.tags), q(p.description), j(p.highlights), j(p.specs), p.stock, p.sold, q(p.createdAt)].join(', ')}) on conflict (id) do nothing;\n`
sql += '\n'
for (const c of COUPONS) sql += `insert into public.coupons (code, type, value, min_order, max_discount, description, active) values (${[q(c.code), q(c.type), c.value, c.minOrder || 0, q(c.maxDiscount ?? null), q(c.description), c.active].join(', ')}) on conflict (code) do nothing;\n`
writeFileSync(new URL('../supabase/seed.sql', import.meta.url), sql)
console.log('Wrote supabase/seed.sql:', PRODUCTS.length, 'products')
