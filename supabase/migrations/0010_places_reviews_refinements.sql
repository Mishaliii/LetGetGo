-- 0010_places_reviews_refinements.sql
-- Refine review enforcement trigger for service_role/admin and report select policy

CREATE OR REPLACE FUNCTION public.trigger_enforce_review_rules()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  is_privileged BOOLEAN;
BEGIN
  -- Privileged if service_role or admin user
  is_privileged := (auth.role() = 'service_role') OR (auth.uid() IS NOT NULL AND private.is_admin(auth.uid()));

  -- If not privileged, enforce author constraints
  IF NOT is_privileged THEN
    IF TG_OP = 'INSERT' THEN
      IF NEW.user_id IS NULL OR NEW.user_id <> auth.uid() THEN
        NEW.user_id := auth.uid();
      END IF;
      -- Rule 4a: Non-admin cannot set verified_visit
      NEW.verified_visit := FALSE;
      -- Author cannot self-publish review
      NEW.status := 'pending';
    ELSIF TG_OP = 'UPDATE' THEN
      -- User cannot alter user_id or booking_id
      IF NEW.user_id <> OLD.user_id THEN
        RAISE EXCEPTION 'user_id cannot be changed';
      END IF;
      IF NEW.booking_id IS DISTINCT FROM OLD.booking_id THEN
        RAISE EXCEPTION 'booking_id cannot be changed';
      END IF;
      -- Rule 4a: Non-admin cannot set verified_visit
      NEW.verified_visit := OLD.verified_visit;
      -- Author edits reset status to pending for re-moderation
      IF NEW.status <> 'pending' AND OLD.status = 'published' THEN
        NEW.status := 'pending';
      ELSIF NEW.status = 'published' AND OLD.status = 'pending' THEN
        NEW.status := 'pending';
      END IF;
    END IF;
  END IF;

  -- Rule 4a: No admin can set verified_visit by hand in C13 (derived from bookings in C6)
  -- Only automated internal service_role jobs can set verified_visit
  IF auth.role() <> 'service_role' AND NEW.verified_visit = TRUE AND (TG_OP = 'INSERT' OR OLD.verified_visit = FALSE) THEN
    NEW.verified_visit := FALSE;
  END IF;

  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$;

-- Refine review_reports select policy:
-- Reporter can read their own submitted reports; admins can read all reports; anon cannot read any reports.
DROP POLICY IF EXISTS review_reports_select_policy ON public.review_reports;
CREATE POLICY review_reports_select_policy ON public.review_reports
  FOR SELECT USING (
    (auth.uid() IS NOT NULL AND auth.uid() = reporter_id)
    OR private.is_admin(auth.uid())
    OR auth.role() = 'service_role'
  );
