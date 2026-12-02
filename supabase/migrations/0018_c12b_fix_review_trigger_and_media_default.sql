-- 0018_c12b_fix_review_trigger_and_media_default.sql
-- Restore verified booking linkage in trigger_enforce_review_rules() while keeping
-- C12b staff immutability checks, and default place_media.is_editorial to FALSE
-- so traveller uploads succeed under RLS without needing to specify it explicitly.

ALTER TABLE public.place_media
  ALTER COLUMN is_editorial SET DEFAULT FALSE;

CREATE OR REPLACE FUNCTION public.trigger_enforce_review_rules()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  is_privileged BOOLEAN;
  is_content_mgr BOOLEAN;
  has_valid_completed_booking BOOLEAN := FALSE;
BEGIN
  is_privileged := (auth.role() = 'service_role') OR (auth.uid() IS NOT NULL AND private.is_full_admin(auth.uid()));
  is_content_mgr := (auth.uid() IS NOT NULL AND private.is_content_manager(auth.uid()));

  -- Staff moderating someone else's review can only update status & moderation metadata
  IF auth.role() <> 'service_role'
     AND TG_OP = 'UPDATE'
     AND is_content_mgr
     AND (auth.uid() IS DISTINCT FROM OLD.user_id) THEN
    IF NEW.title IS DISTINCT FROM OLD.title
       OR NEW.body IS DISTINCT FROM OLD.body
       OR NEW.rating IS DISTINCT FROM OLD.rating
       OR NEW.visited_on IS DISTINCT FROM OLD.visited_on
       OR NEW.user_id IS DISTINCT FROM OLD.user_id
       OR NEW.place_id IS DISTINCT FROM OLD.place_id
       OR NEW.booking_id IS DISTINCT FROM OLD.booking_id THEN
      RAISE EXCEPTION 'Review author text, rating, and visit metadata cannot be modified by staff';
    END IF;

    IF NOT is_privileged THEN
      NEW.verified_visit := OLD.verified_visit;
    END IF;

    NEW.updated_at := NOW();
    RETURN NEW;
  END IF;

  IF NOT is_privileged THEN
    IF TG_OP = 'INSERT' THEN
      IF NEW.user_id IS NULL OR NEW.user_id <> auth.uid() THEN
        NEW.user_id := auth.uid();
      END IF;
      NEW.status := 'pending';
    ELSIF TG_OP = 'UPDATE' THEN
      IF NEW.user_id <> OLD.user_id THEN
        RAISE EXCEPTION 'user_id cannot be changed';
      END IF;
      IF NEW.booking_id IS DISTINCT FROM OLD.booking_id THEN
        RAISE EXCEPTION 'booking_id cannot be changed';
      END IF;
      IF NOT is_content_mgr THEN
        IF NEW.status <> 'pending' AND OLD.status = 'published' THEN
          NEW.status := 'pending';
        ELSIF NEW.status = 'published' AND OLD.status = 'pending' THEN
          NEW.status := 'pending';
        END IF;
      END IF;
    END IF;
  END IF;

  -- Restore Slice C6 booking verification linkage for verified_visit badge
  IF NEW.booking_id IS NOT NULL THEN
    SELECT EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.id = NEW.booking_id
        AND b.customer_id = NEW.user_id
        AND b.status = 'completed'
    ) INTO has_valid_completed_booking;

    IF has_valid_completed_booking THEN
      NEW.verified_visit := TRUE;
    ELSE
      IF NOT is_privileged THEN
        IF NEW.verified_visit = TRUE THEN
          NEW.verified_visit := FALSE;
        END IF;
        IF NOT EXISTS (SELECT 1 FROM public.bookings WHERE id = NEW.booking_id AND customer_id = NEW.user_id) THEN
          RAISE EXCEPTION 'Invalid booking: booking does not belong to user';
        END IF;
      END IF;
    END IF;
  ELSE
    IF NOT is_privileged THEN
      NEW.verified_visit := FALSE;
    END IF;
  END IF;

  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$;
