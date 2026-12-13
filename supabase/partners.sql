-- =====================================================================
-- Partners (people and organizations) shown on the Programs page
-- Run once in Supabase SQL Editor; safe to run more than once.
-- =====================================================================
create table if not exists public.partners (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  kind         text not null default 'organization' check (kind in ('organization','individual')),
  about        text,
  logo_url     text,
  website_url  text,
  sort_order   int  not null default 0,
  is_published boolean not null default true,
  created_at   timestamptz not null default now()
);

alter table public.partners enable row level security;
drop policy if exists "read published" on public.partners;
drop policy if exists "admin insert"   on public.partners;
drop policy if exists "admin update"   on public.partners;
drop policy if exists "admin delete"   on public.partners;
create policy "read published" on public.partners for select using (is_published or public.is_admin());
create policy "admin insert"   on public.partners for insert with check (public.is_admin());
create policy "admin update"   on public.partners for update using (public.is_admin()) with check (public.is_admin());
create policy "admin delete"   on public.partners for delete using (public.is_admin());
