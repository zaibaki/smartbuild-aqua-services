-- Smartbuild Aqua Services Kenya — Full E-Commerce & Admin Schema

-- 1. Admin Allowlist Table
create table if not exists public.admin_users (
  email text primary key,
  role text not null default 'admin',
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

-- Helper to check if authenticated user is a registered admin
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

create policy "Admins can view admin list"
  on public.admin_users
  for select
  to authenticated
  using (public.is_admin());

-- 2. Products Table (Preloaded with the 3 Kenyan Plumbing Equipment items, fully editable)
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  sku text unique not null,
  name text not null,
  category text not null,
  price_kes integer not null check (price_kes >= 0),
  unit text not null default 'Per unit',
  short_desc text not null,
  specs jsonb not null default '[]'::jsonb,
  image_url text not null,
  stock_qty integer not null default 20 check (stock_qty >= 0),
  is_active boolean not null default true,
  sort_order integer not null default 10,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.touch_updated_at();

alter table public.products enable row level security;

create policy "Public can read active products"
  on public.products
  for select
  to anon, authenticated
  using (is_active = true or public.is_admin());

create policy "Admins can insert products"
  on public.products
  for insert
  to authenticated
  with check (public.is_admin());

create policy "Admins can update products"
  on public.products
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can delete products"
  on public.products
  for delete
  to authenticated
  using (public.is_admin());

-- 3. Orders Table
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_ref text unique not null,
  customer_name text not null,
  customer_phone text not null,
  county text not null,
  delivery_address text not null,
  include_install boolean not null default false,
  items jsonb not null,
  subtotal_kes integer not null check (subtotal_kes >= 0),
  install_fee_kes integer not null default 0 check (install_fee_kes >= 0),
  total_kes integer not null check (total_kes >= 0),
  payment_method text not null default 'M-Pesa / Pay on Dispatch',
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'dispatched', 'completed', 'cancelled')),
  created_at timestamptz not null default now()
);

alter table public.orders enable row level security;

create policy "Admins can view all orders"
  on public.orders
  for select
  to authenticated
  using (public.is_admin());

create policy "Admins can update orders"
  on public.orders
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can delete orders"
  on public.orders
  for delete
  to authenticated
  using (public.is_admin());

-- Secure RPC to place order atomically using authoritative DB prices & decrement stock
create or replace function public.place_shop_order(
  p_customer_name text,
  p_customer_phone text,
  p_county text,
  p_delivery_address text,
  p_include_install boolean,
  p_payment_method text,
  p_items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_item jsonb;
  v_prod record;
  v_qty integer;
  v_subtotal integer := 0;
  v_install_fee integer := 0;
  v_total integer := 0;
  v_line_items jsonb := '[]'::jsonb;
  v_order_ref text;
begin
  if p_items is null or jsonb_array_length(p_items) = 0 then
    raise exception 'Order must include at least one item';
  end if;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := greatest(1, coalesce((v_item ->> 'quantity')::integer, 1));

    select id, sku, name, price_kes, stock_qty, is_active
    into v_prod
    from public.products
    where id = (v_item ->> 'product_id')::uuid
    for update;

    if not found or not v_prod.is_active then
      raise exception 'Product not available';
    end if;

    if v_prod.stock_qty < v_qty then
      raise exception 'Insufficient stock for % (available: %)', v_prod.name, v_prod.stock_qty;
    end if;

    update public.products
    set stock_qty = stock_qty - v_qty
    where id = v_prod.id;

    v_subtotal := v_subtotal + (v_prod.price_kes * v_qty);
    v_line_items := v_line_items || jsonb_build_object(
      'product_id', v_prod.id,
      'sku', v_prod.sku,
      'name', v_prod.name,
      'price_kes', v_prod.price_kes,
      'quantity', v_qty
    );
  end loop;

  if p_include_install then
    v_install_fee := 8500;
  end if;

  v_total := v_subtotal + v_install_fee;
  v_order_ref := 'SBA-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));

  insert into public.orders (
    order_ref,
    customer_name,
    customer_phone,
    county,
    delivery_address,
    include_install,
    items,
    subtotal_kes,
    install_fee_kes,
    total_kes,
    payment_method
  ) values (
    v_order_ref,
    trim(p_customer_name),
    trim(p_customer_phone),
    trim(p_county),
    trim(p_delivery_address),
    p_include_install,
    v_line_items,
    v_subtotal,
    v_install_fee,
    v_total,
    coalesce(nullif(trim(p_payment_method), ''), 'M-Pesa / Pay on Dispatch')
  );

  return jsonb_build_object(
    'order_ref', v_order_ref,
    'subtotal_kes', v_subtotal,
    'install_fee_kes', v_install_fee,
    'total_kes', v_total
  );
end;
$$;

grant execute on function public.place_shop_order(text, text, text, text, boolean, text, jsonb) to anon, authenticated;

-- 4. Borehole & Survey Quote Requests Table
create table if not exists public.quote_requests (
  id uuid primary key default gen_random_uuid(),
  service text not null,
  customer_name text not null,
  customer_phone text not null,
  county text not null,
  area text not null,
  status text not null default 'new' check (status in ('new', 'contacted', 'scheduled', 'archived')),
  created_at timestamptz not null default now()
);

alter table public.quote_requests enable row level security;

create policy "Anyone can submit quote requests"
  on public.quote_requests
  for insert
  to anon, authenticated
  with check (true);

create policy "Admins can read quote requests"
  on public.quote_requests
  for select
  to authenticated
  using (public.is_admin());

create policy "Admins can update quote requests"
  on public.quote_requests
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 5. Storage Bucket for Shop Product Images (Public Read, Admin Write)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'shop-images',
  'shop-images',
  true,
  5242880,
  array['image/webp', 'image/jpeg', 'image/png']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create policy "Public can read shop images"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'shop-images');

create policy "Admins can upload shop images"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'shop-images' and public.is_admin());

create policy "Admins can update shop images"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'shop-images' and public.is_admin());

create policy "Admins can delete shop images"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'shop-images' and public.is_admin());

-- 6. Seed Default Admin + Preload the 3 Kenyan Plumbing Equipment Samples
insert into public.admin_users (email, role)
values ('admin@smartbuildaqua.co.ke', 'superadmin')
on conflict (email) do nothing;

insert into public.products (sku, name, category, price_kes, unit, short_desc, specs, image_url, stock_qty, is_active, sort_order)
values
  (
    'SBA-PMP-150',
    '1.5HP Submersible Borehole Pump',
    'Pumps',
    58500,
    'Complete with control box',
    'Standard 4-inch stainless steel borehole water pump built for 80m–145m domestic and farm wells across Kenya.',
    '[{"label":"Max Head","value":"145 Meters"},{"label":"Flow Rate","value":"6,200 L/hr"},{"label":"Outlet","value":"1.5\" Brass"},{"label":"Warranty","value":"24 Months"}]'::jsonb,
    '/shop/submersible-pump.jpg',
    18,
    true,
    1
  ),
  (
    'SBA-HDP-50P',
    'PN16 HDPE Water Pipe Roll (50mm × 100m)',
    'Pipes',
    29000,
    'Per 100m coil + 2 couplers',
    'Heavy-duty black PE100 high-pressure water supply roll for borehole-to-tank lines, estates, and farm irrigation.',
    '[{"label":"Diameter","value":"50mm (1.5\")"},{"label":"Pressure","value":"PN16 (16 Bar)"},{"label":"Length","value":"100 Meters"},{"label":"Grade","value":"PE100 Virgin"}]'::jsonb,
    '/shop/hdpe-pipeline-roll.jpg',
    24,
    true,
    2
  ),
  (
    'SBA-VLV-BR4',
    'Brass Gate Valve, Check Valve & Gauge Kit',
    'Valves & Fittings',
    6800,
    'Per 4-piece wellhead kit',
    'Everyday forged brass plumbing control set with isolation gate valve, non-return check valve, elbow, and pressure gauge.',
    '[{"label":"Thread","value":"1.5\" Standard"},{"label":"Material","value":"Forged Brass"},{"label":"Pressure","value":"Up to 20 Bar"},{"label":"Gauge","value":"0–16 Bar"}]'::jsonb,
    '/shop/brass-valves-kit.jpg',
    45,
    true,
    3
  )
on conflict (sku) do nothing;
