/**
 * Database Query Helpers
 * Reusable functions for common database operations
 */

import { supabase } from './supabase'
import type {
  Profile,
  ProfileInsert,
  ProfileUpdate,
  Post,
  PostInsert,
  PostUpdate,
  PostWithProfile,
  Comment,
  CommentInsert,
  CommentWithProfile,
} from './database.types'

// =====================================================
// PROFILE QUERIES
// =====================================================

/**
 * Get a profile by user ID
 */
export async function getProfile(userId: string) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()

  return { data, error }
}

/**
 * Get a profile by username
 */
export async function getProfileByUsername(username: string) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('username', username)
    .single()

  return { data, error }
}

/**
 * Update profile
 */
export async function updateProfile(userId: string, updates: ProfileUpdate) {
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select()
    .single()

  return { data, error }
}

/**
 * Get profile with post count
 */
export async function getProfileWithStats(userId: string) {
  const { data: profile, error: profileError } = await getProfile(userId)
  
  if (profileError) return { data: null, error: profileError }

  const { count, error: countError } = await supabase
    .from('posts')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)

  if (countError) return { data: null, error: countError }

  return {
    data: { ...profile, posts_count: count ?? 0 },
    error: null,
  }
}

// =====================================================
// POST QUERIES
// =====================================================

/**
 * Get posts for feed with profile info and engagement counts
 */
export async function getFeedPosts(limit = 20, offset = 0) {
  const { data, error } = await supabase
    .from('posts')
    .select(`
      *,
      profiles:user_id (
        id,
        username,
        avatar_url
      )
    `)
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (error) {
    return { data: null, error }
  }

  if (!data) {
    return { data: [], error: null }
  }

  // Get likes and comments counts separately for better performance
  try {
    const postsWithCounts = await Promise.all(
      data.map(async (post) => {
        const [likes, comments] = await Promise.all([
          supabase
            .from('likes')
            .select('*', { count: 'exact', head: true })
            .eq('post_id', post.id),
          supabase
            .from('comments')
            .select('*', { count: 'exact', head: true })
            .eq('post_id', post.id),
        ])

        // Check for errors in count queries and fail fast
        if (likes.error) {
          throw new Error(`Failed to fetch likes count for post ${post.id}: ${likes.error.message}`)
        }
        if (comments.error) {
          throw new Error(`Failed to fetch comments count for post ${post.id}: ${comments.error.message}`)
        }

        return {
          ...post,
          likes_count: likes.count ?? 0,
          comments_count: comments.count ?? 0,
        }
      })
    )

    return { data: postsWithCounts, error: null }
  } catch (err) {
    return { 
      data: null, 
      error: { 
        message: err instanceof Error ? err.message : 'Failed to fetch engagement counts',
        code: 'ENGAGEMENT_COUNT_ERROR'
      } as any
    }
  }
}

/**
 * Get a single post with full details
 */
export async function getPost(postId: string) {
  const { data, error } = await supabase
    .from('posts')
    .select(`
      *,
      profiles:user_id (
        id,
        username,
        avatar_url
      )
    `)
    .eq('id', postId)
    .single()

  if (error) {
    return { data: null, error }
  }

  if (!data) {
    return { data: null, error: { message: 'Post not found', code: 'NOT_FOUND' } as any }
  }

  try {
    const [likes, comments] = await Promise.all([
      supabase
        .from('likes')
        .select('*', { count: 'exact', head: true })
        .eq('post_id', postId),
      supabase
        .from('comments')
        .select('*', { count: 'exact', head: true })
        .eq('post_id', postId),
    ])

    // Check for errors in count queries
    if (likes.error) {
      throw new Error(`Failed to fetch likes count: ${likes.error.message}`)
    }
    if (comments.error) {
      throw new Error(`Failed to fetch comments count: ${comments.error.message}`)
    }

    return {
      data: {
        ...data,
        likes_count: likes.count ?? 0,
        comments_count: comments.count ?? 0,
      },
      error: null,
    }
  } catch (err) {
    return {
      data: null,
      error: {
        message: err instanceof Error ? err.message : 'Failed to fetch engagement counts',
        code: 'ENGAGEMENT_COUNT_ERROR'
      } as any
    }
  }
}

/**
 * Get posts by user ID
 */
export async function getUserPosts(userId: string, limit = 20, offset = 0) {
  const { data, error } = await supabase
    .from('posts')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  return { data, error }
}

/**
 * Create a new post
 */
export async function createPost(post: PostInsert) {
  const { data, error } = await supabase
    .from('posts')
    .insert(post)
    .select()
    .single()

  return { data, error }
}

/**
 * Update a post
 */
export async function updatePost(postId: string, updates: PostUpdate) {
  const { data, error } = await supabase
    .from('posts')
    .update(updates)
    .eq('id', postId)
    .select()
    .single()

  return { data, error }
}

/**
 * Delete a post
 */
export async function deletePost(postId: string) {
  const { error } = await supabase
    .from('posts')
    .delete()
    .eq('id', postId)

  return { error }
}

// =====================================================
// LIKE QUERIES
// =====================================================

/**
 * Check if user has liked a post
 */
export async function hasUserLikedPost(postId: string, userId: string) {
  const { data, error } = await supabase
    .from('likes')
    .select('id')
    .eq('post_id', postId)
    .eq('user_id', userId)
    .maybeSingle()

  return { hasLiked: !!data, error }
}

/**
 * Like a post
 */
export async function likePost(postId: string, userId: string) {
  const { data, error } = await supabase
    .from('likes')
    .insert({ post_id: postId, user_id: userId })
    .select()
    .single()

  return { data, error }
}

/**
 * Unlike a post
 */
export async function unlikePost(postId: string, userId: string) {
  const { error } = await supabase
    .from('likes')
    .delete()
    .eq('post_id', postId)
    .eq('user_id', userId)

  return { error }
}

/**
 * Toggle like on a post
 */
export async function toggleLike(postId: string, userId: string) {
  const { hasLiked } = await hasUserLikedPost(postId, userId)

  if (hasLiked) {
    return await unlikePost(postId, userId)
  } else {
    return await likePost(postId, userId)
  }
}

// =====================================================
// COMMENT QUERIES
// =====================================================

/**
 * Get comments for a post (with nested replies)
 */
export async function getPostComments(postId: string) {
  const { data, error } = await supabase
    .from('comments')
    .select(`
      *,
      profiles:user_id (
        id,
        username,
        avatar_url
      )
    `)
    .eq('post_id', postId)
    .order('created_at', { ascending: true })

  if (data) {
    // Organize comments into threads
    const commentMap = new Map()
    const rootComments: CommentWithProfile[] = []

    // First pass: create map of all comments
    data.forEach((comment) => {
      commentMap.set(comment.id, { ...comment, replies: [] })
    })

    // Second pass: organize into tree structure
    data.forEach((comment) => {
      const commentWithReplies = commentMap.get(comment.id)
      if (comment.parent_comment_id) {
        const parent = commentMap.get(comment.parent_comment_id)
        if (parent) {
          parent.replies.push(commentWithReplies)
        }
      } else {
        rootComments.push(commentWithReplies)
      }
    })

    return { data: rootComments, error: null }
  }

  return { data, error }
}

/**
 * Create a comment
 */
export async function createComment(comment: CommentInsert) {
  const { data, error } = await supabase
    .from('comments')
    .insert(comment)
    .select(`
      *,
      profiles:user_id (
        id,
        username,
        avatar_url
      )
    `)
    .single()

  return { data, error }
}

/**
 * Update a comment
 */
export async function updateComment(commentId: string, content: string) {
  const { data, error } = await supabase
    .from('comments')
    .update({ content })
    .eq('id', commentId)
    .select()
    .single()

  return { data, error }
}

/**
 * Delete a comment
 */
export async function deleteComment(commentId: string) {
  const { error } = await supabase
    .from('comments')
    .delete()
    .eq('id', commentId)

  return { error }
}

// =====================================================
// STORAGE QUERIES
// =====================================================

/**
 * Upload avatar image
 */
export async function uploadAvatar(userId: string, file: File | Blob, fileExt: string) {
  const filePath = `${userId}/avatar.${fileExt}`

  const { data, error } = await supabase.storage
    .from('avatars')
    .upload(filePath, file, { upsert: true })

  if (error) return { data: null, error }

  const { data: urlData } = supabase.storage
    .from('avatars')
    .getPublicUrl(filePath)

  return { data: { path: filePath, url: urlData.publicUrl }, error: null }
}

/**
 * Upload post image
 */
export async function uploadPostImage(
  userId: string,
  file: File | Blob,
  fileExt: string
) {
  const fileName = `${Date.now()}.${fileExt}`
  const filePath = `${userId}/${fileName}`

  const { data, error } = await supabase.storage
    .from('post_images')
    .upload(filePath, file)

  if (error) return { data: null, error }

  const { data: urlData } = supabase.storage
    .from('post_images')
    .getPublicUrl(filePath)

  return { data: { path: filePath, url: urlData.publicUrl }, error: null }
}

/**
 * Delete image from storage
 */
export async function deleteImage(bucket: 'avatars' | 'post_images', path: string) {
  const { error } = await supabase.storage.from(bucket).remove([path])

  return { error }
}

