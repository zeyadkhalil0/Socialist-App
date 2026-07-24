-- ============================================================
-- LinkSpace — Supabase Database Setup
-- Run this in your Supabase SQL Editor
-- ============================================================

-- 1. CATEGORIES TABLE
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  color text default '#389efd',
  icon text default '🔗',
  display_order int default 0
);

-- 2. PLATFORMS TABLE
create table if not exists public.platforms (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  url text not null,
  icon text not null default 'github',
  description text default '',
  category_id uuid references public.categories(id) on delete set null,
  display_order int default 0,
  is_visible boolean default true,
  click_count int default 0,
  button_text text default 'Visit',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 3. PROFILE TABLE
create table if not exists public.profile (
  id uuid primary key default gen_random_uuid(),
  name text default 'Zeyad Muhammad Khalil',
  username text default 'zeyad.tech',
  bio text default 'React Frontend Engineer • Tech Content Creator • DEPI Top Achiever',
  avatar_url text default '',
  verified boolean default true,
  primary_color text default '#389efd',
  accent_color text default '#ff6a71',
  dark_mode boolean default false
);

-- 4. CLICKS TABLE (analytics)
create table if not exists public.clicks (
  id uuid primary key default gen_random_uuid(),
  platform_id uuid references public.platforms(id) on delete cascade,
  clicked_at timestamptz default now()
);

-- 5. ROW LEVEL SECURITY
alter table public.categories enable row level security;
alter table public.platforms enable row level security;
alter table public.profile enable row level security;
alter table public.clicks enable row level security;

-- Public read for all tables
create policy "Public can read categories" on public.categories for select using (true);
create policy "Public can read platforms" on public.platforms for select using (true);
create policy "Public can read profile" on public.profile for select using (true);
create policy "Public can insert clicks" on public.clicks for insert with check (true);

-- Authenticated write for categories
create policy "Auth can manage categories" on public.categories
  for all using (auth.role() = 'authenticated');

-- Authenticated write for platforms
create policy "Auth can manage platforms" on public.platforms
  for all using (auth.role() = 'authenticated');

-- Authenticated write for profile
create policy "Auth can manage profile" on public.profile
  for all using (auth.role() = 'authenticated');

-- Authenticated read clicks
create policy "Auth can read clicks" on public.clicks
  for select using (auth.role() = 'authenticated');

-- 6. SEED DEFAULT PROFILE
insert into public.profile (name, username, bio, verified, primary_color, accent_color)
values (
  'Zeyad Muhammad Khalil',
  'zeyad.tech',
  'React Frontend Engineer • Tech Content Creator • DEPI Top Achiever',
  true,
  '#389efd',
  '#ff6a71'
);

-- 7. SEED CATEGORIES
insert into public.categories (name, color, icon, display_order) values
  ('Portfolio', '#389efd', '💼', 0),
  ('Development', '#10b981', '🛠️', 1),
  ('Social', '#e1306c', '📱', 2),
  ('Content', '#ff0000', '🎬', 3),
  ('Contact', '#25d366', '✉️', 4);

-- 8. SEED PLATFORMS (update URLs to your actual links)
do $$
declare
  cat_portfolio uuid;
  cat_dev uuid;
  cat_social uuid;
  cat_content uuid;
  cat_contact uuid;
begin
  select id into cat_portfolio from public.categories where name = 'Portfolio';
  select id into cat_dev from public.categories where name = 'Development';
  select id into cat_social from public.categories where name = 'Social';
  select id into cat_content from public.categories where name = 'Content';
  select id into cat_contact from public.categories where name = 'Contact';

  insert into public.platforms (name, url, icon, description, category_id, display_order, button_text) values
    ('Portfolio', 'https://zeyadkhalil.dev', 'portfolio', 'My personal portfolio & projects', cat_portfolio, 0, 'View Portfolio'),
    ('GitHub', 'https://github.com/zeyadkhalil', 'github', 'Open source code & repositories', cat_dev, 1, 'View Code'),
    ('Behance', 'https://behance.net/zeyadkhalil', 'behance', 'Design portfolio & case studies', cat_portfolio, 2, 'View Designs'),
    ('Dribbble', 'https://dribbble.com/zeyadkhalil', 'dribbble', 'UI/UX shots & design inspiration', cat_portfolio, 3, 'View Shots'),
    ('LinkedIn', 'https://linkedin.com/in/zeyadkhalil', 'linkedin', 'Professional network & experience', cat_social, 4, 'Connect'),
    ('Instagram', 'https://instagram.com/zeyadkhalil', 'instagram', 'Behind the scenes & life updates', cat_social, 5, 'Follow'),
    ('Facebook', 'https://facebook.com/zeyadkhalil', 'facebook', 'Updates & community', cat_social, 6, 'Follow'),
    ('TikTok', 'https://tiktok.com/@zeyadkhalil', 'tiktok', 'Short tech tips & content', cat_content, 7, 'Watch'),
    ('YouTube', 'https://youtube.com/@zeyadkhalil', 'youtube', 'Full tutorials & tech videos', cat_content, 8, 'Subscribe'),
    ('Discord', 'https://discord.gg/zeyadkhalil', 'discord', 'Join my community server', cat_contact, 9, 'Join'),
    ('WhatsApp', 'https://wa.me/201234567890', 'whatsapp', 'Quick message on WhatsApp', cat_contact, 10, 'Message'),
    ('Email', 'mailto:zeyad@example.com', 'email', 'Reach me directly via email', cat_contact, 11, 'Send Email');
end $$;

-- 9. STORAGE (for avatars)
-- Run this in Supabase Storage UI:
-- Create a bucket named "media" and set it to public
