-- Saffron Phase 7: PDPA Compliance, Data Retention & Admin Moderation RPCs
-- Aligned with Sri Lanka Personal Data Protection Act No. 9 of 2022.

-- 1. Self-service account/personal data anonymization (preserves aggregate food impact counts)
create or replace function public.delete_my_account_data()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  update public.profiles
  set
    phone = null,
    name = 'Deleted User',
    area = 'Redacted',
    approx_location = null,
    exact_location = null,
    verified = false,
    consent_accepted_at = null,
    last_active_at = now()
  where id = v_uid;

  update public.reservations
  set contact_hash = null, recipient_id = null
  where recipient_id = v_uid;

  return jsonb_build_object('anonymized', true, 'user_id', v_uid, 'at', now());
end;
$$;

-- 2. Scheduled 30-day inactive personal-data cleanup
create or replace function public.cleanup_inactive_data(p_days integer default 30)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_profiles_cleaned integer := 0;
  v_contacts_cleared integer := 0;
begin
  update public.profiles
  set
    exact_location = null,
    approx_location = null
  where last_active_at < now() - make_interval(days => p_days)
    and role <> 'admin'
    and (exact_location is not null or approx_location is not null);
  get diagnostics v_profiles_cleaned = row_count;

  update public.reservations
  set contact_hash = null
  where created_at < now() - make_interval(days => p_days)
    and contact_hash is not null;
  get diagnostics v_contacts_cleared = row_count;

  return jsonb_build_object(
    'profiles_location_cleared', v_profiles_cleaned,
    'reservation_contacts_cleared', v_contacts_cleared,
    'ran_at', now()
  );
end;
$$;

-- Optional daily pg_cron job (03:00 UTC)
do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule(
      'saffron-pdpa-cleanup',
      '0 3 * * *',
      $job$select public.cleanup_inactive_data(30);$job$
    );
  end if;
exception when others then
  null;
end $$;

-- 3. Admin resolves/dismisses a safety report and optionally restores the paused listing
create or replace function public.admin_review_safety_report(
  p_report_id uuid,
  p_status public.report_status,
  p_restore_listing boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_report public.safety_reports%rowtype;
begin
  if not public.is_admin() then
    raise exception 'Admin access required';
  end if;

  select * into v_report from public.safety_reports where id = p_report_id for update;
  if not found then
    raise exception 'Safety report not found';
  end if;

  update public.safety_reports
  set status = p_status,
      resolved_by = auth.uid(),
      resolved_at = now()
  where id = p_report_id;

  if p_restore_listing then
    update public.listings
    set stage = 'posted', flagged_reason = null
    where id = v_report.listing_id and stage = 'flagged';
  end if;

  return jsonb_build_object(
    'report_id', p_report_id,
    'status', p_status,
    'listing_restored', p_restore_listing
  );
end;
$$;

-- 4. Admin approves or pauses a community hub
create or replace function public.admin_set_hub_verified(
  p_hub_id uuid,
  p_verified boolean
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Admin access required';
  end if;

  update public.hubs
  set verified = p_verified
  where id = p_hub_id;

  if not found then
    raise exception 'Hub not found';
  end if;

  return jsonb_build_object('hub_id', p_hub_id, 'verified', p_verified);
end;
$$;
