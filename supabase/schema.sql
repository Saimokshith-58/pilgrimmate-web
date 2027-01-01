-- PilgrimMate Web — PostgreSQL / Supabase Schema with Strict Row-Level Security (RLS)
-- Zero-server policy: NEVER store government IDs (Aadhaar, Passport, PAN) in cloud tables.

create extension if not exists pgcrypto;

-- 1. Saved Itineraries (per-user cloud sync)
create table if not exists public.saved_itineraries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 180),
  temples_json jsonb not null default '[]'::jsonb,
  travel_dates jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint no_gov_id_keys_in_itinerary check (
    not (temples_json::text ~* '"(aadhaar|aadhar|passport|pan|panNumber|uidai|govId|idNumber)"')
    and not (travel_dates::text ~* '"(aadhaar|aadhar|passport|pan|panNumber|uidai|govId|idNumber)"')
  )
);

create index if not exists idx_saved_itineraries_user_updated
  on public.saved_itineraries (user_id, updated_at desc);

-- Auto-update updated_at timestamp on every row modification
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_saved_itineraries_updated_at on public.saved_itineraries;
create trigger trg_saved_itineraries_updated_at
  before update on public.saved_itineraries
  for each row
  execute function public.set_updated_at();

-- 2. Security Audit Logs (per-user activity trail)
create table if not exists public.security_audit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  event_type text not null check (char_length(event_type) between 1 and 80),
  metadata_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint no_gov_id_keys_in_audit check (
    not (metadata_json::text ~* '"(aadhaar|aadhar|passport|pan|panNumber|uidai|govId|idNumber|otp|password)"')
  )
);

create index if not exists idx_security_audit_logs_user_created
  on public.security_audit_logs (user_id, created_at desc);

-- 3. Strict Row-Level Security (RLS)
alter table public.saved_itineraries enable row level security;
alter table public.security_audit_logs enable row level security;

-- Force RLS even for table owners in non-superuser contexts
alter table public.saved_itineraries force row level security;
alter table public.security_audit_logs force row level security;

-- Policies for saved_itineraries (auth.uid() = user_id only)
drop policy if exists "saved_itineraries_select_own" on public.saved_itineraries;
create policy "saved_itineraries_select_own"
  on public.saved_itineraries for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "saved_itineraries_insert_own" on public.saved_itineraries;
create policy "saved_itineraries_insert_own"
  on public.saved_itineraries for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "saved_itineraries_update_own" on public.saved_itineraries;
create policy "saved_itineraries_update_own"
  on public.saved_itineraries for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "saved_itineraries_delete_own" on public.saved_itineraries;
create policy "saved_itineraries_delete_own"
  on public.saved_itineraries for delete
  to authenticated
  using (auth.uid() = user_id);

-- Policies for security_audit_logs (auth.uid() = user_id only)
drop policy if exists "security_audit_logs_select_own" on public.security_audit_logs;
create policy "security_audit_logs_select_own"
  on public.security_audit_logs for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "security_audit_logs_insert_own" on public.security_audit_logs;
create policy "security_audit_logs_insert_own"
  on public.security_audit_logs for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "security_audit_logs_update_own" on public.security_audit_logs;
create policy "security_audit_logs_update_own"
  on public.security_audit_logs for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "security_audit_logs_delete_own" on public.security_audit_logs;
create policy "security_audit_logs_delete_own"
  on public.security_audit_logs for delete
  to authenticated
  using (auth.uid() = user_id);
