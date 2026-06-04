create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'tenant' check (role in ('tenant', 'landlord', 'admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.properties (
  id uuid primary key default gen_random_uuid(),
  landlord_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text,
  rent numeric(12, 2) not null check (rent >= 0),
  deposit numeric(12, 2) not null default 0 check (deposit >= 0),
  campus text,
  location text not null,
  latitude double precision,
  longitude double precision,
  image_urls text[] not null default '{}',
  status text not null default 'available' check (status in ('available', 'booked', 'hidden')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  landlord_id uuid not null references auth.users(id) on delete cascade,
  tenant_name text not null,
  tenant_email text not null,
  tenant_phone text not null,
  message text,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'rejected', 'cancelled')),
  created_at timestamptz not null default now()
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid references public.bookings(id) on delete set null,
  payer_name text,
  payer_phone text not null,
  amount numeric(12, 2) not null check (amount >= 0),
  mpesa_code text not null unique,
  status text not null default 'submitted' check (status in ('submitted', 'verified', 'rejected')),
  created_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, role)
  values (new.id, new.raw_user_meta_data ->> 'full_name', 'landlord')
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists properties_set_updated_at on public.properties;
create trigger properties_set_updated_at
before update on public.properties
for each row execute function public.set_updated_at();

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.properties enable row level security;
alter table public.bookings enable row level security;
alter table public.payments enable row level security;

drop policy if exists "profiles read own" on public.profiles;
create policy "profiles read own"
on public.profiles for select
using (auth.uid() = id);

drop policy if exists "profiles insert own" on public.profiles;
create policy "profiles insert own"
on public.profiles for insert
with check (auth.uid() = id);

drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own"
on public.profiles for update
using (auth.uid() = id)
with check (auth.uid() = id);

drop policy if exists "public read available properties" on public.properties;
create policy "public read available properties"
on public.properties for select
using (status = 'available' or landlord_id = auth.uid());

drop policy if exists "landlords insert properties" on public.properties;
create policy "landlords insert properties"
on public.properties for insert
with check (auth.uid() = landlord_id);

drop policy if exists "landlords update own properties" on public.properties;
create policy "landlords update own properties"
on public.properties for update
using (auth.uid() = landlord_id)
with check (auth.uid() = landlord_id);

drop policy if exists "landlords delete own properties" on public.properties;
create policy "landlords delete own properties"
on public.properties for delete
using (auth.uid() = landlord_id);

drop policy if exists "tenants create bookings" on public.bookings;
create policy "tenants create bookings"
on public.bookings for insert
with check (
  exists (
    select 1
    from public.properties p
    where p.id = bookings.property_id
      and p.landlord_id = bookings.landlord_id
      and p.status = 'available'
  )
);

drop policy if exists "tenants and landlords read bookings" on public.bookings;
create policy "tenants and landlords read bookings"
on public.bookings for select
using (landlord_id = auth.uid() or tenant_email = current_setting('request.jwt.claims', true)::jsonb ->> 'email');

drop policy if exists "public submit payments" on public.payments;
create policy "public submit payments"
on public.payments for insert
with check (true);

drop policy if exists "landlords read booking payments" on public.payments;
create policy "landlords read booking payments"
on public.payments for select
using (
  exists (
    select 1
    from public.bookings b
    where b.id = payments.booking_id
      and b.landlord_id = auth.uid()
  )
);

insert into storage.buckets (id, name, public)
values ('property-images', 'property-images', true)
on conflict (id) do update set public = excluded.public;

drop policy if exists "public read property images" on storage.objects;
create policy "public read property images"
on storage.objects for select
using (bucket_id = 'property-images');

drop policy if exists "landlords upload property images" on storage.objects;
create policy "landlords upload property images"
on storage.objects for insert
with check (bucket_id = 'property-images' and auth.uid()::text = split_part(name, '/', 1));

drop policy if exists "landlords update property images" on storage.objects;
create policy "landlords update property images"
on storage.objects for update
using (bucket_id = 'property-images' and auth.uid()::text = split_part(name, '/', 1));

drop policy if exists "landlords delete property images" on storage.objects;
create policy "landlords delete property images"
on storage.objects for delete
using (bucket_id = 'property-images' and auth.uid()::text = split_part(name, '/', 1));
