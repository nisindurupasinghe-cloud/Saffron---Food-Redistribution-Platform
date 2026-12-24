-- Saffron: Fix SECURITY DEFINER search_path for Supabase `extensions` schema
-- On Supabase, `pgcrypto` (crypt, gen_salt) and sometimes `postgis` live in `extensions`,
-- so `set search_path = public` causes `[42883] function gen_salt(unknown) does not exist`.

alter function public.create_safe_listing(
  uuid, text, public.food_category, integer, numeric, text[], timestamptz,
  boolean, text, double precision, double precision, text, text, text
) set search_path = public, extensions;

alter function public.accept_rescue_match(
  uuid, integer, text[], boolean
) set search_path = public, extensions;

alter function public.verify_hub_handover(
  uuid, text, boolean, boolean
) set search_path = public, extensions;

alter function public.reserve_community_meal(
  uuid, integer, text
) set search_path = public, extensions;

alter function public.verify_guest_claim_pin(
  uuid, text
) set search_path = public, extensions;

-- Ensure at least one verified hub exists for testing (idempotent)
insert into public.hubs (name, area, address, location, open_from, open_until, capacity_portions, verified)
select
  'Sevana Hall',
  'Moratuwa',
  'Katubedda Junction, Moratuwa',
  st_setsrid(st_makepoint(79.8886, 6.7951), 4326)::geography,
  '19:30',
  '21:15',
  60,
  true
where not exists (
  select 1 from public.hubs where verified = true
);
