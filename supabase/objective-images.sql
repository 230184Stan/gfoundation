-- =====================================================================
-- Photos for objectives (run once in Supabase SQL Editor; safe to re-run)
-- =====================================================================
alter table public.objectives add column if not exists image_urls text[] not null default '{}';
