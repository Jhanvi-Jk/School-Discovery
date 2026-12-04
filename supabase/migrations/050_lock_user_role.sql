-- SECURITY: stop users from promoting themselves.
-- "Users can update own profile" (001) lets a signed-in user UPDATE their own row in
-- public.users with no column limits, and getPlatformAdmin() trusts users.role. So any
-- account could run  supabase.from('users').update({ role: 'platform_admin' })  and get
-- the review-moderation admin. This trigger keeps role (and id/email, which mirror
-- auth.users) read-only for requests made with the anon or authenticated database roles.
-- Changes through the service role, the SQL editor or migrations still work.

CREATE OR REPLACE FUNCTION public.protect_user_privileged_columns()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF current_user IN ('anon', 'authenticated') THEN
    IF NEW.role IS DISTINCT FROM OLD.role THEN
      RAISE EXCEPTION 'role can only be changed by an administrator' USING ERRCODE = '42501';
    END IF;
    IF NEW.id IS DISTINCT FROM OLD.id OR NEW.email IS DISTINCT FROM OLD.email THEN
      RAISE EXCEPTION 'id and email are managed by sign-in' USING ERRCODE = '42501';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS protect_user_privileged_columns ON public.users;
CREATE TRIGGER protect_user_privileged_columns
  BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION public.protect_user_privileged_columns();

-- The update policy also gets an explicit WITH CHECK so a row can't be moved to another id.
DROP POLICY IF EXISTS "Users can update own profile" ON public.users;
CREATE POLICY "Users can update own profile"
  ON public.users FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Check for accounts that may already have used the hole (run this and review the list):
--   SELECT id, email, role, updated_at FROM public.users WHERE role IN ('platform_admin', 'school_admin');
