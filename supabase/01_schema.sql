-- بلو تريد BlueTrade — الجداول والصلاحيات وتخزين الصور
-- شغّل الملف ده في Supabase ← SQL Editor ← New query ← Run

create extension if not exists "pgcrypto";

-- ===== الجداول =====
create table if not exists public.brands (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null,
  logo_url text,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  brand_id uuid not null references public.brands(id) on delete restrict,
  category_id uuid references public.categories(id) on delete set null,
  name text not null,
  weight_text text not null default '',
  stock int not null default 0,
  price_egp numeric(12,2),
  coverage_m2_per_unit numeric(10,2),
  notes text not null default '',
  video_url text not null default '',
  datasheet_url text not null default '',
  is_active boolean not null default true,
  image_urls text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint products_coverage_positive check (coverage_m2_per_unit is null or coverage_m2_per_unit > 0),
  constraint products_price_non_negative check (price_egp is null or price_egp >= 0)
);

create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.settings (
  id int primary key default 1 check (id = 1),
  store_name text not null default 'بلو تريد BlueTrade',
  whatsapp_orders text not null default '201035502772',
  whatsapp_support text not null default ''
);

insert into public.settings (id) values (1) on conflict (id) do nothing;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  customer_phone text not null,
  customer_address text not null default '',
  notes text not null default '',
  items jsonb not null default '[]'::jsonb,
  total_egp numeric(12,2) not null default 0,
  status text not null default 'new' check (status in ('new','confirmed','delivered','cancelled')),
  created_at timestamptz not null default now()
);

create index if not exists orders_created_at_idx on public.orders (created_at desc);
create index if not exists products_brand_idx on public.products (brand_id);

-- ===== تحديث updated_at =====
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists products_touch_updated_at on public.products;
create trigger products_touch_updated_at
before update on public.products
for each row execute function public.touch_updated_at();

-- ===== هل المستخدم الحالي أدمن؟ =====
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins a where a.user_id = auth.uid());
$$;

-- ===== الصلاحيات (RLS) =====
alter table public.brands enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.settings enable row level security;
alter table public.admins enable row level security;

-- الشركات: العميل يشوف المفعّلة بس
drop policy if exists brands_public_read on public.brands;
create policy brands_public_read on public.brands
  for select to anon, authenticated using (is_active = true);

drop policy if exists brands_admin_all on public.brands;
create policy brands_admin_all on public.brands
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- الأقسام: قراءة للكل، تعديل للأدمن
drop policy if exists categories_public_read on public.categories;
create policy categories_public_read on public.categories
  for select to anon, authenticated using (true);

drop policy if exists categories_admin_all on public.categories;
create policy categories_admin_all on public.categories
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- المنتجات: العميل يشوف اللي له سعر، وظاهر، وشركته مفعّلة (القاعدة في قاعدة البيانات نفسها)
drop policy if exists products_public_read on public.products;
create policy products_public_read on public.products
  for select to anon, authenticated
  using (
    is_active = true
    and price_egp is not null
    and price_egp > 0
    and exists (
      select 1 from public.brands b
      where b.id = products.brand_id and b.is_active = true
    )
  );

drop policy if exists products_admin_all on public.products;
create policy products_admin_all on public.products
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- الإعدادات: قراءة للكل (المتجر محتاج اسمه ورقم واتساب)، تعديل للأدمن
drop policy if exists settings_public_read on public.settings;
create policy settings_public_read on public.settings
  for select to anon, authenticated using (true);

drop policy if exists settings_admin_write on public.settings;
create policy settings_admin_write on public.settings
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- الطلبات: العميل بيضيف بس، والقراءة والتعديل للأدمن
drop policy if exists orders_public_insert on public.orders;
create policy orders_public_insert on public.orders
  for insert to anon, authenticated with check (true);

drop policy if exists orders_admin_read on public.orders;
create policy orders_admin_read on public.orders
  for select to authenticated using (public.is_admin());

drop policy if exists orders_admin_update on public.orders;
create policy orders_admin_update on public.orders
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- الأدمنز: كل واحد يشوف صفه بس
drop policy if exists admins_self_read on public.admins;
create policy admins_self_read on public.admins
  for select to authenticated using (user_id = auth.uid());

-- ===== تخزين الصور =====
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists product_images_public_read on storage.objects;
create policy product_images_public_read on storage.objects
  for select to anon, authenticated using (bucket_id = 'product-images');

drop policy if exists product_images_admin_write on storage.objects;
create policy product_images_admin_write on storage.objects
  for insert to authenticated with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists product_images_admin_update on storage.objects;
create policy product_images_admin_update on storage.objects
  for update to authenticated using (bucket_id = 'product-images' and public.is_admin());

drop policy if exists product_images_admin_delete on storage.objects;
create policy product_images_admin_delete on storage.objects
  for delete to authenticated using (bucket_id = 'product-images' and public.is_admin());
