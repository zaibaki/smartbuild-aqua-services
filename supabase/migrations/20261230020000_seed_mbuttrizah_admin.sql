-- Migration 3: Seed mbuttrizah@gmail.com as admin
insert into public.admin_users (email, role)
values ('mbuttrizah@gmail.com', 'superadmin')
on conflict (email) do nothing;
