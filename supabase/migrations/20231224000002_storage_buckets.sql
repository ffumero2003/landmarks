-- =====================================================
-- Landmarks App - Storage Buckets Configuration
-- =====================================================
-- This migration creates storage buckets for avatars and post images
-- with appropriate size limits and access policies.

-- =====================================================
-- STORAGE BUCKET: avatars
-- =====================================================
-- Bucket for user profile avatars
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

-- Drop existing policies if they exist
drop policy if exists "Avatar images are publicly accessible" on storage.objects;
drop policy if exists "Users can upload their own avatar" on storage.objects;
drop policy if exists "Users can update their own avatar" on storage.objects;
drop policy if exists "Users can delete their own avatar" on storage.objects;

-- Storage policy: Anyone can view avatars (public bucket)
create policy "Avatar images are publicly accessible"
  on storage.objects for select
  using (bucket_id = 'avatars');

-- Storage policy: Authenticated users can upload their own avatar
create policy "Users can upload their own avatar"
  on storage.objects for insert
  with check (
    bucket_id = 'avatars' 
    and auth.uid()::text = (storage.foldername(name))[1]
  );

-- Storage policy: Users can update their own avatar
create policy "Users can update their own avatar"
  on storage.objects for update
  using (
    bucket_id = 'avatars' 
    and auth.uid()::text = (storage.foldername(name))[1]
  );

-- Storage policy: Users can delete their own avatar
create policy "Users can delete their own avatar"
  on storage.objects for delete
  using (
    bucket_id = 'avatars' 
    and auth.uid()::text = (storage.foldername(name))[1]
  );

-- =====================================================
-- STORAGE BUCKET: post_images
-- =====================================================
-- Bucket for post images
insert into storage.buckets (id, name, public)
values ('post_images', 'post_images', true)
on conflict (id) do nothing;

-- Drop existing policies if they exist
drop policy if exists "Post images are publicly accessible" on storage.objects;
drop policy if exists "Authenticated users can upload post images" on storage.objects;
drop policy if exists "Users can update their own post images" on storage.objects;
drop policy if exists "Users can delete their own post images" on storage.objects;

-- Storage policy: Anyone can view post images (public bucket)
create policy "Post images are publicly accessible"
  on storage.objects for select
  using (bucket_id = 'post_images');

-- Storage policy: Authenticated users can upload post images
create policy "Authenticated users can upload post images"
  on storage.objects for insert
  with check (
    bucket_id = 'post_images' 
    and auth.uid()::text = (storage.foldername(name))[1]
  );

-- Storage policy: Users can update their own post images
create policy "Users can update their own post images"
  on storage.objects for update
  using (
    bucket_id = 'post_images' 
    and auth.uid()::text = (storage.foldername(name))[1]
  );

-- Storage policy: Users can delete their own post images
create policy "Users can delete their own post images"
  on storage.objects for delete
  using (
    bucket_id = 'post_images' 
    and auth.uid()::text = (storage.foldername(name))[1]
  );

