create extension if not exists "pgcrypto";

create type public.app_role as enum ('asesor', 'gerente');
create type public.quote_status as enum ('pendiente', 'en seguimiento', 'aprobada');

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  role public.app_role not null default 'asesor',
  phone text,
  branch_name text not null default 'Sede Roosevelt',
  created_at timestamptz not null default now()
);

create table if not exists public.quotes (
  id uuid primary key default gen_random_uuid(),
  quote_number bigint generated always as identity unique,
  client_name text not null,
  document_number text not null,
  phone text not null,
  email text,
  vehicle_make text not null,
  vehicle_model text not null,
  plate text not null,
  color text,
  source text not null,
  payment_method text not null,
  branch_name text not null,
  advisor_id uuid not null references public.profiles (id),
  advisor_name text not null,
  promised_days integer not null default 1,
  status public.quote_status not null default 'pendiente',
  progress integer not null default 15 check (progress between 0 and 100),
  total_amount integer not null default 0,
  observations text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.quote_items (
  id uuid primary key default gen_random_uuid(),
  quote_id uuid not null references public.quotes (id) on delete cascade,
  part_name text not null,
  side text not null,
  process_type text not null,
  sheet_metal_amount integer not null default 0,
  paint_amount integer not null default 0,
  total_amount integer not null default 0,
  is_selected boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.quote_addons (
  id uuid primary key default gen_random_uuid(),
  quote_id uuid not null references public.quotes (id) on delete cascade,
  label text not null,
  price integer not null default 0,
  note text,
  created_at timestamptz not null default now()
);

create table if not exists public.quote_photos (
  id uuid primary key default gen_random_uuid(),
  quote_id uuid not null references public.quotes (id) on delete cascade,
  image_path text not null,
  part_name text,
  created_at timestamptz not null default now()
);

create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_quotes_updated_at on public.quotes;
create trigger set_quotes_updated_at
before update on public.quotes
for each row
execute function public.handle_updated_at();

alter table public.profiles enable row level security;
alter table public.quotes enable row level security;
alter table public.quote_items enable row level security;
alter table public.quote_addons enable row level security;
alter table public.quote_photos enable row level security;

create or replace function public.current_app_role()
returns public.app_role
language sql
stable
as $$
  select role
  from public.profiles
  where id = auth.uid()
$$;

create policy "profiles: own profile or manager"
on public.profiles
for select
to authenticated
using (
  auth.uid() = id
  or public.current_app_role() = 'gerente'
);

create policy "quotes: advisors see own, managers see all"
on public.quotes
for select
to authenticated
using (
  advisor_id = auth.uid()
  or public.current_app_role() = 'gerente'
);

create policy "quotes: advisors insert own, managers insert"
on public.quotes
for insert
to authenticated
with check (
  advisor_id = auth.uid()
  or public.current_app_role() = 'gerente'
);

create policy "quotes: advisors update own, managers update all"
on public.quotes
for update
to authenticated
using (
  advisor_id = auth.uid()
  or public.current_app_role() = 'gerente'
)
with check (
  advisor_id = auth.uid()
  or public.current_app_role() = 'gerente'
);

create policy "quote items: linked quote access"
on public.quote_items
for all
to authenticated
using (
  exists (
    select 1
    from public.quotes q
    where q.id = quote_items.quote_id
      and (q.advisor_id = auth.uid() or public.current_app_role() = 'gerente')
  )
)
with check (
  exists (
    select 1
    from public.quotes q
    where q.id = quote_items.quote_id
      and (q.advisor_id = auth.uid() or public.current_app_role() = 'gerente')
  )
);

create policy "quote addons: linked quote access"
on public.quote_addons
for all
to authenticated
using (
  exists (
    select 1
    from public.quotes q
    where q.id = quote_addons.quote_id
      and (q.advisor_id = auth.uid() or public.current_app_role() = 'gerente')
  )
)
with check (
  exists (
    select 1
    from public.quotes q
    where q.id = quote_addons.quote_id
      and (q.advisor_id = auth.uid() or public.current_app_role() = 'gerente')
  )
);

create policy "quote photos: linked quote access"
on public.quote_photos
for all
to authenticated
using (
  exists (
    select 1
    from public.quotes q
    where q.id = quote_photos.quote_id
      and (q.advisor_id = auth.uid() or public.current_app_role() = 'gerente')
  )
)
with check (
  exists (
    select 1
    from public.quotes q
    where q.id = quote_photos.quote_id
      and (q.advisor_id = auth.uid() or public.current_app_role() = 'gerente')
  )
);
