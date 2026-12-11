create table if not exists public.apps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 70),
  description text not null check (char_length(description) between 1 and 500),
  category text not null check (category in ('Study', 'Games', 'Tools')),
  price numeric(7, 2) not null default 0 check (price >= 0 and price <= 999.99),
  author text not null,
  file_path text not null unique,
  status text not null default 'published' check (status in ('published', 'removed')),
  created_at timestamptz not null default now(),
  constraint app_file_path_belongs_to_user check (file_path like user_id::text || '/%'),
  constraint app_file_path_is_g3a check (file_path ~* '\.g3a$')
);

alter table public.apps enable row level security;

create table if not exists public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 50),
  bio text not null default '' check (char_length(bio) <= 240),
  avatar_path text,
  updated_at timestamptz not null default now(),
  constraint profile_avatar_belongs_to_user check (
    avatar_path is null or avatar_path like user_id::text || '/%'
  )
);

alter table public.profiles enable row level security;

drop policy if exists "Developer profiles are public" on public.profiles;
create policy "Developer profiles are public"
  on public.profiles for select
  using (true);

drop policy if exists "Users can create their own profile" on public.profiles;
create policy "Users can create their own profile"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Published apps are visible to everyone" on public.apps;
create policy "Published apps are visible to everyone"
  on public.apps for select
  using (status = 'published' or auth.uid() = user_id);

drop policy if exists "Users can publish their own apps" on public.apps;
create policy "Users can publish their own apps"
  on public.apps for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own apps" on public.apps;
create policy "Users can update their own apps"
  on public.apps for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can remove their own apps" on public.apps;
create policy "Users can remove their own apps"
  on public.apps for delete
  to authenticated
  using (auth.uid() = user_id);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('app-files', 'app-files', true, 2097152, array['application/octet-stream'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('profile-photos', 'profile-photos', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Developer photos are publicly viewable" on storage.objects;
create policy "Developer photos are publicly viewable"
  on storage.objects for select
  using (bucket_id = 'profile-photos');

drop policy if exists "Users can upload their own profile photos" on storage.objects;
create policy "Users can upload their own profile photos"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'profile-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
    and name ~* '\.(jpg|jpeg|png|webp)$'
  );

drop policy if exists "Users can delete their own profile photos" on storage.objects;
create policy "Users can delete their own profile photos"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'profile-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "App files are publicly downloadable" on storage.objects;
create policy "App files are publicly downloadable"
  on storage.objects for select
  using (bucket_id = 'app-files');

drop policy if exists "Users can upload their own app files" on storage.objects;
create policy "Users can upload their own app files"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'app-files'
    and (storage.foldername(name))[1] = auth.uid()::text
    and name ~* '\.g3a$'
  );

drop policy if exists "Users can delete their own app files" on storage.objects;
create policy "Users can delete their own app files"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'app-files'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
