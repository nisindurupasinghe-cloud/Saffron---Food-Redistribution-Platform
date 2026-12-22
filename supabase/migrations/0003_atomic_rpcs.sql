-- Saffron Phase 2: Atomic Server-Side RPC Functions
-- Enforces food safety rules, hashed PIN verification, and row-locked claims/reservations.

-- Helper: generate random 4-digit PIN (e.g. "0482")
create or replace function public.generate_4digit_pin()
returns text
language sql
as $$
  select lpad((floor(random() * 10000))::int::text, 4, '0');
$$;

-- 1. Donor creates a listing with server-enforced safety rules + random hashed PIN
create or replace function public.create_safe_listing(
  p_hub_id uuid,
  p_title text,
  p_category public.food_category,
  p_portions integer,
  p_weight_kg numeric,
  p_dietary text[],
  p_prepared_at timestamptz,
  p_donor_checklist_ok boolean,
  p_exact_pickup_address text,
  p_lat double precision,
  p_lng double precision,
  p_photo_path text default null,
  p_title_si text default '',
  p_title_ta text default ''
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_role public.user_role;
  v_eat_by timestamptz;
  v_deadline timestamptz;
  v_rule_text text;
  v_pin text;
  v_listing_id uuid;
  v_exact geography(point, 4326);
  v_approx geography(point, 4326);
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  select role into v_role from public.profiles where id = v_user_id;
  if v_role not in ('donor', 'admin') then
    raise exception 'Only verified donors can publish surplus listings';
  end if;

  -- Deterministic food safety rule engine (never trust client eat-by timestamps)
  if p_category = 'high_risk' then
    raise exception 'High-risk items (raw meat, fish, opened dairy) cannot be shared via Saffron';
  elsif p_category = 'cooked' then
    if not coalesce(p_donor_checklist_ok, false) then
      raise exception 'Cooked food must be confirmed covered and hot before posting';
    end if;
    v_eat_by := p_prepared_at + interval '2 hours';
    v_deadline := v_eat_by - interval '30 minutes';
    v_rule_text := 'Cooked + 2 h (WHO Key 4 rule)';
  elsif p_category = 'sealed' then
    v_eat_by := p_prepared_at + interval '14 hours';
    v_deadline := least(v_eat_by - interval '60 minutes', now() + interval '2 hours');
    v_rule_text := 'Sealed bakery / dry item (+14 h rule)';
  else
    -- produce
    v_eat_by := p_prepared_at + interval '22 hours';
    v_deadline := least(v_eat_by - interval '45 minutes', now() + interval '2 hours');
    v_rule_text := 'Whole uncut produce (+22 h rule)';
  end if;

  if v_deadline <= now() then
    raise exception 'Rescue Window has already expired for this preparation time';
  end if;

  v_pin := public.generate_4digit_pin();
  v_exact := st_setsrid(st_makepoint(p_lng, p_lat), 4326)::geography;
  -- Coarsen approx location to ~100m grid to protect donor privacy prior to match
  v_approx := st_setsrid(st_makepoint(round(p_lng::numeric, 3)::double precision, round(p_lat::numeric, 3)::double precision), 4326)::geography;

  insert into public.listings (
    donor_id, hub_id, title, title_si, title_ta, category,
    portions_total, portions_remaining, weight_kg, dietary, photo_path,
    prepared_at, eat_by_at, eat_by_rule_text, handover_deadline, pickup_window_start,
    stage, donor_checklist_ok, pickup_pin_hash, exact_pickup_address, approx_location, exact_location
  )
  values (
    v_user_id, p_hub_id, p_title, p_title_si, p_title_ta, p_category,
    p_portions, p_portions, p_weight_kg, coalesce(p_dietary, '{}'), p_photo_path,
    p_prepared_at, v_eat_by, v_rule_text, v_deadline, now(),
    'posted', p_donor_checklist_ok, crypt(v_pin, gen_salt('bf')), p_exact_pickup_address, v_approx, v_exact
  )
  returning id into v_listing_id;

  return jsonb_build_object(
    'listing_id', v_listing_id,
    'pickup_pin', v_pin,
    'eat_by_at', v_eat_by,
    'handover_deadline', v_deadline,
    'eat_by_rule_text', v_rule_text
  );
end;
$$;

-- 2. Volunteer atomically accepts a rescue (prevents double-claiming)
create or replace function public.accept_rescue_match(
  p_listing_id uuid,
  p_score integer default 0,
  p_reasons text[] default '{}',
  p_used_fallback boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_profile public.profiles%rowtype;
  v_listing public.listings%rowtype;
  v_match_id uuid;
  v_max_portions integer;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  select * into v_profile from public.profiles where id = v_user_id;
  if v_profile.role not in ('volunteer', 'admin') then
    raise exception 'Only volunteers can accept rescues';
  end if;

  select * into v_listing from public.listings where id = p_listing_id for update;
  if not found then
    raise exception 'Listing not found';
  end if;

  if v_listing.stage <> 'posted' then
    raise exception 'Listing is no longer available for matching';
  end if;

  if v_listing.handover_deadline <= now() then
    raise exception 'Rescue Window has expired';
  end if;

  v_max_portions := case v_profile.trust_level
    when 1 then 10
    when 2 then 20
    when 3 then 30
    else 60
  end;

  if v_listing.portions_total > v_max_portions then
    raise exception 'Load exceeds your Trust Level limit (% portions)', v_max_portions;
  end if;

  if v_listing.portions_total > v_profile.bag_capacity then
    raise exception 'Load exceeds your bag capacity (% portions)', v_profile.bag_capacity;
  end if;

  insert into public.matches (listing_id, volunteer_id, score, reasons, used_fallback, status)
  values (p_listing_id, v_user_id, p_score, coalesce(p_reasons, '{}'), p_used_fallback, 'accepted')
  returning id into v_match_id;

  update public.listings
  set stage = 'matched'
  where id = p_listing_id;

  return jsonb_build_object(
    'match_id', v_match_id,
    'listing_id', p_listing_id,
    'exact_pickup_address', v_listing.exact_pickup_address,
    'eat_by_at', v_listing.eat_by_at,
    'handover_deadline', v_listing.handover_deadline
  );
end;
$$;

-- 3. Early penalty-free release by matched volunteer
create or replace function public.release_rescue_match(p_match_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_match public.matches%rowtype;
begin
  select * into v_match from public.matches where id = p_match_id for update;
  if not found then
    raise exception 'Match not found';
  end if;

  if v_match.volunteer_id <> auth.uid() and not public.is_admin() then
    raise exception 'Not authorized to release this match';
  end if;

  if v_match.status not in ('accepted', 'picked_up') then
    raise exception 'Match cannot be released in its current status';
  end if;

  update public.matches
  set status = 'released', released_at = now()
  where id = p_match_id;

  update public.listings
  set stage = 'posted'
  where id = v_match.listing_id and stage in ('matched', 'picked_up');

  return jsonb_build_object('released', true, 'listing_id', v_match.listing_id);
end;
$$;

-- 4. Hub Keeper verifies volunteer handover PIN & increments clean handovers
create or replace function public.verify_hub_handover(
  p_listing_id uuid,
  p_pin text,
  p_packed boolean,
  p_matches boolean
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_listing public.listings%rowtype;
  v_match public.matches%rowtype;
begin
  if not (public.is_hub_keeper_for_listing(p_listing_id) or public.is_admin()) then
    raise exception 'Only the assigned hub keeper can verify this handover';
  end if;

  if not (coalesce(p_packed, false) and coalesce(p_matches, false)) then
    raise exception 'Safety checklist must be confirmed before completing handover';
  end if;

  select * into v_listing from public.listings where id = p_listing_id for update;
  if not found then
    raise exception 'Listing not found';
  end if;

  if crypt(p_pin, v_listing.pickup_pin_hash) <> v_listing.pickup_pin_hash then
    raise exception 'Invalid handover PIN';
  end if;

  select * into v_match
  from public.matches
  where listing_id = p_listing_id and status in ('accepted', 'picked_up')
  for update;

  if not found then
    raise exception 'No active volunteer match found for this listing';
  end if;

  update public.matches
  set status = 'handed_over',
      handed_over_at = now(),
      hub_checklist_packed = p_packed,
      hub_checklist_matches = p_matches
  where id = v_match.id;

  update public.listings
  set stage = 'at_hub'
  where id = p_listing_id;

  -- Increment volunteer clean handovers & promote trust level deterministically
  update public.profiles
  set clean_handovers = clean_handovers + 1,
      trust_level = case
        when clean_handovers + 1 >= 60 then 5
        when clean_handovers + 1 >= 30 then 4
        when clean_handovers + 1 >= 15 then 3
        when clean_handovers + 1 >= 5 then 2
        else 1
      end,
      last_active_at = now()
  where id = v_match.volunteer_id;

  return jsonb_build_object('verified', true, 'listing_id', p_listing_id, 'stage', 'at_hub');
end;
$$;

-- 5. Recipient atomically reserves portions and receives private 4-digit PIN once
create or replace function public.reserve_community_meal(
  p_listing_id uuid,
  p_portions integer default 1,
  p_contact_hash text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_listing public.listings%rowtype;
  v_pin text;
  v_reservation_id uuid;
begin
  if p_portions < 1 or p_portions > 10 then
    raise exception 'Portions per reservation must be between 1 and 10';
  end if;

  select * into v_listing from public.listings where id = p_listing_id for update;
  if not found then
    raise exception 'Listing not found';
  end if;

  if v_listing.stage not in ('posted', 'matched', 'picked_up', 'at_hub') then
    raise exception 'This meal is no longer open for reservations';
  end if;

  if v_listing.portions_remaining < p_portions then
    raise exception 'Not enough portions remaining';
  end if;

  v_pin := public.generate_4digit_pin();

  insert into public.reservations (
    listing_id, recipient_id, contact_hash, portions, claim_pin_hash, status
  )
  values (
    p_listing_id, auth.uid(), p_contact_hash, p_portions, crypt(v_pin, gen_salt('bf')), 'reserved'
  )
  returning id into v_reservation_id;

  update public.listings
  set portions_remaining = portions_remaining - p_portions
  where id = p_listing_id;

  return jsonb_build_object(
    'reservation_id', v_reservation_id,
    'claim_pin', v_pin,
    'portions', p_portions
  );
end;
$$;

-- 6. Hub Keeper verifies guest 4-digit claim PIN (zero-ID)
create or replace function public.verify_guest_claim_pin(
  p_reservation_id uuid,
  p_pin text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_res public.reservations%rowtype;
  v_remaining_open integer;
  v_portions_left integer;
begin
  select * into v_res from public.reservations where id = p_reservation_id for update;
  if not found then
    raise exception 'Reservation not found';
  end if;

  if not (public.is_hub_keeper_for_listing(v_res.listing_id) or public.is_admin()) then
    raise exception 'Only the hub keeper can verify guest PINs';
  end if;

  if v_res.status <> 'reserved' then
    raise exception 'Reservation is already %', v_res.status;
  end if;

  if crypt(p_pin, v_res.claim_pin_hash) <> v_res.claim_pin_hash then
    raise exception 'Invalid guest PIN';
  end if;

  update public.reservations
  set status = 'collected', collected_at = now()
  where id = p_reservation_id;

  select count(*) into v_remaining_open
  from public.reservations
  where listing_id = v_res.listing_id and status = 'reserved';

  select portions_remaining into v_portions_left
  from public.listings
  where id = v_res.listing_id;

  if v_remaining_open = 0 and v_portions_left = 0 then
    update public.listings
    set stage = 'completed'
    where id = v_res.listing_id;
  end if;

  return jsonb_build_object(
    'collected', true,
    'reservation_id', p_reservation_id,
    'portions', v_res.portions
  );
end;
$$;

-- 7. One-tap safety issue report (pauses listing immediately)
create or replace function public.report_safety_issue(
  p_listing_id uuid,
  p_reason text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_report_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  insert into public.safety_reports (listing_id, reporter_id, reason)
  values (p_listing_id, auth.uid(), p_reason)
  returning id into v_report_id;

  update public.listings
  set stage = 'flagged', flagged_reason = p_reason
  where id = p_listing_id;

  return jsonb_build_object('report_id', v_report_id, 'listing_id', p_listing_id, 'stage', 'flagged');
end;
$$;
