-- =====================================================
-- Landmarks App - Initial Database Schema
-- =====================================================
-- This migration creates the complete database schema for the Landmarks social app
-- including profiles, posts, likes, comments, and associated RLS policies.

-- =====================================================
-- TABLE: profiles
-- =====================================================
-- Stores public social profile information for each user
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  username text unique not null,
  bio text,
  avatar_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  
  constraint username_length check (char_length(username) >= 3 and char_length(username) <= 30),
  constraint username_format check (username ~* '^[a-zA-Z0-9_]+$')
);

-- =====================================================
-- TABLE: posts
-- =====================================================
-- Stores user posts with images and national park locations
create table if not exists public.posts (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  image_url text not null,
  park_name text not null,
  park_latitude decimal(10, 8),
  park_longitude decimal(11, 8),
  caption text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Index for efficient feed queries (sorted by most recent)
create index if not exists posts_created_at_idx on public.posts(created_at desc);
-- Index for user profile views
create index if not exists posts_user_id_idx on public.posts(user_id);

-- =====================================================
-- TABLE: likes
-- =====================================================
-- Tracks which users liked which posts
create table if not exists public.likes (
  id uuid default gen_random_uuid() primary key,
  post_id uuid references public.posts(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  
  unique(post_id, user_id)
);

-- Indexes for efficient queries
create index if not exists likes_post_id_idx on public.likes(post_id);
create index if not exists likes_user_id_idx on public.likes(user_id);

-- =====================================================
-- TABLE: comments
-- =====================================================
-- Stores comments with support for threaded replies
create table if not exists public.comments (
  id uuid default gen_random_uuid() primary key,
  post_id uuid references public.posts(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  content text not null,
  parent_comment_id uuid references public.comments(id) on delete cascade,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  
  constraint content_length check (char_length(content) >= 1 and char_length(content) <= 1000)
);

-- Indexes for efficient queries
create index if not exists comments_post_id_idx on public.comments(post_id);
create index if not exists comments_parent_id_idx on public.comments(parent_comment_id);

-- =====================================================
-- ROW LEVEL SECURITY POLICIES
-- =====================================================

-- Enable RLS on all tables
alter table public.profiles enable row level security;
alter table public.posts enable row level security;
alter table public.likes enable row level security;
alter table public.comments enable row level security;

-- -----------------------------------------------------
-- RLS Policies: profiles
-- -----------------------------------------------------

-- Drop existing policies if they exist
drop policy if exists "Profiles are viewable by everyone" on public.profiles;
drop policy if exists "Users can insert own profile" on public.profiles;
drop policy if exists "Users can update own profile" on public.profiles;

-- Anyone can view profiles (public social profiles)
create policy "Profiles are viewable by everyone"
  on public.profiles for select
  using (true);

-- Users can insert their own profile
create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

-- Users can update their own profile
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- -----------------------------------------------------
-- RLS Policies: posts
-- -----------------------------------------------------

-- Drop existing policies if they exist
drop policy if exists "Posts are viewable by everyone" on public.posts;
drop policy if exists "Users can create posts" on public.posts;
drop policy if exists "Users can update own posts" on public.posts;
drop policy if exists "Users can delete own posts" on public.posts;

-- Anyone can view posts
create policy "Posts are viewable by everyone"
  on public.posts for select
  using (true);

-- Authenticated users can create posts
create policy "Users can create posts"
  on public.posts for insert
  with check (auth.uid() = user_id);

-- Users can update their own posts
create policy "Users can update own posts"
  on public.posts for update
  using (auth.uid() = user_id);

-- Users can delete their own posts
create policy "Users can delete own posts"
  on public.posts for delete
  using (auth.uid() = user_id);

-- -----------------------------------------------------
-- RLS Policies: likes
-- -----------------------------------------------------

-- Drop existing policies if they exist
drop policy if exists "Likes are viewable by everyone" on public.likes;
drop policy if exists "Users can create likes" on public.likes;
drop policy if exists "Users can delete own likes" on public.likes;

-- Anyone can view likes
create policy "Likes are viewable by everyone"
  on public.likes for select
  using (true);

-- Authenticated users can create likes
create policy "Users can create likes"
  on public.likes for insert
  with check (auth.uid() = user_id);

-- Users can delete their own likes
create policy "Users can delete own likes"
  on public.likes for delete
  using (auth.uid() = user_id);

-- -----------------------------------------------------
-- RLS Policies: comments
-- -----------------------------------------------------

-- Drop existing policies if they exist
drop policy if exists "Comments are viewable by everyone" on public.comments;
drop policy if exists "Users can create comments" on public.comments;
drop policy if exists "Users can update own comments" on public.comments;
drop policy if exists "Users can delete own comments" on public.comments;

-- Anyone can view comments
create policy "Comments are viewable by everyone"
  on public.comments for select
  using (true);

-- Authenticated users can create comments
create policy "Users can create comments"
  on public.comments for insert
  with check (auth.uid() = user_id);

-- Users can update their own comments
create policy "Users can update own comments"
  on public.comments for update
  using (auth.uid() = user_id);

-- Users can delete their own comments
create policy "Users can delete own comments"
  on public.comments for delete
  using (auth.uid() = user_id);

-- =====================================================
-- DATABASE FUNCTIONS
-- =====================================================

-- -----------------------------------------------------
-- Function: Auto-update updated_at timestamp
-- -----------------------------------------------------
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- Apply trigger to relevant tables
drop trigger if exists handle_updated_at on public.profiles;
create trigger handle_updated_at before update on public.profiles
  for each row execute procedure public.handle_updated_at();

drop trigger if exists handle_updated_at on public.posts;
create trigger handle_updated_at before update on public.posts
  for each row execute procedure public.handle_updated_at();

drop trigger if exists handle_updated_at on public.comments;
create trigger handle_updated_at before update on public.comments
  for each row execute procedure public.handle_updated_at();

-- -----------------------------------------------------
-- Function: Auto-create profile on user signup
-- -----------------------------------------------------
create or replace function public.handle_new_user()
returns trigger as $$
declare
  base_username text;
  final_username text;
  counter int := 0;
begin
  -- Extract username from email and sanitize it
  -- Remove everything after @ and replace invalid chars with underscore
  base_username := regexp_replace(
    split_part(new.email, '@', 1),
    '[^a-zA-Z0-9_]',
    '_',
    'g'
  );
  
  -- Ensure it meets minimum length of 3 characters
  if length(base_username) < 3 then
    base_username := 'user_' || substring(new.id::text, 1, 8);
  end if;
  
  -- Ensure username is unique by appending counter if needed
  final_username := base_username;
  while exists (select 1 from public.profiles where username = final_username) loop
    counter := counter + 1;
    final_username := base_username || '_' || counter;
  end loop;
  
  insert into public.profiles (id, username)
  values (new.id, final_username);
  
  return new;
end;
$$ language plpgsql security definer;

-- Trigger on auth.users creation
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

