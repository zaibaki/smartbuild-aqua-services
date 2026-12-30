-- Migration 5: Seed officialforrichardk@gmail.com as admin
insert into public.admin_users (email, role)
values ('officialforrichardk@gmail.com', 'superadmin')
on conflict (email) do nothing;
