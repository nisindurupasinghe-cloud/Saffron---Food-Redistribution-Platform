-- Saffron: Explicit Table & RPC Grants for Supabase Postgres
-- Required when new Supabase projects do not auto-grant privileges on public tables.
-- Row-Level Security (RLS) policies from 0002_rls_and_storage.sql still enforce row access.

grant usage on schema public to anon, authenticated;

-- Table grants (scoped to what RLS policies allow)
grant select, insert, update on public.profiles to authenticated;
grant select on public.hubs to anon;
grant select, insert, update, delete on public.hubs to authenticated;
grant select, insert, update, delete on public.listings to authenticated;
grant select, insert, update, delete on public.matches to authenticated;
grant select, update on public.reservations to authenticated;
grant select, insert, update on public.safety_reports to authenticated;

-- Public safe view
grant select on public.public_listings_view to anon, authenticated;

-- Atomic RPC grants (each function enforces auth/role checks internally)
grant execute on function public.get_impact_summary() to anon, authenticated;
grant execute on function public.reserve_community_meal(uuid, integer, text) to anon, authenticated;
grant execute on function public.send_anonymous_thank_you(uuid) to anon, authenticated;

grant execute on function public.create_safe_listing(
  uuid, text, public.food_category, integer, numeric, text[], timestamptz,
  boolean, text, double precision, double precision, text, text, text
) to authenticated;
grant execute on function public.accept_rescue_match(uuid, integer, text[], boolean) to authenticated;
grant execute on function public.release_rescue_match(uuid) to authenticated;
grant execute on function public.verify_hub_handover(uuid, text, boolean, boolean) to authenticated;
grant execute on function public.verify_guest_claim_pin(uuid, text) to authenticated;
grant execute on function public.report_safety_issue(uuid, text) to authenticated;
grant execute on function public.volunteer_mark_picked_up(uuid, text) to authenticated;
grant execute on function public.delete_my_account_data() to authenticated;
grant execute on function public.admin_review_safety_report(uuid, public.report_status, boolean) to authenticated;
grant execute on function public.admin_set_hub_verified(uuid, boolean) to authenticated;
