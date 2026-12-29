-- Migration 2: Add trizahmbuti@gmail.com admin, site_settings, and quote email tracking

-- 1. Seed trizahmbuti@gmail.com in admin_users
insert into public.admin_users (email, role)
values ('trizahmbuti@gmail.com', 'superadmin')
on conflict (email) do nothing;

-- 2. Dynamic Site & Notification Settings (configurable in Admin Dashboard)
create table if not exists public.site_settings (
  id text primary key default 'default',
  notification_email text not null default 'trizahmbuti@gmail.com',
  contact_phone text not null default '0723322280',
  head_branch text not null default 'Nakuru',
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;

drop policy if exists "Public can read site settings" on public.site_settings;
create policy "Public can read site settings"
  on public.site_settings
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can update site settings" on public.site_settings;
create policy "Admins can update site settings"
  on public.site_settings
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can insert site settings" on public.site_settings;
create policy "Admins can insert site settings"
  on public.site_settings
  for insert
  to authenticated
  with check (public.is_admin());

insert into public.site_settings (id, notification_email, contact_phone, head_branch)
values ('default', 'trizahmbuti@gmail.com', '0723322280', 'Nakuru')
on conflict (id) do update
set notification_email = excluded.notification_email,
    contact_phone = excluded.contact_phone,
    head_branch = excluded.head_branch;

-- 3. Add customer_email and email dispatch status columns to quote_requests
alter table public.quote_requests
  add column if not exists customer_email text not null default '',
  add column if not exists email_status text not null default 'pending',
  add column if not exists notified_email text not null default '';
