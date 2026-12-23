# Saffron — Production Pilot Launch Checklist

## 1. Backend Setup (Supabase)
- [x] Create Supabase project and enable `pgcrypto` + `postgis`.
- [x] Run migrations in order:
  1. `0001_init_saffron.sql`
  2. `0002_rls_and_storage.sql`
  3. `0003_atomic_rpcs.sql`
  4. `0004_phase4_realtime_and_helpers.sql`
  5. `0005_phase5_impact_and_cron.sql`
  6. `0006_phase7_pdpa_and_admin.sql`
  7. `0007_email_otp_support.sql`
  8. `0008_table_grants.sql`
- [x] Configure Email Magic Link auth in **Authentication → URL Configuration** (`Site URL` + `Redirect URLs` including `/auth` and `/**`).
- [ ] Seed at least one verified hub (e.g., **Sevana Hall**) and promote your operator account to `role = 'admin'`.
- [ ] Switch `VITE_APP_MODE=production` in `.env.local` and verify the full Donor → Volunteer → Hub → Recipient live flow.
- [ ] Deploy optional Edge Functions (`analyze-food-photo`, `sms-webhook`) with server secrets.

## 2. Frontend Deployment (Vercel or Cloudflare Pages)
- [ ] Set environment variables:
  - `VITE_APP_MODE=production`
  - `VITE_SUPABASE_URL=...`
  - `VITE_SUPABASE_ANON_KEY=...`
- [ ] Deploy with `npm run build` outputting `dist/`.
- [ ] Confirm SPA fallback routes (`/donor`, `/volunteer`, `/recipient`, `/hub`, `/auth`, `/onboarding`, `/admin`) work on hard refresh (`vercel.json` and `public/_redirects` are included).
- [ ] Verify PWA installability and offline queue sync on a mid/low-range Android phone.

## 3. Food Safety & Legal Compliance (Sri Lanka)
- [ ] Review cooked/sealed/produce `eat_by` windows and blocked `high_risk` items with a food-safety adviser (reference: **Food Act No. 26 of 1980**).
- [ ] Review donor/volunteer consent text and retention policy against **Personal Data Protection Act No. 9 of 2022**.
- [ ] Confirm the daily `saffron-pdpa-cleanup` job runs cleanly (`cleanup_inactive_data(30)`).
- [ ] Confirm `saffron-expire-windows` runs every 5 minutes (`expire_missed_rescue_windows()`).

## 4. Controlled Moratuwa Pilot (First 2–4 Weeks)
- [ ] Start with 2–3 trusted bakeries/cafés, 1–2 verified hubs, and 10–15 trained volunteers.
- [ ] Track:
  - Median time from **post → volunteer accept**
  - Verified clean handovers before deadline
  - Safety reports & resolution time
  - SMS reservation delivery rate (Sinhala & Tamil)
