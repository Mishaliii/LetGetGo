-- 0011_transfers_bookings_fk.sql
-- Slice C6: Transfers, Unified Bookings, Razorpay Wiring, and Verified Review Booking Linkage

-- 1. Ensure bookings table has operational & tracking columns
ALTER TABLE public.bookings
  ADD COLUMN IF NOT EXISTS customer_name TEXT,
  ADD COLUMN IF NOT EXISTS customer_email TEXT,
  ADD COLUMN IF NOT EXISTS customer_phone TEXT,
  ADD COLUMN IF NOT EXISTS razorpay_order_id TEXT,
  ADD COLUMN IF NOT EXISTS razorpay_payment_id TEXT,
  ADD COLUMN IF NOT EXISTS cancellation_reason TEXT,
  ADD COLUMN IF NOT EXISTS cancelled_at TIMESTAMPTZ;

-- 2. Ensure booking_reference has a reliable default format if omitted
ALTER TABLE public.bookings
  ALTER COLUMN booking_reference SET DEFAULT ('LGG-' || upper(substring(replace(gen_random_uuid()::text, '-', ''), 1, 8)));

-- 3. Add Foreign Key from reviews.booking_id to bookings(id)
-- Note: Deferred from C13 per AGENTS.md §0c.4b
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'fk_reviews_booking'
  ) THEN
    ALTER TABLE public.reviews
      ADD CONSTRAINT fk_reviews_booking
      FOREIGN KEY (booking_id) REFERENCES public.bookings(id)
      ON DELETE SET NULL;
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_reviews_booking_id ON public.reviews (booking_id);

-- 4. Update trigger_enforce_review_rules() to automatically set verified_visit = true
-- ONLY when linked to the author's own completed booking.
CREATE OR REPLACE FUNCTION public.trigger_enforce_review_rules()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  is_privileged BOOLEAN;
  has_valid_completed_booking BOOLEAN := FALSE;
BEGIN
  -- Privileged if service_role or admin user
  is_privileged := (auth.role() = 'service_role') OR (auth.uid() IS NOT NULL AND private.is_admin(auth.uid()));

  -- If not privileged, enforce author constraints
  IF NOT is_privileged THEN
    IF TG_OP = 'INSERT' THEN
      IF NEW.user_id IS NULL OR NEW.user_id <> auth.uid() THEN
        NEW.user_id := auth.uid();
      END IF;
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
      -- Author edits reset status to pending for re-moderation
      IF NEW.status <> 'pending' AND OLD.status = 'published' THEN
        NEW.status := 'pending';
      ELSIF NEW.status = 'published' AND OLD.status = 'pending' THEN
        NEW.status := 'pending';
      END IF;
    END IF;
  END IF;

  -- Slice C6 / AGENTS.md §0c.4b & Rule 4a:
  -- Verify booking linkage to automatically set verified_visit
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
      -- If not a valid completed booking of this author, non-privileged cannot set verified_visit
      IF NOT is_privileged THEN
        IF NEW.verified_visit = TRUE THEN
          NEW.verified_visit := FALSE;
        END IF;
        -- If an author attempted to attach someone else's booking, prevent spoofing
        IF NOT EXISTS (SELECT 1 FROM public.bookings WHERE id = NEW.booking_id AND customer_id = NEW.user_id) THEN
          RAISE EXCEPTION 'Invalid booking: booking does not belong to user';
        END IF;
      END IF;
    END IF;
  ELSE
    -- If no booking_id is attached, non-privileged cannot set verified_visit
    IF NOT is_privileged THEN
      NEW.verified_visit := FALSE;
    END IF;
  END IF;

  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$;

-- 5. Explicit Permissions / Grants
GRANT SELECT, INSERT, UPDATE ON public.bookings TO authenticated;
GRANT SELECT ON public.booking_events TO authenticated;
GRANT SELECT ON public.transfer_routes, public.transfer_prices, public.transfer_vehicle_types TO anon, authenticated;
GRANT ALL ON public.bookings, public.booking_events, public.payment_transactions TO service_role;
