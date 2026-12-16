-- =============================================================================
-- LexiLog PostgreSQL Schema for Supabase
-- Run this SQL in your Supabase SQL Editor to enable Cloud Sync & Auth.
-- Follows Supabase & Postgres RLS best practices:
--   • RLS enabled on all public tables
--   • Explicit TO authenticated policies with (select auth.uid())
--   • Separate SELECT / INSERT / UPDATE (USING + WITH CHECK) / DELETE policies
--   • Dedicated B-tree indexes on user_id & (user_id, entry_date desc)
-- =============================================================================

-- 1. User Profiles (stores active notebook purpose preference)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  purpose_mode text not null default 'journal'
    check (purpose_mode in ('journal', 'business', 'study')),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles
  for select
  to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles
  for insert
  to authenticated
  with check ((select auth.uid()) = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

drop policy if exists "profiles_delete_own" on public.profiles;
create policy "profiles_delete_own"
  on public.profiles
  for delete
  to authenticated
  using ((select auth.uid()) = id);

-- 2. Journal Entries (one notebook page per user per calendar date)
create table if not exists public.journal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  entry_date date not null,
  purpose_mode text not null default 'journal'
    check (purpose_mode in ('journal', 'business', 'study')),
  raw_text text not null,
  corrected_text text not null,
  natural_rewrite text not null,
  scores jsonb not null,
  delta_from_previous numeric(5, 1),
  previous_date date,
  mistakes jsonb not null default '[]'::jsonb,
  vocab_upgrades jsonb not null default '[]'::jsonb,
  reused_words text[] not null default '{}'::text[],
  summary_note text not null default '',
  analyzed_by text not null default 'offline'
    check (analyzed_by in ('gemini', 'offline')),
  updated_at timestamptz not null default now(),
  constraint journal_entries_user_date_unique unique (user_id, entry_date)
);

create index if not exists idx_journal_entries_user_date
  on public.journal_entries (user_id, entry_date desc);

alter table public.journal_entries enable row level security;

drop policy if exists "journal_entries_select_own" on public.journal_entries;
create policy "journal_entries_select_own"
  on public.journal_entries
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "journal_entries_insert_own" on public.journal_entries;
create policy "journal_entries_insert_own"
  on public.journal_entries
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "journal_entries_update_own" on public.journal_entries;
create policy "journal_entries_update_own"
  on public.journal_entries
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "journal_entries_delete_own" on public.journal_entries;
create policy "journal_entries_delete_own"
  on public.journal_entries
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- 3. Word Bank (pinned sticky-note vocabulary flashcards)
create table if not exists public.word_bank (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  term text not null,
  basic_origin text not null default '',
  meaning text not null default '',
  example text not null default '',
  purpose_mode text not null default 'journal'
    check (purpose_mode in ('journal', 'business', 'study')),
  saved_date date not null default current_date,
  mastered boolean not null default false,
  times_reused integer not null default 0 check (times_reused >= 0),
  created_at timestamptz not null default now(),
  constraint word_bank_user_term_unique unique (user_id, term)
);

create index if not exists idx_word_bank_user_id
  on public.word_bank (user_id, created_at desc);

alter table public.word_bank enable row level security;

drop policy if exists "word_bank_select_own" on public.word_bank;
create policy "word_bank_select_own"
  on public.word_bank
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "word_bank_insert_own" on public.word_bank;
create policy "word_bank_insert_own"
  on public.word_bank
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "word_bank_update_own" on public.word_bank;
create policy "word_bank_update_own"
  on public.word_bank
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "word_bank_delete_own" on public.word_bank;
create policy "word_bank_delete_own"
  on public.word_bank
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);
