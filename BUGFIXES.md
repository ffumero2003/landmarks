# Bug Fixes - December 24, 2023

## Bug 1: Username Constraint Violation on User Signup ✅ FIXED

### Problem
The `handle_new_user()` database function was inserting the user's email directly as the `username` field. However, the `username` column has a regex constraint (`^[a-zA-Z0-9_]+$`) that only allows alphanumeric characters and underscores. Since emails contain `@` and `.` characters, this caused profile creation to fail silently whenever users signed up, creating an inconsistent state where auth users existed but their corresponding profiles didn't.

### Impact
- 🔴 **Critical**: New user signups would fail to create profiles
- Users would be authenticated but have no profile data
- Database integrity compromised with orphaned auth records

### Root Cause
```sql
-- OLD (BROKEN) CODE:
insert into public.profiles (id, username)
values (new.id, new.email);  -- email contains @ and . characters!
```

### Solution
Updated `handle_new_user()` function to:
1. Extract username part before `@` symbol
2. Replace invalid characters (non-alphanumeric except underscore) with `_`
3. Ensure minimum length of 3 characters
4. Handle uniqueness by appending counter if username already exists
5. Generate fallback username using user ID if email part is too short

```sql
-- NEW (FIXED) CODE:
base_username := regexp_replace(
  split_part(new.email, '@', 1),
  '[^a-zA-Z0-9_]',
  '_',
  'g'
);

-- Ensure minimum length
if length(base_username) < 3 then
  base_username := 'user_' || substring(new.id::text, 1, 8);
end if;

-- Ensure uniqueness
final_username := base_username;
while exists (select 1 from public.profiles where username = final_username) loop
  counter := counter + 1;
  final_username := base_username || '_' || counter;
end loop;
```

### Examples
| Email | Old Behavior | New Username |
|-------|-------------|--------------|
| `john.doe@example.com` | ❌ ERROR | ✅ `john_doe` |
| `user+tag@gmail.com` | ❌ ERROR | ✅ `user_tag` |
| `a@test.com` | ❌ ERROR | ✅ `user_12345678` (fallback) |
| `alice@test.com` (duplicate) | ❌ ERROR | ✅ `alice_1` |

### Files Changed
- `supabase/migrations/20231224000001_initial_schema.sql` (updated for reference)
- `supabase/migrations/20231224000003_fix_handle_new_user.sql` (new migration)

### Deployment Status
✅ Applied to database via migration `20231224000003_fix_handle_new_user.sql`

---

## Bug 2: Silent Error Handling in Feed Posts Query ✅ FIXED

### Problem
The `getFeedPosts()` and `getPost()` functions in `lib/database.queries.ts` were silently ignoring errors when fetching likes and comments counts. The queries used the nullish coalescing operator (`?? 0`) which would default to 0 even when the query failed, masking database errors and returning incorrect engagement metrics to users.

### Impact
- 🟡 **Medium**: Database query failures went undetected
- Users saw incorrect engagement counts (0 likes/comments) when queries failed
- Difficult to debug issues in production
- Poor user experience with stale/incorrect data

### Root Cause
```typescript
// OLD (BROKEN) CODE:
const [likes, comments] = await Promise.all([...])

return {
  ...post,
  likes_count: likes.count ?? 0,      // Silently defaults to 0 on error!
  comments_count: comments.count ?? 0  // Error information lost!
}
```

### Solution
1. Added explicit error checking for count queries
2. Wrapped count queries in try-catch blocks
3. Return proper error responses instead of masking failures
4. Added early returns for initial query errors

```typescript
// NEW (FIXED) CODE:
try {
  const [likes, comments] = await Promise.all([...])
  
  // Check for errors in count queries
  if (likes.error) {
    throw new Error(`Failed to fetch likes count: ${likes.error.message}`)
  }
  if (comments.error) {
    throw new Error(`Failed to fetch comments count: ${comments.error.message}`)
  }
  
  return {
    ...post,
    likes_count: likes.count ?? 0,
    comments_count: comments.count ?? 0,
  }
} catch (err) {
  return { 
    data: null, 
    error: { 
      message: err instanceof Error ? err.message : 'Failed to fetch engagement counts',
      code: 'ENGAGEMENT_COUNT_ERROR'
    }
  }
}
```

### Benefits
✅ Errors are now properly surfaced to calling code  
✅ Developers can handle errors appropriately in UI  
✅ Better debugging with clear error messages  
✅ No more misleading zero counts on failures  

### Files Changed
- `lib/database.queries.ts`
  - Updated `getFeedPosts()` function (lines 92-154)
  - Updated `getPost()` function (lines 160-217)

### Testing Recommendations
1. Test with valid posts to ensure counts work correctly
2. Temporarily disable RLS to trigger permission errors and verify error handling
3. Test with invalid post IDs to ensure proper error responses
4. Monitor error logs for any ENGAGEMENT_COUNT_ERROR occurrences

---

## Summary

Both critical bugs have been identified and fixed:

1. ✅ **Username constraint violation** - Fixed via database migration
2. ✅ **Silent error handling** - Fixed via TypeScript code updates

### Next Steps
- Monitor new user signups to ensure profiles are created successfully
- Watch for any ENGAGEMENT_COUNT_ERROR in application logs
- Consider adding similar error checking to other query functions
- Add unit tests for username sanitization logic
- Add integration tests for error scenarios

### Deployment Checklist
- [x] Database migration applied (`20231224000003_fix_handle_new_user.sql`)
- [x] TypeScript code updated (`lib/database.queries.ts`)
- [ ] Test user signup flow in production
- [ ] Monitor error logs for 24 hours
- [ ] Update API documentation if needed

