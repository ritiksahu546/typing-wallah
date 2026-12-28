-- TypingWallah leaderboard (Supabase) — SQL Editor me ek baar chalao.
-- Backend Supabase hai (28 Dec 2026 switch); leaderboard Firebase par nahi.
-- Sirf server (service-role, /api/results/verify) row likhega; client ke
-- liye insert/update/delete policy hai hi nahi, isliye fake score browser
-- se ghus nahi sakta. Public sirf server_verified rows padh sakta hai.

create table if not exists public.leaderboard_entries (
  entry_key text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  username text not null default 'Aspirant',
  net_wpm numeric not null check (net_wpm > 0 and net_wpm <= 220),
  gross_wpm numeric not null default 0 check (gross_wpm >= 0 and gross_wpm <= 240),
  accuracy numeric not null default 0 check (accuracy >= 0 and accuracy <= 100),
  exam_name text not null default 'Typing Test',
  exam_id text not null default 'general',
  language text not null check (language in ('english','hindi')),
  challenge_date date,
  entry_date date not null default current_date,
  test_id text,
  server_verified boolean not null default true check (server_verified = true),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.leaderboard_entries enable row level security;

drop policy if exists "leaderboard public read verified" on public.leaderboard_entries;
create policy "leaderboard public read verified" on public.leaderboard_entries
  for select using (server_verified = true);
-- insert/update/delete policy jaan-bujh kar nahi: sirf service-role likhega.

create index if not exists idx_leaderboard_net_wpm
  on public.leaderboard_entries (net_wpm desc);
create index if not exists idx_leaderboard_daily
  on public.leaderboard_entries (challenge_date, language, net_wpm desc);
