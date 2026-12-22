-- Saffron Phase 4: Realtime Publication & Pickup / Thank-You Helper RPCs

-- Enable Supabase Realtime for live cross-device sync
do $$ begin
  alter publication supabase_realtime add table public.listings;
exception when duplicate_object then null; end $$;

do $$ begin
  alter publication supabase_realtime add table public.matches;
exception when duplicate_object then null; end $$;

do $$ begin
  alter publication supabase_realtime add table public.reservations;
exception when duplicate_object then null; end $$;

-- Volunteer marks food as picked up with proof photo path
create or replace function public.volunteer_mark_picked_up(
  p_match_id uuid,
  p_proof_photo_path text default null
)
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
    raise exception 'Only the assigned volunteer can confirm pickup';
  end if;

  if v_match.status <> 'accepted' then
    raise exception 'Pickup already recorded or match released';
  end if;

  update public.matches
  set status = 'picked_up',
      picked_up_at = now(),
      proof_photo_path = coalesce(p_proof_photo_path, proof_photo_path)
  where id = p_match_id;

  update public.listings
  set stage = 'picked_up'
  where id = v_match.listing_id;

  return jsonb_build_object(
    'match_id', p_match_id,
    'listing_id', v_match.listing_id,
    'stage', 'picked_up'
  );
end;
$$;

-- Anonymous thank-you (safe even for guest/recipient reservations)
create or replace function public.send_anonymous_thank_you(p_reservation_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.reservations
  set thank_you_sent = true
  where id = p_reservation_id;

  if not found then
    raise exception 'Reservation not found';
  end if;

  return jsonb_build_object('sent', true, 'reservation_id', p_reservation_id);
end;
$$;
