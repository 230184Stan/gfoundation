-- =====================================================================
-- Team member profiles (run once in Supabase SQL Editor)
-- Safe to run more than once.
-- =====================================================================
alter table public.team_members add column if not exists bio           text;
alter table public.team_members add column if not exists expertise     text;
alter table public.team_members add column if not exists contact_email text;
alter table public.team_members add column if not exists link_url      text;
