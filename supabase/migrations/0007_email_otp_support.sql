-- Saffron: Optional Email OTP support on public.profiles
-- Safe to run on top of 0001–0006.

alter table public.profiles
  add column if not exists email text unique;
