-- Saffron Phase 5: Real Impact Aggregates & Scheduled Rescue Window Expiry

-- 1. Live Impact Ledger Summary RPC (never uses fake hardcoded totals)
create or replace function public.get_impact_summary()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_meals_saved integer := 0;
  v_kg_saved numeric := 0;
  v_active_volunteers integer := 0;
  v_donor_meals integer := 0;
  v_donor_kg numeric := 0;
  v_donor_flags integer := 0;
  v_vol_handovers integer := 0;
  v_vol_trust smallint := 1;
begin
  -- Community-wide verified handovers
  select
    coalesce(sum(l.portions_total), 0),
    coalesce(sum(l.weight_kg), 0)
  into v_meals_saved, v_kg_saved
  from public.listings l
  where l.stage in ('at_hub', 'completed');

  select count(distinct m.volunteer_id)
  into v_active_volunteers
  from public.matches m
  where m.status = 'handed_over';

  -- Donor-specific ledger (when signed in)
  if v_user_id is not null then
    select
      coalesce(sum(l.portions_total), 0),
      coalesce(sum(l.weight_kg), 0)
    into v_donor_meals, v_donor_kg
    from public.listings l
    where l.donor_id = v_user_id
      and l.stage in ('at_hub', 'completed');

    select count(*)
    into v_donor_flags
    from public.safety_reports sr
    join public.listings l on l.id = sr.listing_id
    where l.donor_id = v_user_id;

    select coalesce(p.clean_handovers, 0), coalesce(p.trust_level, 1)
    into v_vol_handovers, v_vol_trust
    from public.profiles p
    where p.id = v_user_id;
  end if;

  return jsonb_build_object(
    'meals_saved', v_meals_saved,
    'kg_saved', round(v_kg_saved, 1),
    -- Conservative estimate (~2.5 kg CO2e per kg food saved; clearly labeled as estimate in UI)
    'co2e_kg_est', round(v_kg_saved * 2.5, 0),
    'active_volunteers', v_active_volunteers,
    'donor_meals_saved', v_donor_meals,
    'donor_kg_saved', round(v_donor_kg, 1),
    'donor_co2e_kg_est', round(v_donor_kg * 2.5, 0),
    'donor_safety_flags', v_donor_flags,
    'volunteer_clean_handovers', v_vol_handovers,
    'volunteer_trust_level', v_vol_trust
  );
end;
$$;

grant execute on function public.get_impact_summary() to anon, authenticated;

-- 2. Automatic Rescue Window Expiry Job (marks missed deadlines expired)
create or replace function public.expire_missed_rescue_windows()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_expired_listings integer := 0;
  v_expired_reservations integer := 0;
begin
  update public.listings
  set stage = 'expired'
  where stage in ('posted', 'matched', 'picked_up')
    and handover_deadline < now();
  get diagnostics v_expired_listings = row_count;

  update public.reservations r
  set status = 'expired'
  from public.listings l
  where r.listing_id = l.id
    and r.status = 'reserved'
    and (l.eat_by_at < now() or l.stage = 'expired');
  get diagnostics v_expired_reservations = row_count;

  return jsonb_build_object(
    'expired_listings', v_expired_listings,
    'expired_reservations', v_expired_reservations,
    'ran_at', now()
  );
end;
$$;

-- 3. Optional pg_cron schedule (runs every 5 minutes when pg_cron is enabled on Supabase Cloud)
do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule(
      'saffron-expire-windows',
      '*/5 * * * *',
      $job$select public.expire_missed_rescue_windows();$job$
    );
  end if;
exception when others then
  -- Safe to ignore in environments without pg_cron privileges
  null;
end $$;
