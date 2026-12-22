-- Saffron Phase 2: Row-Level Security (RLS) & Storage Policies

alter table public.profiles enable row level security;
alter table public.hubs enable row level security;
alter table public.listings enable row level security;
alter table public.matches enable row level security;
alter table public.reservations enable row level security;
alter table public.safety_reports enable row level security;

-- PROFILES
drop policy if exists profiles_select_own_or_admin on public.profiles;
create policy profiles_select_own_or_admin
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

drop policy if exists profiles_insert_own on public.profiles;
create policy profiles_insert_own
  on public.profiles for insert
  with check (
    auth.uid() = id
    and role in ('donor', 'volunteer', 'recipient', 'hub')
  );

drop policy if exists profiles_update_own_non_privileged on public.profiles;
create policy profiles_update_own_non_privileged
  on public.profiles for update
  using (auth.uid() = id or public.is_admin())
  with check (
    public.is_admin()
    or (
      auth.uid() = id
      and role = (select role from public.profiles where id = auth.uid())
      and trust_level = (select trust_level from public.profiles where id = auth.uid())
      and clean_handovers = (select clean_handovers from public.profiles where id = auth.uid())
      and verified = (select verified from public.profiles where id = auth.uid())
    )
  );

-- HUBS
drop policy if exists hubs_select_verified_or_owner on public.hubs;
create policy hubs_select_verified_or_owner
  on public.hubs for select
  using (verified = true or keeper_id = auth.uid() or public.is_admin());

drop policy if exists hubs_admin_manage on public.hubs;
create policy hubs_admin_manage
  on public.hubs for all
  using (public.is_admin())
  with check (public.is_admin());

-- LISTINGS
-- Note: Direct client reads are scoped to donor, hub keeper, active volunteer, or admin.
-- Browse Community Table / open rescues via `public_listings_view` or RPCs so exact address & PIN hash stay private.
drop policy if exists listings_select_authorized on public.listings;
create policy listings_select_authorized
  on public.listings for select
  using (
    auth.uid() = donor_id
    or public.is_admin()
    or public.has_active_match(id)
    or public.is_hub_keeper_for_listing(id)
  );

-- Inserts & stage transitions happen via SECURITY DEFINER RPCs (`create_safe_listing`, etc.)
drop policy if exists listings_admin_manage on public.listings;
create policy listings_admin_manage
  on public.listings for all
  using (public.is_admin())
  with check (public.is_admin());

-- MATCHES
drop policy if exists matches_select_participants on public.matches;
create policy matches_select_participants
  on public.matches for select
  using (
    volunteer_id = auth.uid()
    or public.is_admin()
    or exists (
      select 1 from public.listings l
      where l.id = listing_id and l.donor_id = auth.uid()
    )
    or public.is_hub_keeper_for_listing(listing_id)
  );

drop policy if exists matches_admin_manage on public.matches;
create policy matches_admin_manage
  on public.matches for all
  using (public.is_admin())
  with check (public.is_admin());

-- RESERVATIONS
drop policy if exists reservations_select_participants on public.reservations;
create policy reservations_select_participants
  on public.reservations for select
  using (
    recipient_id = auth.uid()
    or public.is_admin()
    or public.is_hub_keeper_for_listing(listing_id)
  );

drop policy if exists reservations_thank_you_own on public.reservations;
create policy reservations_thank_you_own
  on public.reservations for update
  using (recipient_id = auth.uid())
  with check (recipient_id = auth.uid());

-- SAFETY REPORTS
drop policy if exists safety_reports_insert_authenticated on public.safety_reports;
create policy safety_reports_insert_authenticated
  on public.safety_reports for insert
  with check (auth.uid() is not null and reporter_id = auth.uid());

drop policy if exists safety_reports_select_own_or_admin on public.safety_reports;
create policy safety_reports_select_own_or_admin
  on public.safety_reports for select
  using (reporter_id = auth.uid() or public.is_admin());

drop policy if exists safety_reports_admin_update on public.safety_reports;
create policy safety_reports_admin_update
  on public.safety_reports for update
  using (public.is_admin())
  with check (public.is_admin());

-- Grant safe read on public view to anon & authenticated users
grant select on public.public_listings_view to anon, authenticated;

-- STORAGE BUCKETS
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('listing-photos', 'listing-photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('pickup-proofs', 'pickup-proofs', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- Donor uploads to listing-photos/<user_id>/...
drop policy if exists listing_photos_read_all on storage.objects;
create policy listing_photos_read_all
  on storage.objects for select
  using (bucket_id = 'listing-photos');

drop policy if exists listing_photos_upload_own on storage.objects;
create policy listing_photos_upload_own
  on storage.objects for insert
  with check (
    bucket_id = 'listing-photos'
    and auth.uid() is not null
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Volunteer uploads proof photos to pickup-proofs/<user_id>/... (private read: owner, admin, hub)
drop policy if exists pickup_proofs_upload_own on storage.objects;
create policy pickup_proofs_upload_own
  on storage.objects for insert
  with check (
    bucket_id = 'pickup-proofs'
    and auth.uid() is not null
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists pickup_proofs_select_authorized on storage.objects;
create policy pickup_proofs_select_authorized
  on storage.objects for select
  using (
    bucket_id = 'pickup-proofs'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.is_admin()
      or public.current_user_role() = 'hub'
    )
  );
