-- Huzaifa Portfolio / Phase 1. Run once in the Supabase SQL Editor.
create extension if not exists pgcrypto;

-- Admin membership is private. Grant admin membership ONLY from the SQL Editor,
-- never from browser sign-up or user-editable metadata.
create table if not exists public.app_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
revoke all on public.app_admins from anon, authenticated;
alter table public.app_admins enable row level security;

create or replace function public.is_site_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.app_admins where user_id = (select auth.uid())); $$;
revoke all on function public.is_site_admin() from public;
grant execute on function public.is_site_admin() to anon, authenticated;

create table if not exists public.site_settings (
  id text primary key default 'main' check (id='main'),
  site_name text not null default 'Huzaifa Nawaz', logo_text text not null default 'HUZAIFA®',
  availability_text text not null default 'Open for collaborations and new projects.',
  seo_title text not null default 'Huzaifa Nawaz | Graphic Designer', seo_description text not null default '',
  og_image text, favicon text, accent_color text not null default '#19c6bf',
  preloader_enabled boolean not null default true,
  preloader_text text not null default 'Hello, Welcome to my Portfolio',
  preloader_background text not null default '#1e1e1e',
  preloader_silhouette_image text not null default '/images/huzaifa-silhouette.png',
  updated_at timestamptz not null default now()
);
create table if not exists public.hero (
  id text primary key default 'main' check(id='main'),
  small_name text not null, left_word text not null, right_word text not null,
  description text not null, cta_label text not null,
  tags text[] not null default '{}', cutout_image text, background_image text,
  bold_headline text not null default 'GRAPHIC DESIGNER',
  bold_description text not null default '', bold_location text not null default '',
  bold_origin text not null default '', bold_cta text not null default '',
  updated_at timestamptz not null default now()
);
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(), title text not null,
  bullets text[] not null default '{}', position integer not null default 0,
  visible boolean not null default true, created_at timestamptz not null default now()
);
create table if not exists public.about (
  id text primary key default 'main' check (id='main'),
  heading text not null default 'About me', story text not null default '', portrait text,
  services_intro text not null default '', updated_at timestamptz not null default now()
);
create table if not exists public.stats (
  id uuid primary key default gen_random_uuid(), label text not null,
  number numeric(12,2) not null default 0, suffix text not null default '',
  position integer not null default 0, visible boolean not null default true
);
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(), title text not null,
  slug text unique not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text not null default '', cover_url text, category text not null default '',
  published boolean not null default false, featured boolean not null default false,
  position integer not null default 0, created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.project_media (
  id uuid primary key default gen_random_uuid(), project_id uuid not null references public.projects(id) on delete cascade,
  kind text not null check(kind in ('image','video')), url text not null,
  caption text not null default '', tile_size text not null default 'M'
    check(tile_size in ('S','M','L','portrait','landscape')),
  width integer, height integer, blur_data_url text,
  position integer not null default 0, created_at timestamptz not null default now()
);
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(), name text not null,
  role text not null default '', quote text not null, avatar_url text,
  position integer not null default 0, visible boolean not null default true
);
create table if not exists public.contact_info (
  id text primary key default 'main' check(id='main'), email text not null default '',
  phone text not null default '', whatsapp text, linkedin text, facebook text,
  instagram text, behance text, dribbble text, location text not null default '',
  updated_at timestamptz not null default now()
);
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(), name text not null,
  email text not null, service text not null, message text not null,
  is_read boolean not null default false, created_at timestamptz not null default now()
);
create table if not exists public.media (
  id uuid primary key default gen_random_uuid(), storage_path text not null unique,
  url text not null, mime_type text not null, size_bytes bigint not null default 0,
  alt_text text not null default '', created_at timestamptz not null default now()
);
create index if not exists idx_projects_published on public.projects(published, position);
create index if not exists idx_media_project_pos on public.project_media(project_id, position);
create index if not exists idx_inquiries_created on public.inquiries(created_at desc);

-- RLS explicitly enabled on every content table. No client may write without admin membership.
alter table public.site_settings enable row level security;
alter table public.hero enable row level security;
alter table public.services enable row level security;
alter table public.about enable row level security;
alter table public.stats enable row level security;
alter table public.projects enable row level security;
alter table public.project_media enable row level security;
alter table public.testimonials enable row level security;
alter table public.contact_info enable row level security;
alter table public.inquiries enable row level security;
alter table public.media enable row level security;

-- Public-read singleton settings and displayed content.
create policy "settings public read" on public.site_settings for select to anon,authenticated using (true);
create policy "hero public read" on public.hero for select to anon,authenticated using (true);
create policy "services public visible read" on public.services for select to anon,authenticated using (visible or (select public.is_site_admin()));
create policy "about public read" on public.about for select to anon,authenticated using (true);
create policy "stats public visible read" on public.stats for select to anon,authenticated using (visible or (select public.is_site_admin()));
create policy "projects public published read" on public.projects for select to anon,authenticated using (published or (select public.is_site_admin()));
create policy "project media published read" on public.project_media for select to anon,authenticated
  using (exists(select 1 from public.projects p where p.id=project_id and (p.published or (select public.is_site_admin()))));
create policy "testimonials public visible read" on public.testimonials for select to anon,authenticated using (visible or (select public.is_site_admin()));
create policy "contact public read" on public.contact_info for select to anon,authenticated using (true);
create policy "media admin read" on public.media for select to authenticated using ((select public.is_site_admin()));
create policy "inquiries admin read" on public.inquiries for select to authenticated using ((select public.is_site_admin()));

-- Browser writes permitted only to privately authorized admins.
create policy "settings admin write" on public.site_settings for all to authenticated using ((select public.is_site_admin())) with check ((select public.is_site_admin()));
create policy "hero admin write" on public.hero for all to authenticated using ((select public.is_site_admin())) with check ((select public.is_site_admin()));
create policy "services admin write" on public.services for all to authenticated using ((select public.is_site_admin())) with check ((select public.is_site_admin()));
create policy "about admin write" on public.about for all to authenticated using ((select public.is_site_admin())) with check ((select public.is_site_admin()));
create policy "stats admin write" on public.stats for all to authenticated using ((select public.is_site_admin())) with check ((select public.is_site_admin()));
create policy "projects admin write" on public.projects for all to authenticated using ((select public.is_site_admin())) with check ((select public.is_site_admin()));
create policy "project media admin write" on public.project_media for all to authenticated using ((select public.is_site_admin())) with check ((select public.is_site_admin()));
create policy "testimonials admin write" on public.testimonials for all to authenticated using ((select public.is_site_admin())) with check ((select public.is_site_admin()));
create policy "contact admin write" on public.contact_info for all to authenticated using ((select public.is_site_admin())) with check ((select public.is_site_admin()));
create policy "media admin write" on public.media for all to authenticated using ((select public.is_site_admin())) with check ((select public.is_site_admin()));
create policy "inquiries admin update" on public.inquiries for update to authenticated using ((select public.is_site_admin())) with check ((select public.is_site_admin()));
create policy "inquiries admin delete" on public.inquiries for delete to authenticated using ((select public.is_site_admin()));
-- No public INSERT policy for inquiries: use validated, rate-limited server API via service role in Phase 6.

-- Public bucket for published design assets; uploads/deletions require private admin membership.
insert into storage.buckets(id,name,public,file_size_limit)
values ('media','media',true,52428800) on conflict (id) do update set public=true;
create policy "public portfolio assets" on storage.objects for select to anon,authenticated using (bucket_id='media');
create policy "admin upload portfolio assets" on storage.objects for insert to authenticated
 with check (bucket_id='media' and (select public.is_site_admin()));
create policy "admin update portfolio assets" on storage.objects for update to authenticated
 using (bucket_id='media' and (select public.is_site_admin())) with check (bucket_id='media' and (select public.is_site_admin()));
create policy "admin delete portfolio assets" on storage.objects for delete to authenticated
 using (bucket_id='media' and (select public.is_site_admin()));

-- AFTER creating the Supabase Auth user in Dashboard, run with its actual UUID:
-- insert into public.app_admins(user_id) values ('PASTE-USER-UUID-HERE');
-- Warning: public storage objects are readable via direct URL, even when DB projects are unpublished.
-- Keep unpublished/private assets OUT of the public bucket; use signed URLs and private storage if needed.

-- Server-side, cross-instance inquiry throttling. Only the service role may invoke it.
create table if not exists public.contact_rate_limits (
  ip_hash text primary key, window_start timestamptz not null default now(),
  attempts integer not null default 0
);
alter table public.contact_rate_limits enable row level security;
revoke all on public.contact_rate_limits from anon, authenticated;
create or replace function public.check_contact_rate_limit(p_hash text)
returns boolean language plpgsql security definer set search_path = public
as $$
declare n integer;
begin
  if length(p_hash) <> 64 then return false; end if;
  perform pg_advisory_xact_lock(hashtext(p_hash));
  insert into public.contact_rate_limits (ip_hash,window_start,attempts)
  values (p_hash,now(),1)
  on conflict (ip_hash) do update set
    attempts = case when public.contact_rate_limits.window_start < now() - interval '1 hour' then 1 else public.contact_rate_limits.attempts + 1 end,
    window_start = case when public.contact_rate_limits.window_start < now() - interval '1 hour' then now() else public.contact_rate_limits.window_start end
  returning attempts into n;
  return n <= 5;
end;$$;
revoke all on function public.check_contact_rate_limit(text) from public, anon, authenticated;
grant execute on function public.check_contact_rate_limit(text) to service_role;
