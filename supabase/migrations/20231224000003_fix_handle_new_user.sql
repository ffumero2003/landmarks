-- =====================================================
-- Fix: Update handle_new_user function to sanitize usernames
-- =====================================================
-- This migration fixes Bug #1 where emails were being inserted
-- directly as usernames, violating the alphanumeric+underscore constraint.

-- Drop and recreate the function with proper username sanitization
drop function if exists public.handle_new_user() cascade;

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

-- Recreate the trigger
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

