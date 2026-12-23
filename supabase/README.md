# Saffron Supabase Backend (Phase 2)

This directory contains the complete production Postgres + PostGIS schema, Row-Level Security (RLS) policies, Storage buckets, and atomic server-side RPC functions for Saffron.

## 1. Create a Supabase Project
1. Create a free project at https://supabase.com.
2. Copy your **Project URL** and **Anon Key** from *Project Settings → API*.
3. Copy `.env.example` to `.env.local` in the project root and paste them:
   ```env
   VITE_APP_MODE=demo
   VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_ANON_KEY
   ```

## 2. Apply Migrations (in exact order)
Run each file in **Supabase Dashboard → SQL Editor** (or via `supabase db push`):

1. `supabase/migrations/0001_init_saffron.sql` — Extensions (`pgcrypto`, `postgis`), enums, 6 tables, geo/stage indexes, auth helpers, and `public_listings_view`.
2. `supabase/migrations/0002_rls_and_storage.sql` — Row-Level Security policies on every table plus `listing-photos` (public read) and `pickup-proofs` (private) Storage buckets.
3. `supabase/migrations/0003_atomic_rpcs.sql` — Atomic `SECURITY DEFINER` RPCs for server-enforced food safety times, hashed 4-digit PINs, row-locked matching/reservations, and safety report pausing.
4. `supabase/migrations/0004_phase4_realtime_and_helpers.sql` — Enables Supabase Realtime publication on `listings`, `matches`, and `reservations`, plus `volunteer_mark_picked_up` and `send_anonymous_thank_you` RPCs.
5. `supabase/migrations/0005_phase5_impact_and_cron.sql` — Adds `get_impact_summary()` SQL aggregate RPC, `expire_missed_rescue_windows()` job, and optional 5-minute `pg_cron` schedule.
6. `supabase/migrations/0006_phase7_pdpa_and_admin.sql` — Adds `delete_my_account_data()`, `cleanup_inactive_data(30)` (daily `pg_cron`), `admin_review_safety_report()`, and `admin_set_hub_verified()`.
7. `supabase/migrations/0007_email_otp_support.sql` — Adds unique `email` column to `public.profiles` for Email Magic Link / OTP sign-in.
8. `supabase/migrations/0008_table_grants.sql` — Adds explicit `GRANT` privileges on `public` tables, `public_listings_view`, and RPCs (RLS policies remain enforced).

### Auth Configuration (Email Magic Link)
In **Supabase Dashboard → Authentication → URL Configuration**:
- **Site URL**: `http://localhost:5173` (or your deployed domain later)
- **Redirect URLs**: add `http://localhost:5173/auth` and `http://localhost:5173/**`

### Optional AI Photo Pre-Fill Edge Function
```powershell
supabase secrets set GEMINI_API_KEY=YOUR_KEY
supabase functions deploy analyze-food-photo
```
AI only pre-fills editable listing chips; food safety rules stay strictly server-side in `create_safe_listing`.

### Inbound SMS Webhook Edge Function (Feature Phones)
```powershell
supabase secrets set SMS_WEBHOOK_SECRET=YOUR_RANDOM_SECRET
supabase functions deploy sms-webhook --no-verify-jwt
```
Point your Sri Lankan SMS gateway (e.g. Notify.lk, Text.lk, Dialog eSMS, Twilio) inbound webhook to this function URL with header `x-webhook-secret`. Replies of `"1"` atomically reserve a meal via `reserve_community_meal` and return a Sinhala/Tamil/English SMS reply with the private 4-digit PIN (storing only a SHA-256 hash of the phone number).

## 3. Seed a Test Hub (Optional)
After creating your first Hub Keeper user profile, run:

```sql
insert into public.hubs (name, area, address, location, open_from, open_until, capacity_portions, verified)
values (
  'Sevana Hall',
  'Moratuwa',
  'Katubedda Junction, Moratuwa',
  st_setsrid(st_makepoint(79.8886, 6.7951), 4326)::geography,
  '20:30',
  '21:15',
  60,
  true
);
```

## Security Guarantees Built In
- **No plaintext PINs stored**: 4-digit pickup and guest claim PINs are generated server-side and stored with bcrypt (`pgcrypto`).
- **Address privacy**: `public_listings_view` masks `exact_pickup_address` until the caller is the donor, assigned hub keeper, admin, or the volunteer with an active match.
- **No double-claims / over-booking**: `accept_rescue_match` and `reserve_community_meal` lock listing rows with `FOR UPDATE`, backed by a partial unique index ensuring at most one active volunteer match per listing.
- **Server-enforced food safety**: `create_safe_listing` blocks `high_risk` items and computes `eat_by_at` strictly on the server clock.
