-- EDU LIBRARY database setup for Supabase
-- Run this entire file in Supabase Dashboard > SQL Editor.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'student' check (role in ('student','admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.resources (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  grade integer not null check (grade between 1 and 13),
  subject text not null,
  resource_type text not null check (resource_type in ('Notes','Past Paper','Model Paper','Answer Scheme')),
  year integer check (year is null or year between 1950 and 2100),
  language text not null default 'si' check (language in ('si','en','ta')),
  file_path text not null,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists resources_filter_idx
on public.resources (is_published, grade, subject, resource_type, created_at desc);

alter table public.profiles enable row level security;
alter table public.resources enable row level security;

-- Profile records are created automatically for newly registered accounts.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, role) values (new.id, 'student')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

-- Users can read only their own profile. Admin role is assigned manually in SQL.
create policy "Users read own profile" on public.profiles
for select to authenticated using (auth.uid() = id);

-- Public can read published resources; only admins can create/update/delete.
create policy "Public read published resources" on public.resources
for select to anon, authenticated using (is_published = true);

create policy "Admins insert resources" on public.resources
for insert to authenticated
with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

create policy "Admins update resources" on public.resources
for update to authenticated
using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

create policy "Admins delete resources" on public.resources
for delete to authenticated
using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

-- Storage bucket is private: the site creates short-lived signed URLs for downloads.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('study-files', 'study-files', false, 20971520, array['application/pdf'])
on conflict (id) do update set public = false, file_size_limit = 20971520, allowed_mime_types = array['application/pdf'];

create policy "Admins upload study PDFs" on storage.objects
for insert to authenticated
with check (bucket_id = 'study-files' and exists (
  select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
));

create policy "Admins delete study PDFs" on storage.objects
for delete to authenticated
using (bucket_id = 'study-files' and exists (
  select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
));

create policy "Admins read study PDFs" on storage.objects
for select to authenticated
using (bucket_id = 'study-files' and exists (
  select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
));

-- Allow visitors to request signed URLs for PDFs. The bucket remains private;
-- the application issues time-limited links only for published resources.
create policy "Visitors can request signed study PDF URLs" on storage.objects
for select to anon, authenticated
using (bucket_id = 'study-files');

