# Velora: premium e-commerce storefront

A complete, working online store built with **React 19 + Vite + Tailwind CSS**, with a **Supabase** backend
(auth + Postgres) and a built-in demo database so it runs fully out of the box.

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173
```

With no environment variables the store uses a **local demo database** (stored in your browser) that is
pre-seeded with 52 products, 8 categories, coupons, customers and 45 days of sample orders.

Demo accounts (local mode only):

| Role | Email | Password |
|---|---|---|
| Shopper | demo@velora.store | Demo@123 |
| Admin | admin@velora.store | Admin@123 |

Test payments: card `4111 1111 1111 1111`, any future expiry, CVV `123`, OTP `123456`.
UPI `success@velorapay` succeeds, `failure@velorapay` is declined.

## Connect Supabase (real backend)

1. Create a project at supabase.com.
2. In **SQL Editor**, run `supabase/schema.sql`, then `supabase/seed.sql`.
3. Copy `.env.example` to `.env` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
   (Project Settings → API).
4. Restart `npm run dev`, sign up in the app, then make yourself admin in the SQL editor:
   `update public.profiles set role = 'admin' where email = 'you@example.com';`

Row Level Security is on for every table: anyone can read products, categories and active coupons; customers
can only read and create their own orders and profile; only admins can change catalog, coupons and order status.

## Payments (test mode)

Set `VITE_RAZORPAY_KEY_ID=rzp_test_...` to use the real Razorpay Checkout in test mode. Without it,
online payments go through the built-in **Velora Pay** test simulator (card, UPI, net banking with OTP).
Cash on Delivery is always available. For production you should create Razorpay orders and verify
payment signatures on a server (for example a Supabase Edge Function) before marking orders paid.

## Features

- **Storefront:** sticky navbar with mega menu, live search suggestions (typo-tolerant, synonyms), hero slider,
  category grid, flash sale with countdown, trending, best sellers, new arrivals, personalised recommendations,
  recently viewed, special offers, festive banner, testimonials, newsletter.
- **Products:** multiple images, hover zoom, sizes & colours, specs, reviews (write your own), size guide,
  pincode delivery checker with estimated date, related products, quick view, compare (up to 4), share.
- **Shopping:** filters (category, price range, rating, discount, brand, colour, stock), sorting, wishlist,
  cart with quantity controls and persistence, coupon codes, loyalty point redemption, free-shipping progress.
- **Checkout:** saved addresses with validation, UPI / card / net banking / COD, order confirmation,
  order history, live order tracking timeline, cancellation.
- **Accounts:** register, login, logout, forgot password, profile, addresses, password change, rewards tiers.
- **Extras:** Spin the Wheel (daily), AI shopping assistant (understands budget, category, colour, occasion),
  notifications centre, dark mode, toasts, skeleton loaders, error boundaries.
- **Admin (`/#/admin`):** KPIs, revenue and category charts, product CRUD, categories, inventory,
  orders with status updates, coupons, customers, reports with CSV export.

## Project structure

```
src/
  components/   Navbar, ProductCard, QuickView, CartDrawer, SpinWheel, Assistant, ...
  pages/        Home, Shop, ProductDetail, Cart, Checkout, Orders, Auth, Account, Misc
  admin/        AdminLayout, Dashboard (+ charts), AdminPages (CRUD screens)
  context/      StoreContext (cart, wishlist, auth, coupons, notifications, theme)
  lib/          db.js (Supabase / local adapter), search, payments, utils
  data/         catalog.js (sample products, coupons, testimonials)
supabase/       schema.sql, seed.sql
```

## Deploy

`npm run build` outputs a static site in `dist/` (hash routing, so no server rewrites are needed).
Deploy it to Vercel, Netlify, Cloudflare Pages or any static host, and set the same environment variables there.

Product photos are free-to-use images from [Unsplash](https://unsplash.com/license). Replace them with
your own product photography before going live.
