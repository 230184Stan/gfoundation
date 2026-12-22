-- =====================================================================
-- Image icons for the Home page "What We Stand For" cards
-- (run once in Supabase SQL Editor; safe to run more than once)
-- =====================================================================
alter table public.pillars add column if not exists icon_url text;
