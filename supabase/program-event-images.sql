-- =====================================================================
-- Photo galleries for programs and events (run once in Supabase SQL Editor)
-- Safe to run more than once. Already included in schema.sql for new setups.
-- =====================================================================
alter table public.programs add column if not exists image_urls text[] not null default '{}';
alter table public.events   add column if not exists image_urls text[] not null default '{}';
