-- Velora e-commerce schema for Supabase (Postgres).
-- Run this in the Supabase SQL editor, then run seed.sql.

create extension if not exists "pgcrypto";

-- ---------- tables ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '',
  email text,
  phone text default '',
  role text not null default 'customer' check (role in ('customer', 'admin')),
  addresses jsonb not null default '[]',
  points integer not null default 100,
  created_at timestamptz not null default now()
);

create table if not exists public.categories (
  id text primary key,
  name text not null,
  tagline text default '',
  image text not null
);

create table if not exists public.products (
  id text primary key,
  name text not null,
  brand text not null,
  category text references public.categories(id) on delete set null,
  price integer not null check (price >= 0),
  mrp integer not null check (mrp >= price),
  rating numeric(2,1) not null default 4.5,
  review_count integer not null default 0,
  images jsonb not null default '[]',
  thumbs jsonb not null default '[]',
  colors jsonb not null default '[]',
  sizes jsonb not null default '[]',
  tags jsonb not null default '[]',
  description text not null default '',
  highlights jsonb not null default '[]',
  specs jsonb not null default '{}',
  stock integer not null default 0 check (stock >= 0),
  sold integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.coupons (
  code text primary key,
  type text not null check (type in ('percent', 'flat', 'shipping')),
  value integer not null default 0,
  min_order integer not null default 0,
  max_discount integer,
  description text not null default '',
  active boolean not null default true
);

create table if not exists public.orders (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  user_email text,
  user_name text,
  items jsonb not null,
  address jsonb not null,
  payment jsonb not null,
  totals jsonb not null,
  status text not null default 'Placed',
  timeline jsonb not null default '[]',
  created_at timestamptz not null default now()
);

create table if not exists public.subscribers (
  email text primary key,
  created_at timestamptz not null default now()
);

-- Cart and wishlist persist in the browser (localStorage) so guests keep them too.

-- ---------- helpers ----------
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
$$;

-- Create a profile automatically when someone signs up.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, name, email)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)), new.email)
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Customers may not promote themselves to admin.
create or replace function public.protect_role() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.role is distinct from old.role and not public.is_admin() then
    new.role := old.role;
  end if;
  return new;
end $$;
drop trigger if exists protect_role on public.profiles;
create trigger protect_role before update on public.profiles for each row execute function public.protect_role();

-- Decrease stock after an order (called by the app after inserting an order).
create or replace function public.decrement_stock(items jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare it jsonb;
begin
  for it in select * from jsonb_array_elements(items) loop
    update public.products
      set stock = greatest(0, stock - (it->>'qty')::int), sold = sold + (it->>'qty')::int
      where id = it->>'id';
  end loop;
end $$;

-- ---------- row level security ----------
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.coupons enable row level security;
alter table public.orders enable row level security;
alter table public.subscribers enable row level security;

create policy "profiles: read own or admin" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "profiles: update own or admin" on public.profiles for update using (id = auth.uid() or public.is_admin());

create policy "categories: public read" on public.categories for select using (true);
create policy "categories: admin write" on public.categories for all using (public.is_admin()) with check (public.is_admin());

create policy "products: public read" on public.products for select using (true);
create policy "products: admin write" on public.products for all using (public.is_admin()) with check (public.is_admin());

create policy "coupons: public read active" on public.coupons for select using (active or public.is_admin());
create policy "coupons: admin write" on public.coupons for all using (public.is_admin()) with check (public.is_admin());

create policy "orders: read own or admin" on public.orders for select using (user_id = auth.uid() or public.is_admin());
create policy "orders: create own" on public.orders for insert with check (user_id = auth.uid());
create policy "orders: admin or owner cancel" on public.orders for update using (public.is_admin() or user_id = auth.uid());

create policy "subscribers: anyone can join" on public.subscribers for insert with check (true);
create policy "subscribers: admin read" on public.subscribers for select using (public.is_admin());

-- After you sign up in the app, make yourself an admin:
-- update public.profiles set role = 'admin' where email = 'you@example.com';
