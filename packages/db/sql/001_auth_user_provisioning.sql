
-- Scoutly automatic user provisioning
-- Creates an application user whenever a new Supabase Auth
-- user registers through Google or GitHub.
--
-- Prerequisites:
-- 1. Prisma User table must already exist.
-- 2. supabaseAuthId must have a UNIQUE constraint.
-- 3. Run this against the Supabase PostgreSQL database.

BEGIN;

-- Step 1: Create the user provisioning function

CREATE OR REPLACE FUNCTION public.handle_scoutly_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN

  -- Only provision supported OAuth accounts
  IF NEW.raw_app_meta_data ->> 'provider' IS NULL
     OR NEW.raw_app_meta_data ->> 'provider'
        NOT IN ('google', 'github') THEN
    RETURN NEW;
  END IF;

  INSERT INTO public."User" (
    "id",
    "email",
    "fullName",
    "avatarUrl",
    "provider",
    "supabaseAuthId",
    "createdAt",
    "updatedAt"
  )
  VALUES (
    gen_random_uuid()::text,

    NEW.email,

    COALESCE(
      NEW.raw_user_meta_data ->> 'full_name',
      NEW.raw_user_meta_data ->> 'name',
      NEW.raw_user_meta_data ->> 'user_name',
      split_part(NEW.email, '@', 1)
    ),

    COALESCE(
      NEW.raw_user_meta_data ->> 'avatar_url',
      NEW.raw_user_meta_data ->> 'picture'
    ),

    CASE NEW.raw_app_meta_data ->> 'provider'
      WHEN 'google' THEN 'Google'
      WHEN 'github' THEN 'GitHub'
    END,

    NEW.id::text,

    NOW(),
    NOW()
  )
  ON CONFLICT ("supabaseAuthId") DO NOTHING;

  RETURN NEW;
END;
$$;

-- Step 2: Remove any existing version of the trigger

DROP TRIGGER IF EXISTS on_scoutly_auth_user_created
ON auth.users;

-- Step 3: Register the trigger

CREATE TRIGGER on_scoutly_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_scoutly_new_user();

COMMIT;
