-- =====================================================
-- Landmarks App - Seed Data for Testing
-- =====================================================
-- This file contains sample data for testing the database schema.
-- Run this after applying migrations to populate test data.

-- Note: You'll need to replace the UUIDs below with actual user IDs from your auth.users table
-- or create test users first.

-- Example usage:
-- 1. Create test users through Supabase Auth
-- 2. Copy their UUIDs
-- 3. Update the INSERT statements below
-- 4. Run this seed file

-- =====================================================
-- Sample Profiles
-- =====================================================
-- Uncomment and update UUIDs after creating test users

/*
-- Sample profile 1
insert into public.profiles (id, username, bio, avatar_url)
values 
  ('00000000-0000-0000-0000-000000000001', 'naturelover', 'Adventure seeker and national parks enthusiast 🏔️', null);

-- Sample profile 2
insert into public.profiles (id, username, bio, avatar_url)
values 
  ('00000000-0000-0000-0000-000000000002', 'trailblazer', 'Capturing the beauty of Americas wilderness 📸', null);

-- Sample profile 3
insert into public.profiles (id, username, bio, avatar_url)
values 
  ('00000000-0000-0000-0000-000000000003', 'parkranger', 'Park ranger sharing my favorite spots', null);
*/

-- =====================================================
-- Sample Posts
-- =====================================================
/*
-- Sample post 1: Yosemite
insert into public.posts (user_id, image_url, park_name, park_latitude, park_longitude, caption)
values 
  ('00000000-0000-0000-0000-000000000001', 
   'https://example.com/yosemite.jpg',
   'Yosemite National Park',
   37.8651,
   -119.5383,
   'Half Dome at sunrise - absolutely breathtaking! 🌄');

-- Sample post 2: Yellowstone
insert into public.posts (user_id, image_url, park_name, park_latitude, park_longitude, caption)
values 
  ('00000000-0000-0000-0000-000000000002',
   'https://example.com/yellowstone.jpg',
   'Yellowstone National Park',
   44.4280,
   -110.5885,
   'Old Faithful never disappoints! The power of nature 💦');

-- Sample post 3: Grand Canyon
insert into public.posts (user_id, image_url, park_name, park_latitude, park_longitude, caption)
values 
  ('00000000-0000-0000-0000-000000000003',
   'https://example.com/grandcanyon.jpg',
   'Grand Canyon National Park',
   36.1069,
   -112.1129,
   'Sunset at the South Rim - pure magic ✨');

-- Sample post 4: Zion
insert into public.posts (user_id, image_url, park_name, park_latitude, park_longitude, caption)
values 
  ('00000000-0000-0000-0000-000000000001',
   'https://example.com/zion.jpg',
   'Zion National Park',
   37.2982,
   -113.0263,
   'Angels Landing hike conquered! What a view 🏔️');
*/

-- =====================================================
-- Sample Likes
-- =====================================================
/*
-- User 2 likes User 1's Yosemite post
insert into public.likes (post_id, user_id)
select id, '00000000-0000-0000-0000-000000000002'
from public.posts 
where park_name = 'Yosemite National Park' 
limit 1;

-- User 3 likes User 1's Yosemite post
insert into public.likes (post_id, user_id)
select id, '00000000-0000-0000-0000-000000000003'
from public.posts 
where park_name = 'Yosemite National Park' 
limit 1;

-- User 1 likes User 2's Yellowstone post
insert into public.likes (post_id, user_id)
select id, '00000000-0000-0000-0000-000000000001'
from public.posts 
where park_name = 'Yellowstone National Park' 
limit 1;
*/

-- =====================================================
-- Sample Comments
-- =====================================================
/*
-- Comment on Yosemite post
insert into public.comments (post_id, user_id, content)
select id, '00000000-0000-0000-0000-000000000002', 'Amazing shot! What camera did you use?'
from public.posts 
where park_name = 'Yosemite National Park' 
limit 1;

-- Reply to previous comment (threaded)
insert into public.comments (post_id, user_id, content, parent_comment_id)
select 
  p.id,
  '00000000-0000-0000-0000-000000000001',
  'Thanks! I used a Canon EOS R5 with a 24-70mm lens 📷',
  c.id
from public.posts p
cross join public.comments c
where p.park_name = 'Yosemite National Park'
  and c.content like '%camera%'
limit 1;

-- Comment on Grand Canyon post
insert into public.comments (post_id, user_id, content)
select id, '00000000-0000-0000-0000-000000000001', 'This is on my bucket list! Any tips for first-timers?'
from public.posts 
where park_name = 'Grand Canyon National Park' 
limit 1;
*/

-- =====================================================
-- Query Examples for Testing
-- =====================================================
-- Uncomment these to test your data after seeding

-- Get all posts with profile info and engagement counts
/*
select 
  p.*,
  prof.username,
  prof.avatar_url,
  count(distinct l.id) as likes_count,
  count(distinct c.id) as comments_count
from public.posts p
join public.profiles prof on p.user_id = prof.id
left join public.likes l on p.id = l.post_id
left join public.comments c on p.id = c.post_id
group by p.id, prof.username, prof.avatar_url
order by p.created_at desc;
*/

-- Get comments with replies (threaded)
/*
select 
  c.*,
  prof.username,
  prof.avatar_url,
  parent.content as parent_comment_content
from public.comments c
join public.profiles prof on c.user_id = prof.id
left join public.comments parent on c.parent_comment_id = parent.id
order by c.created_at asc;
*/

-- Get user profile with post count
/*
select 
  prof.*,
  count(p.id) as posts_count
from public.profiles prof
left join public.posts p on prof.id = p.user_id
group by prof.id
order by posts_count desc;
*/

