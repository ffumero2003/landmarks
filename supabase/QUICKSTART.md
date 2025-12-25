# Quick Start Guide - Landmarks Database

This guide will help you get started with the Landmarks database schema quickly.

## Prerequisites

1. Supabase project set up (ID: `tmwlrkythcpcyxugqdeu`)
2. Environment variables configured in `.env`:
   ```
   EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
   EXPO_PUBLIC_SUPABASE_KEY=your_anon_key
   ```

## Step 1: Apply Migrations

```bash
# Install Supabase CLI if needed
npm install -g supabase

# Link to your project
supabase link --project-ref tmwlrkythcpcyxugqdeu

# Push migrations to Supabase
supabase db push
```

## Step 2: Set Up Storage Buckets

The storage buckets will be created automatically by the migrations. Verify they exist in the Supabase Dashboard under Storage.

**Buckets created:**
- `avatars` - Profile pictures (2MB max)
- `post_images` - Post images (10MB max)

## Step 3: Using in Your React Native App

### Import the helpers

```typescript
import { supabase } from '@/lib/supabase'
import {
  getFeedPosts,
  createPost,
  likePost,
  createComment,
  uploadPostImage,
  getProfile,
  updateProfile,
} from '@/lib/database.queries'
```

### Example: Display Feed

```typescript
import { useEffect, useState } from 'react'
import { getFeedPosts } from '@/lib/database.queries'
import type { PostWithProfile } from '@/lib/database.types'

function FeedScreen() {
  const [posts, setPosts] = useState<PostWithProfile[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadFeed()
  }, [])

  async function loadFeed() {
    const { data, error } = await getFeedPosts(20, 0)
    if (data) setPosts(data)
    if (error) console.error('Error loading feed:', error)
    setLoading(false)
  }

  return (
    <FlatList
      data={posts}
      renderItem={({ item }) => <PostCard post={item} />}
      keyExtractor={(item) => item.id}
      refreshing={loading}
      onRefresh={loadFeed}
    />
  )
}
```

### Example: Create a Post

```typescript
import { createPost, uploadPostImage } from '@/lib/database.queries'
import * as ImagePicker from 'expo-image-picker'

async function handleCreatePost() {
  // 1. Pick an image
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: true,
    aspect: [4, 3],
    quality: 0.8,
  })

  if (result.canceled) return

  // 2. Upload image to storage
  const { data: session } = await supabase.auth.getSession()
  if (!session?.session?.user) return

  const userId = session.session.user.id
  const imageUri = result.assets[0].uri
  
  // Convert URI to blob
  const response = await fetch(imageUri)
  const blob = await response.blob()
  
  const { data: uploadData, error: uploadError } = await uploadPostImage(
    userId,
    blob,
    'jpg'
  )

  if (uploadError) {
    console.error('Upload error:', uploadError)
    return
  }

  // 3. Create post record
  const { data: post, error: postError } = await createPost({
    user_id: userId,
    image_url: uploadData!.url,
    park_name: 'Yosemite National Park',
    park_latitude: 37.8651,
    park_longitude: -119.5383,
    caption: 'Amazing sunset at Half Dome! 🌄',
  })

  if (postError) {
    console.error('Post error:', postError)
    return
  }

  console.log('Post created:', post)
}
```

### Example: Like a Post

```typescript
import { likePost, unlikePost, hasUserLikedPost } from '@/lib/database.queries'

async function handleLikeToggle(postId: string) {
  const { data: session } = await supabase.auth.getSession()
  if (!session?.session?.user) return

  const userId = session.session.user.id

  // Check if already liked
  const { hasLiked } = await hasUserLikedPost(postId, userId)

  if (hasLiked) {
    await unlikePost(postId, userId)
  } else {
    await likePost(postId, userId)
  }

  // Refresh UI
  // ...
}
```

### Example: Add a Comment

```typescript
import { createComment } from '@/lib/database.queries'

async function handleAddComment(postId: string, content: string) {
  const { data: session } = await supabase.auth.getSession()
  if (!session?.session?.user) return

  const userId = session.session.user.id

  const { data: comment, error } = await createComment({
    post_id: postId,
    user_id: userId,
    content: content,
    parent_comment_id: null, // Set to comment ID for replies
  })

  if (error) {
    console.error('Comment error:', error)
    return
  }

  console.log('Comment added:', comment)
}
```

### Example: Update Profile

```typescript
import { updateProfile, uploadAvatar } from '@/lib/database.queries'
import * as ImagePicker from 'expo-image-picker'

async function handleUpdateProfile(username: string, bio: string) {
  const { data: session } = await supabase.auth.getSession()
  if (!session?.session?.user) return

  const userId = session.session.user.id

  const { data, error } = await updateProfile(userId, {
    username,
    bio,
  })

  if (error) {
    console.error('Update error:', error)
    return
  }

  console.log('Profile updated:', data)
}

async function handleUpdateAvatar() {
  // Pick an image
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.8,
  })

  if (result.canceled) return

  const { data: session } = await supabase.auth.getSession()
  if (!session?.session?.user) return

  const userId = session.session.user.id
  const imageUri = result.assets[0].uri
  
  // Convert to blob
  const response = await fetch(imageUri)
  const blob = await response.blob()
  
  // Upload avatar
  const { data: uploadData, error: uploadError } = await uploadAvatar(
    userId,
    blob,
    'jpg'
  )

  if (uploadError) {
    console.error('Upload error:', uploadError)
    return
  }

  // Update profile with new avatar URL
  await updateProfile(userId, {
    avatar_url: uploadData!.url,
  })
}
```

### Example: Real-time Subscriptions

```typescript
import { useEffect } from 'react'
import { supabase } from '@/lib/supabase'

function usePostUpdates(postId: string) {
  useEffect(() => {
    // Subscribe to likes on this post
    const likesChannel = supabase
      .channel(`post-${postId}-likes`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'likes',
          filter: `post_id=eq.${postId}`,
        },
        (payload) => {
          console.log('Like change:', payload)
          // Update UI
        }
      )
      .subscribe()

    // Subscribe to comments on this post
    const commentsChannel = supabase
      .channel(`post-${postId}-comments`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'comments',
          filter: `post_id=eq.${postId}`,
        },
        (payload) => {
          console.log('New comment:', payload)
          // Update UI
        }
      )
      .subscribe()

    // Cleanup
    return () => {
      likesChannel.unsubscribe()
      commentsChannel.unsubscribe()
    }
  }, [postId])
}
```

## Step 4: Testing with Seed Data

1. Create test users through Supabase Auth Dashboard
2. Copy their user IDs
3. Update `supabase/seed.sql` with the actual IDs
4. Run the seed file:

```bash
# Using psql
psql -h db.tmwlrkythcpcyxugqdeu.supabase.co -U postgres -d postgres -f supabase/seed.sql

# Or run through Supabase Dashboard SQL Editor
```

## Common Patterns

### Pagination

```typescript
const [page, setPage] = useState(0)
const PAGE_SIZE = 20

async function loadMorePosts() {
  const { data } = await getFeedPosts(PAGE_SIZE, page * PAGE_SIZE)
  setPage(page + 1)
  // Append to existing posts
}
```

### Error Handling

```typescript
async function safeQuery() {
  const { data, error } = await getFeedPosts()
  
  if (error) {
    // Check error type
    if (error.code === 'PGRST116') {
      // No rows returned
      return { data: [], error: null }
    }
    
    console.error('Database error:', error.message)
    // Show user-friendly error
    Alert.alert('Error', 'Failed to load posts. Please try again.')
    return { data: null, error }
  }
  
  return { data, error: null }
}
```

### Optimistic Updates

```typescript
async function optimisticLike(postId: string, userId: string) {
  // Update UI immediately
  setPosts(posts.map(p => 
    p.id === postId 
      ? { ...p, likes_count: p.likes_count + 1, user_has_liked: true }
      : p
  ))
  
  // Make API call
  const { error } = await likePost(postId, userId)
  
  if (error) {
    // Revert on error
    setPosts(posts.map(p => 
      p.id === postId 
        ? { ...p, likes_count: p.likes_count - 1, user_has_liked: false }
        : p
    ))
  }
}
```

## Troubleshooting

### "relation does not exist" error
- Make sure migrations are applied: `supabase db push`
- Check you're connected to the right project

### "permission denied" error
- Verify RLS policies are applied
- Check user is authenticated: `supabase.auth.getSession()`

### Storage upload fails
- Verify storage buckets exist
- Check file size limits (2MB for avatars, 10MB for posts)
- Ensure user is authenticated

### Type errors
- Regenerate types if schema changed: See Supabase docs
- Check imports from `@/lib/database.types`

## Next Steps

- Review the full [README](./README.md) for detailed schema documentation
- Check [database.queries.ts](../lib/database.queries.ts) for all available helpers
- Explore [database.types.ts](../lib/database.types.ts) for TypeScript types
- Read the [PRD](../prd.md) for product requirements

## Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Supabase JavaScript Client](https://supabase.com/docs/reference/javascript)
- [React Native with Supabase](https://supabase.com/docs/guides/getting-started/tutorials/with-expo-react-native)
- [Row Level Security Guide](https://supabase.com/docs/guides/auth/row-level-security)

