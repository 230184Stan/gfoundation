-- =====================================================================
-- Banner slideshow images (run once in Supabase SQL Editor)
-- Safe to run more than once. Already included in schema.sql for new setups.
-- =====================================================================
create table if not exists public.banner_images (
  id           uuid primary key default gen_random_uuid(),
  page_key     text not null check (page_key in ('home','about','programs','news','contact')),
  image_url    text not null,
  sort_order   int  not null default 0,
  is_published boolean not null default true,
  created_at   timestamptz not null default now()
);
create index if not exists banner_images_page_idx on public.banner_images (page_key, sort_order);

alter table public.banner_images enable row level security;
drop policy if exists "read published" on public.banner_images;
drop policy if exists "admin insert"   on public.banner_images;
drop policy if exists "admin update"   on public.banner_images;
drop policy if exists "admin delete"   on public.banner_images;
create policy "read published" on public.banner_images for select using (is_published or public.is_admin());
create policy "admin insert"   on public.banner_images for insert with check (public.is_admin());
create policy "admin update"   on public.banner_images for update using (public.is_admin()) with check (public.is_admin());
create policy "admin delete"   on public.banner_images for delete using (public.is_admin());
