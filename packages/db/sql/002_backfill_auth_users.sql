
-- Synchronize existing Supabase Auth users with Scoutly.
-- Run after installing the user provisioning trigger.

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
SELECT
  gen_random_uuid()::text,

  email,

  COALESCE(
    raw_user_meta_data ->> 'full_name',
    raw_user_meta_data ->> 'name',
    raw_user_meta_data ->> 'user_name',
    split_part(email, '@', 1)
  ),

  COALESCE(
    raw_user_meta_data ->> 'avatar_url',
    raw_user_meta_data ->> 'picture'
  ),

  CASE raw_app_meta_data ->> 'provider'
    WHEN 'google' THEN 'Google'
    WHEN 'github' THEN 'GitHub'
  END,

  id::text,

  created_at,
  NOW()

FROM auth.users

WHERE email IS NOT NULL
AND raw_app_meta_data ->> 'provider'
    IN ('google', 'github')

ON CONFLICT ("supabaseAuthId") DO NOTHING;
