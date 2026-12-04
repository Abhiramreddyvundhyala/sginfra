-- SG INFRA PROJECTS — Supabase schema
-- Run this once in the Supabase SQL editor (Dashboard → SQL → New query).
--
-- Then:
-- 1. Authentication → Providers → Email: turn OFF "Enable sign ups" after the admin exists.
-- 2. Authentication → Users → Add user. Use the real admin email and a strong password.
--    Turn ON "Auto Confirm User".
-- 3. Copy Project URL and the anon public key into .env (see .env.example) and restart the app.
-- 4. Sign in once on the website. The first confirmed user becomes the only admin.
--
-- Optional, if you would rather assign the admin yourself:
--   insert into public.admins (user_id)
--   select id from auth.users where email = 'you@example.com';

create table if not exists public.properties (
  id text primary key,
  slug text not null unique,
  name text not null,
  category text not null check (category in ('own', 'partner')),
  developer_name text,
  type text not null,
  status text not null,
  city text not null,
  area text not null,
  price_from numeric not null default 0,
  size_range text not null default '',
  configuration text not null default '',
  rera_no text,
  short_desc text not null default '',
  description text not null default '',
  amenities text[] not null default '{}',
  highlights text[] not null default '{}',
  images text[] not null default '{}',
  videos text[] not null default '{}',
  cover_index integer not null default 0,
  brochure_url text,
  map_url text,
  featured boolean not null default false,
  sold boolean not null default false,
  published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.enquiries (
  id text primary key,
  name text not null,
  phone text not null,
  email text,
  country text,
  interest text not null,
  budget text,
  message text,
  property_ref text,
  status text not null default 'New' check (status in ('New', 'Contacted', 'Closed')),
  created_at timestamptz not null default now(),
  constraint enquiries_name_len check (char_length(name) between 1 and 80),
  constraint enquiries_phone_len check (char_length(phone) between 5 and 30),
  constraint enquiries_email_len check (email is null or char_length(email) <= 120),
  constraint enquiries_interest_len check (char_length(interest) between 1 and 80),
  constraint enquiries_message_len check (message is null or char_length(message) <= 1000)
);

create table if not exists public.site_settings (
  id text primary key,
  stats jsonb not null,
  phone text not null,
  whatsapp text not null,
  email text not null,
  addresses text[] not null default '{}',
  socials jsonb not null default '[]'::jsonb
);

create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.properties add column if not exists sold boolean not null default false;

create index if not exists properties_published_created_idx
  on public.properties (published, created_at desc);

create index if not exists enquiries_created_idx
  on public.enquiries (created_at desc);

alter table public.properties enable row level security;
alter table public.enquiries enable row level security;
alter table public.site_settings enable row level security;
alter table public.admins enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admins where user_id = auth.uid()
  );
$$;

create or replace function public.claim_admin()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'Not signed in';
  end if;
  perform pg_advisory_xact_lock(841234);
  if exists (select 1 from public.admins) then
    raise exception 'An admin already exists';
  end if;
  insert into public.admins (user_id) values (auth.uid());
end;
$$;

revoke all on function public.is_admin() from public;
revoke all on function public.claim_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.claim_admin() to authenticated;

drop policy if exists "read properties" on public.properties;
drop policy if exists "admin inserts properties" on public.properties;
drop policy if exists "admin updates properties" on public.properties;
drop policy if exists "admin deletes properties" on public.properties;
drop policy if exists "submit enquiry" on public.enquiries;
drop policy if exists "admin reads enquiries" on public.enquiries;
drop policy if exists "admin updates enquiries" on public.enquiries;
drop policy if exists "admin deletes enquiries" on public.enquiries;
drop policy if exists "read settings" on public.site_settings;
drop policy if exists "admin inserts settings" on public.site_settings;
drop policy if exists "admin updates settings" on public.site_settings;
drop policy if exists "read own admin row" on public.admins;

create policy "read properties"
  on public.properties for select
  to anon, authenticated
  using (published = true or public.is_admin());

create policy "admin inserts properties"
  on public.properties for insert
  to authenticated
  with check (public.is_admin());

create policy "admin updates properties"
  on public.properties for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "admin deletes properties"
  on public.properties for delete
  to authenticated
  using (public.is_admin());

create policy "submit enquiry"
  on public.enquiries for insert
  to anon, authenticated
  with check (status = 'New');

create policy "admin reads enquiries"
  on public.enquiries for select
  to authenticated
  using (public.is_admin());

create policy "admin updates enquiries"
  on public.enquiries for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "admin deletes enquiries"
  on public.enquiries for delete
  to authenticated
  using (public.is_admin());

create policy "read settings"
  on public.site_settings for select
  to anon, authenticated
  using (true);

create policy "admin inserts settings"
  on public.site_settings for insert
  to authenticated
  with check (public.is_admin());

create policy "admin updates settings"
  on public.site_settings for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "read own admin row"
  on public.admins for select
  to authenticated
  using (user_id = auth.uid());

grant select on public.properties to anon, authenticated;
grant insert, update, delete on public.properties to authenticated;
grant insert on public.enquiries to anon, authenticated;
grant select, update, delete on public.enquiries to authenticated;
grant select on public.site_settings to anon, authenticated;
grant insert, update on public.site_settings to authenticated;
grant select on public.admins to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'property-media',
  'property-media',
  true,
  104857600,
  array[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'video/mp4',
    'video/webm',
    'video/quicktime',
    'application/pdf'
  ]
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "public reads property media" on storage.objects;
drop policy if exists "admin uploads property media" on storage.objects;
drop policy if exists "admin updates property media" on storage.objects;
drop policy if exists "admin deletes property media" on storage.objects;

create policy "public reads property media"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'property-media');

create policy "admin uploads property media"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'property-media' and public.is_admin());

create policy "admin updates property media"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'property-media' and public.is_admin())
  with check (bucket_id = 'property-media' and public.is_admin());

create policy "admin deletes property media"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'property-media' and public.is_admin());

insert into public.site_settings (id, stats, phone, whatsapp, email, addresses, socials)
values (
  'default',
  '[
    {"value":"10","suffix":"+","label":"Years of Experience"},
    {"value":"2","suffix":"","label":"Cities — Nirmal to Hyderabad"},
    {"value":"12","suffix":"+","label":"Own & Partner Developments"},
    {"value":"800","suffix":"+","label":"Families & Investors Served"}
  ]'::jsonb,
  '+91 XXXXX XXXXX',
  '+91 XXXXX XXXXX',
  'hello@sginfraprojects.in',
  array[
    'Nirmal Office: Main Road, Nirmal, Telangana — 504106',
    'Hyderabad Office: Kukatpally, Hyderabad, Telangana — 500072'
  ],
  '[
    {"label":"Instagram","url":"#"},
    {"label":"LinkedIn","url":"#"},
    {"label":"Facebook","url":"#"}
  ]'::jsonb
)
on conflict (id) do nothing;
