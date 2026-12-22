-- =====================================================================
-- Multiple photos per news post (run once in Supabase SQL Editor)
-- Safe to run more than once. Keeps any image already added to a post.
-- =====================================================================
alter table public.news add column if not exists image_urls text[] not null default '{}';

update public.news
   set image_urls = array[image_url]
 where image_url is not null and image_url <> '' and image_urls = '{}';
