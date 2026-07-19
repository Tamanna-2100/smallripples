-- Run this file in Supabase SQL editor.
-- Replace master email placeholders before execution.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  role text not null default 'user' check (role in ('user','master')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.handle_new_user_profile()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into public.profiles(id, email, role)
  values (new.id, new.email, 'user')
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user_profile();

-- Set your master account role manually after sign-up:
-- update public.profiles set role = 'master' where email = 'your_admin_email@example.com';

create or replace function public.is_master(user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = user_id and p.role = 'master'
  );
$$;

create table if not exists public.proof_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  ngo_id text not null,
  proof_url text,
  storage_path text,
  file_name text not null,
  status text not null default 'pending_approval' check (status in ('pending_approval','approved','rejected')),
  proof_deleted boolean not null default false,
  reviewer_user_id uuid references auth.users(id),
  created_at timestamptz not null default now(),
  approved_at timestamptz
);

create table if not exists public.monthly_goodie_sets (
  id uuid primary key default gen_random_uuid(),
  month_key date not null unique,
  donation_card_pdf_path text not null,
  recipe_card_pdf_path text not null,
  created_by_user_id uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.goodie_deliveries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  goodie_set_id uuid not null references public.monthly_goodie_sets(id) on delete cascade,
  status text not null default 'available' check (status in ('available','claimed')),
  created_at timestamptz not null default now(),
  viewed_at timestamptz,
  unique(user_id, goodie_set_id)
);

alter table public.profiles enable row level security;
alter table public.proof_submissions enable row level security;
alter table public.monthly_goodie_sets enable row level security;
alter table public.goodie_deliveries enable row level security;

-- Profiles policies
create policy "users can read own profile"
on public.profiles
for select
to authenticated
using (auth.uid() = id);

create policy "masters can read all profiles"
on public.profiles
for select
to authenticated
using (public.is_master(auth.uid()));

create policy "users can update own profile"
on public.profiles
for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

-- Proof submission policies
create policy "users insert own proof"
on public.proof_submissions
for insert
to authenticated
with check (auth.uid() = user_id);

create policy "users read own proof"
on public.proof_submissions
for select
to authenticated
using (auth.uid() = user_id);

create policy "masters read all proofs"
on public.proof_submissions
for select
to authenticated
using (public.is_master(auth.uid()));

create policy "masters update proofs"
on public.proof_submissions
for update
to authenticated
using (public.is_master(auth.uid()))
with check (public.is_master(auth.uid()));

-- Goodie set policies
create policy "masters manage goodie sets"
on public.monthly_goodie_sets
for all
to authenticated
using (public.is_master(auth.uid()))
with check (public.is_master(auth.uid()));

create policy "users can read goodie sets"
on public.monthly_goodie_sets
for select
to authenticated
using (true);

-- Delivery policies
create policy "masters manage deliveries"
on public.goodie_deliveries
for all
to authenticated
using (public.is_master(auth.uid()))
with check (public.is_master(auth.uid()));

create policy "users read own deliveries"
on public.goodie_deliveries
for select
to authenticated
using (auth.uid() = user_id);

-- Buckets (run once if they do not exist)
insert into storage.buckets (id, name, public)
values ('proofs', 'proofs', false)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('goodies', 'goodies', false)
on conflict (id) do nothing;

-- Users upload and read only own proof files.
create policy "users upload own proofs"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'proofs'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "users read own proofs"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'proofs'
  and (storage.foldername(name))[1] = auth.uid()::text
);

-- Goodies should only be read through signed URLs issued by server.
-- No direct storage select policy for goodies bucket is added.
