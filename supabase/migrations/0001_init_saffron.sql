-- Saffron Phase 2: Initial Postgres + PostGIS Schema
-- Run in Supabase SQL Editor or via `supabase db push`.

create extension if not exists pgcrypto;
create extension if not exists postgis;

-- Enums
do $$ begin
  create type public.user_role as enum ('donor', 'volunteer', 'recipient', 'hub', 'admin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.food_category as enum ('cooked', 'sealed', 'produce', 'high_risk');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.rescue_stage as enum (
    'draft',
    'posted',
    'matched',
    'picked_up',
    'at_hub',
    'completed',
    'flagged',
    'expired'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.match_status as enum ('accepted', 'picked_up', 'handed_over', 'released');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.reservation_status as enum ('reserved', 'collected', 'cancelled', 'expired');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.report_status as enum ('open', 'reviewing', 'resolved', 'dismissed');
exception when duplicate_object then null; end $$;

-- Generic updated_at trigger helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. Profiles (1:1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role public.user_role not null default 'volunteer',
  phone text unique,
  name text not null default '',
  area text not null default 'Moratuwa',
  language text not null default 'en' check (language in ('en', 'si', 'ta')),
  trust_level smallint not null default 1 check (trust_level between 1 and 5),
  clean_handovers integer not null default 0 check (clean_handovers >= 0),
  streak_weeks integer not null default 0 check (streak_weeks >= 0),
  grace_days_left smallint not null default 1 check (grace_days_left >= 0),
  bag_capacity integer not null default 10 check (bag_capacity between 1 and 100),
  safety_lesson_completed_at timestamptz,
  approx_location geography(point, 4326),
  exact_location geography(point, 4326),
  verified boolean not null default false,
  consent_accepted_at timestamptz,
  last_active_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create index if not exists idx_profiles_role on public.profiles(role);
create index if not exists idx_profiles_approx_loc on public.profiles using gist(approx_location);

-- 2. Trusted Community Hubs (Sevana Hall, Lake Rd Hall, etc.)
create table if not exists public.hubs (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  area text not null default 'Moratuwa',
  address text not null,
  keeper_id uuid references public.profiles(id) on delete set null,
  location geography(point, 4326) not null,
  open_from time not null default '19:30',
  open_until time not null default '21:15',
  capacity_portions integer not null default 60 check (capacity_portions > 0),
  verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists hubs_set_updated_at on public.hubs;
create trigger hubs_set_updated_at
  before update on public.hubs
  for each row execute function public.set_updated_at();

create index if not exists idx_hubs_location on public.hubs using gist(location);
create index if not exists idx_hubs_keeper on public.hubs(keeper_id);

-- 3. Surplus Food Listings (one active Rescue Window per listing)
create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  donor_id uuid not null references public.profiles(id) on delete restrict,
  hub_id uuid not null references public.hubs(id) on delete restrict,
  title text not null,
  title_si text not null default '',
  title_ta text not null default '',
  category public.food_category not null,
  portions_total integer not null check (portions_total > 0 and portions_total <= 200),
  portions_remaining integer not null check (portions_remaining >= 0 and portions_remaining <= portions_total),
  weight_kg numeric(6, 2) not null check (weight_kg > 0),
  dietary text[] not null default '{}',
  photo_path text,
  prepared_at timestamptz not null,
  eat_by_at timestamptz not null,
  eat_by_rule_text text not null,
  handover_deadline timestamptz not null,
  pickup_window_start timestamptz not null,
  stage public.rescue_stage not null default 'posted',
  donor_checklist_ok boolean not null default false,
  pickup_pin_hash text not null,
  exact_pickup_address text not null,
  approx_location geography(point, 4326) not null,
  exact_location geography(point, 4326) not null,
  flagged_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists listings_set_updated_at on public.listings;
create trigger listings_set_updated_at
  before update on public.listings
  for each row execute function public.set_updated_at();

create index if not exists idx_listings_stage_deadline on public.listings(stage, handover_deadline);
create index if not exists idx_listings_donor on public.listings(donor_id);
create index if not exists idx_listings_hub on public.listings(hub_id);
create index if not exists idx_listings_approx_loc on public.listings using gist(approx_location);

-- 4. Volunteer Matches
create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  volunteer_id uuid not null references public.profiles(id) on delete restrict,
  score integer not null default 0 check (score between 0 and 100),
  reasons text[] not null default '{}',
  used_fallback boolean not null default false,
  status public.match_status not null default 'accepted',
  proof_photo_path text,
  accepted_at timestamptz not null default now(),
  picked_up_at timestamptz,
  handed_over_at timestamptz,
  released_at timestamptz,
  hub_checklist_packed boolean,
  hub_checklist_matches boolean,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists matches_set_updated_at on public.matches;
create trigger matches_set_updated_at
  before update on public.matches
  for each row execute function public.set_updated_at();

-- Guarantee at most ONE active (non-released) volunteer match per listing
create unique index if not exists idx_matches_one_active_per_listing
  on public.matches(listing_id)
  where status in ('accepted', 'picked_up', 'handed_over');

create index if not exists idx_matches_volunteer on public.matches(volunteer_id, status);

-- 5. Recipient Reservations (zero-stigma, supports anonymous/SMS reservations)
create table if not exists public.reservations (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  recipient_id uuid references public.profiles(id) on delete set null,
  contact_hash text,
  portions integer not null default 1 check (portions between 1 and 10),
  claim_pin_hash text not null,
  status public.reservation_status not null default 'reserved',
  thank_you_sent boolean not null default false,
  reserved_at timestamptz not null default now(),
  collected_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists reservations_set_updated_at on public.reservations;
create trigger reservations_set_updated_at
  before update on public.reservations
  for each row execute function public.set_updated_at();

create index if not exists idx_reservations_listing on public.reservations(listing_id, status);
create index if not exists idx_reservations_recipient on public.reservations(recipient_id);

-- 6. Food Safety Reports (one-tap pause & moderation queue)
create table if not exists public.safety_reports (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  reporter_id uuid references public.profiles(id) on delete set null,
  reason text not null check (char_length(reason) between 3 and 500),
  status public.report_status not null default 'open',
  resolved_by uuid references public.profiles(id) on delete set null,
  resolved_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_safety_reports_status on public.safety_reports(status, created_at desc);
create index if not exists idx_safety_reports_listing on public.safety_reports(listing_id);

-- Auth Role & Ownership Helpers
create or replace function public.current_user_role()
returns public.user_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select role = 'admin' from public.profiles where id = auth.uid()), false);
$$;

create or replace function public.has_active_match(p_listing_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.matches m
    where m.listing_id = p_listing_id
      and m.volunteer_id = auth.uid()
      and m.status in ('accepted', 'picked_up', 'handed_over')
  );
$$;

create or replace function public.is_hub_keeper_for_listing(p_listing_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.listings l
    join public.hubs h on h.id = l.hub_id
    where l.id = p_listing_id
      and h.keeper_id = auth.uid()
  );
$$;

-- Safe public view: NEVER exposes pickup_pin_hash or exact donor address before match
create or replace view public.public_listings_view as
select
  l.id,
  l.donor_id,
  l.hub_id,
  h.name as hub_name,
  h.area as hub_area,
  h.open_until as hub_open_until,
  l.title,
  l.title_si,
  l.title_ta,
  l.category,
  l.portions_total,
  l.portions_remaining,
  l.weight_kg,
  l.dietary,
  l.photo_path,
  l.prepared_at,
  l.eat_by_at,
  l.eat_by_rule_text,
  l.handover_deadline,
  l.pickup_window_start,
  l.stage,
  l.approx_location,
  case
    when auth.uid() = l.donor_id
      or public.is_admin()
      or public.has_active_match(l.id)
      or public.is_hub_keeper_for_listing(l.id)
    then l.exact_pickup_address
    else null
  end as exact_pickup_address,
  l.created_at,
  l.updated_at
from public.listings l
join public.hubs h on h.id = l.hub_id;
