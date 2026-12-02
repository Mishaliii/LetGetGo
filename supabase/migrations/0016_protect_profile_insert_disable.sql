-- ==============================================================================
-- 0016_protect_profile_insert_disable.sql
-- Protect profiles disable fields on INSERT as well as UPDATE, and grant
-- administrators INSERT access to upsert disable state on profiles that do not yet exist.
-- ==============================================================================

CREATE OR REPLACE FUNCTION public.protect_profile_disable_fields()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF auth.role() <> 'service_role' AND NOT private.is_full_admin(auth.uid()) THEN
    IF TG_OP = 'INSERT' THEN
      IF COALESCE(NEW.is_disabled, FALSE) = TRUE
         OR NEW.disabled_at IS NOT NULL
         OR NEW.disabled_by IS NOT NULL
         OR NEW.disabled_reason IS NOT NULL THEN
        RAISE EXCEPTION 'Only administrators may set account disable fields';
      END IF;
    ELSIF TG_OP = 'UPDATE' THEN
      IF NEW.is_disabled IS DISTINCT FROM OLD.is_disabled
         OR NEW.disabled_at IS DISTINCT FROM OLD.disabled_at
         OR NEW.disabled_by IS DISTINCT FROM OLD.disabled_by
         OR NEW.disabled_reason IS DISTINCT FROM OLD.disabled_reason THEN
        RAISE EXCEPTION 'Only administrators may modify account disable fields';
      END IF;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_profile_disable_fields ON public.profiles;
CREATE TRIGGER trg_protect_profile_disable_fields
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_profile_disable_fields();

DROP POLICY IF EXISTS profiles_admin_insert ON public.profiles;
CREATE POLICY profiles_admin_insert ON public.profiles
  FOR INSERT TO authenticated
  WITH CHECK (private.is_full_admin(auth.uid()));
