# Supabase Database Schema

This directory contains the database schema, migrations, and configuration for the Landmarks app.

## Overview

The Landmarks database schema supports a social platform for sharing images and locations of US national parks. It includes:

- **Profiles**: Public user profiles with avatars and bios
- **Posts**: User-generated content with images and park locations
- **Likes**: User engagement with posts
- **Comments**: Threaded discussion on posts
- **Storage**: Buckets for avatars and post images

## Schema Diagram

```
profiles (1) ──┬─→ (N) posts
               ├─→ (N) likes
               └─→ (N) comments
                        │
posts (1) ─────┬─→ (N) likes
               └─→ (N) comments
                        │
comments (1) ──→ (N) comments (self-referencing for threading)
```

## Migrations

### 20231224000001_initial_schema.sql
Creates the core database tables, indexes, RLS policies, and utility functions:
- Tables: `profiles`, `posts`, `likes`, `comments`
- Indexes for performance optimization
- Row Level Security (RLS) policies for data protection
- Triggers for auto-updating timestamps
- Trigger for auto-creating profiles on user signup

### 20231224000002_storage_buckets.sql
Configures Supabase Storage:
- `avatars` bucket: User profile pictures (2MB limit)
- `post_images` bucket: Post images (10MB limit)
- Storage policies for secure file access

## Setup Instructions

### 1. Install Supabase CLI (if not already installed)

```bash
npm install -g supabase
```

### 2. Link to Your Supabase Project

```bash
supabase link --project-ref tmwlrkythcpcyxugqdeu
```

You'll be prompted to enter your database password.

### 3. Apply Migrations

Run migrations in order:

```bash
supabase db push
```

This will apply all migrations in the `migrations` folder to your Supabase project.

### 4. Verify Schema

Check that all tables were created:

```bash
supabase db diff
```

### 5. (Optional) Seed Test Data

After creating test users through Supabase Auth, update the `seed.sql` file with actual user IDs and run:

```bash
psql -h db.tmwlrkythcpcyxugqdeu.supabase.co -U postgres -d postgres -f supabase/seed.sql
```

Or run through the Supabase Dashboard SQL Editor.

## Row Level Security (RLS)

All tables have RLS enabled with the following policies:

### Profiles
- ✅ **SELECT**: Public (anyone can view)
- ✅ **INSERT**: Own profile only
- ✅ **UPDATE**: Own profile only
- ❌ **DELETE**: Not allowed

### Posts
- ✅ **SELECT**: Public (anyone can view)
- ✅ **INSERT**: Authenticated users
- ✅ **UPDATE**: Own posts only
- ✅ **DELETE**: Own posts only

### Likes
- ✅ **SELECT**: Public (anyone can view)
- ✅ **INSERT**: Authenticated users
- ❌ **UPDATE**: Not allowed
- ✅ **DELETE**: Own likes only

### Comments
- ✅ **SELECT**: Public (anyone can view)
- ✅ **INSERT**: Authenticated users
- ✅ **UPDATE**: Own comments only
- ✅ **DELETE**: Own comments only

## Storage Buckets

### Avatars (`avatars`)
- **Public**: Yes
- **Max File Size**: 2MB
- **Allowed Types**: image/jpeg, image/png, image/webp
- **Path Structure**: `{user_id}/{filename}`

### Post Images (`post_images`)
- **Public**: Yes
- **Max File Size**: 10MB
- **Allowed Types**: image/jpeg, image/png, image/webp
- **Path Structure**: `{user_id}/{filename}`

## TypeScript Integration

The TypeScript types are auto-generated in `/lib/database.types.ts` and integrated with the Supabase client in `/lib/supabase.ts`.

### Usage Example

```typescript
import { supabase } from '@/lib/supabase'
import { Post, PostInsert, PostWithProfile } from '@/lib/database.types'

// Fetch posts with type safety
const { data: posts, error } = await supabase
  .from('posts')
  .select(`
    *,
    profiles (
      username,
      avatar_url
    )
  `)
  .order('created_at', { ascending: false })

// Create a new post
const newPost: PostInsert = {
  user_id: userId,
  image_url: imageUrl,
  park_name: 'Yosemite National Park',
  park_latitude: 37.8651,
  park_longitude: -119.5383,
  caption: 'Beautiful sunset!'
}

const { data, error } = await supabase
  .from('posts')
  .insert(newPost)
  .select()
```

## Database Functions

### handle_updated_at()
Automatically updates the `updated_at` timestamp on tables when rows are modified.

**Applies to**: `profiles`, `posts`, `comments`

### handle_new_user()
Automatically creates a profile entry when a new user signs up through Supabase Auth.

**Trigger**: After insert on `auth.users`
**Action**: Creates profile with `id` and `username` (from email)

## Useful Queries

### Get posts with engagement metrics
```sql
SELECT 
  p.*,
  prof.username,
  prof.avatar_url,
  COUNT(DISTINCT l.id) as likes_count,
  COUNT(DISTINCT c.id) as comments_count
FROM posts p
JOIN profiles prof ON p.user_id = prof.id
LEFT JOIN likes l ON p.id = l.post_id
LEFT JOIN comments c ON p.id = c.post_id
GROUP BY p.id, prof.username, prof.avatar_url
ORDER BY p.created_at DESC;
```

### Get threaded comments for a post
```sql
SELECT 
  c.*,
  prof.username,
  prof.avatar_url
FROM comments c
JOIN profiles prof ON c.user_id = prof.id
WHERE c.post_id = '{post_id}'
ORDER BY c.created_at ASC;
```

### Check if user liked a post
```sql
SELECT EXISTS(
  SELECT 1 FROM likes 
  WHERE post_id = '{post_id}' 
  AND user_id = '{user_id}'
) as user_has_liked;
```

## Maintenance

### Creating New Migrations

```bash
supabase migration new migration_name
```

### Resetting Local Database

```bash
supabase db reset
```

### Backing Up Database

```bash
supabase db dump -f backup.sql
```

## Security Considerations

1. **RLS Enabled**: All tables have Row Level Security enabled
2. **Foreign Key Cascades**: Deleting a user cascades to all related data
3. **Input Validation**: Check constraints on username format and comment length
4. **Storage Policies**: Users can only modify their own files
5. **Authentication Required**: Most write operations require authentication

## Performance Optimizations

1. **Indexes**: Created on frequently queried columns
   - `posts.created_at` (DESC) - Feed queries
   - `posts.user_id` - User profile views
   - `likes.post_id` - Like counts
   - `comments.post_id` - Comment threads
   
2. **Selective Queries**: Use `.select()` to fetch only needed columns

3. **Pagination**: Implement limit/offset for feed queries

## Support

For issues or questions:
1. Check the [Supabase Documentation](https://supabase.com/docs)
2. Review the PRD at `/prd.md`
3. Consult the database types in `/lib/database.types.ts`

