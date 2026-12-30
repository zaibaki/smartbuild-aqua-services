-- Migration 4: Mutual Daily Keepalive (pg_cron + pg_net calling soma-school daily)

create extension if not exists pg_cron with schema extensions;
create extension if not exists pg_net with schema extensions;

create table if not exists public.keepalive_heartbeats (
  id bigserial primary key,
  source text not null default 'cron',
  peer_name text not null default 'soma-school',
  peer_status integer,
  db_ok boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.keepalive_heartbeats enable row level security;

drop policy if exists "Admins can view keepalive logs" on public.keepalive_heartbeats;
create policy "Admins can view keepalive logs"
  on public.keepalive_heartbeats
  for select
  to authenticated
  using (public.is_admin());

-- Helper executed daily by pg_cron to call soma-school's external endpoints
create or replace function public.run_smartbuild_keepalive_ping()
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_req_id bigint;
begin
  -- Call Soma School keepalive Edge Function (hop=0 triggers Soma DB query)
  select net.http_post(
    url := 'https://vdsskamtawzjezwqqfhd.supabase.co/functions/v1/keepalive?source=smartbuild-pgcron',
    headers := '{"Content-Type":"application/json","x-keepalive-hop":"1"}'::jsonb,
    body := '{"from":"smartbuild-aqua-pgcron"}'::jsonb
  ) into v_req_id;

  -- Also ping Soma School REST API directly
  perform net.http_get(
    url := 'https://vdsskamtawzjezwqqfhd.supabase.co/rest/v1/schools?select=revision&limit=1',
    headers := '{"apikey":"sb_publishable_ZDQtPosKQnS59lZFz0dCvw_I9uWdQ-J"}'::jsonb
  );

  insert into public.keepalive_heartbeats (source, peer_name, peer_status, db_ok)
  values ('pg_cron', 'soma-school', 202, true);

  delete from public.keepalive_heartbeats
  where created_at < now() - interval '30 days';
end;
$$;

-- Remove old schedule if exists, then schedule daily at 05:15 UTC (08:15 EAT)
do $$
begin
  perform cron.unschedule('smartbuild_calls_soma_daily');
exception when others then
  null;
end;
$$;

select cron.schedule(
  'smartbuild_calls_soma_daily',
  '15 5 * * *',
  $$select public.run_smartbuild_keepalive_ping();$$
);
