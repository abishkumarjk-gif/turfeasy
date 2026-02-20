create table if not exists public.turfs (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  location text not null,
  region text not null,
  price_per_hour integer not null,
  rating numeric(2,1) not null default 5.0,
  image text not null,
  amenities jsonb not null default '[]'::jsonb,
  slots jsonb not null default '[]'::jsonb,
  lat double precision not null,
  lng double precision not null,
  sports jsonb not null default '[]'::jsonb,
  demand_level text not null default 'Medium',
  peak_price integer,
  reviews jsonb,
  weather jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.bookings (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  turf_id text not null,
  turf_name text not null,
  slot_time text not null,
  booking_date text not null,
  amount integer not null,
  status text not null default 'confirmed',
  created_at timestamptz not null default now()
);

alter table public.turfs enable row level security;
alter table public.bookings enable row level security;

create policy if not exists "Turfs readable by everyone"
on public.turfs for select
using (true);

create policy if not exists "Turfs insert by authenticated users"
on public.turfs for insert
with check (auth.role() = 'authenticated');

drop policy if exists "Turfs delete by configured admin email" on public.turfs;
drop policy if exists "Turfs delete by admin role" on public.turfs;

create policy "Turfs delete by admin role"
on public.turfs for delete
using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy if not exists "Users can read own bookings"
on public.bookings for select
using (auth.uid() = user_id);

create policy if not exists "Users can insert own bookings"
on public.bookings for insert
with check (auth.uid() = user_id);
