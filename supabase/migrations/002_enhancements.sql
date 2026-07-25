-- ============================================================
-- Migration 002: Dashboard Enhancements
-- 1. Add is_visible to categories
-- 2. Add icon_url to platforms (custom uploaded icon)
-- ============================================================

-- 1. Add is_visible to categories (default true for backward compat)
alter table public.categories
  add column if not exists is_visible boolean default true;

-- 2. Add icon_url to platforms (nullable, takes priority over icon name)
alter table public.platforms
  add column if not exists icon_url text default null;

-- 3. Create storage bucket for icons (run in Supabase Dashboard if this errors)
-- insert into storage.buckets (id, name, public)
-- values ('media', 'media', true)
-- on conflict (id) do nothing;

-- 4. Allow authenticated users to upload to media bucket
-- (Run these in Supabase Storage Policies if not already set)
-- create policy "Auth can upload media" on storage.objects
--   for insert with check (bucket_id = 'media' and auth.role() = 'authenticated');
-- create policy "Public can read media" on storage.objects
--   for select using (bucket_id = 'media');
