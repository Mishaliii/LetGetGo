-- ==============================================================================
-- 0012_trip_space.sql
-- LetGetGo Migration: Shared Group Trip Space Enhancements, Collaborative Notes,
-- Booking Linkage, Automatic Owner Membership Trigger & Strict RLS Grants
-- ==============================================================================

-- 1. Enhance trip_spaces table with corridor, duration, group size, and budget
ALTER TABLE public.trip_spaces
  ADD COLUMN IF NOT EXISTS destination_corridor TEXT,
  ADD COLUMN IF NOT EXISTS duration_days INT DEFAULT 5,
  ADD COLUMN IF NOT EXISTS group_size INT DEFAULT 2,
  ADD COLUMN IF NOT EXISTS target_budget_inr BIGINT;

-- 2. Enhance trip_itinerary_items with destination/place slugs and booking linkage
ALTER TABLE public.trip_itinerary_items
  ADD COLUMN IF NOT EXISTS destination_slug TEXT,
  ADD COLUMN IF NOT EXISTS place_slug TEXT,
  ADD COLUMN IF NOT EXISTS activity_type TEXT DEFAULT 'attraction',
  ADD COLUMN IF NOT EXISTS estimated_cost_inr INT DEFAULT 0,
  ADD COLUMN IF NOT EXISTS booking_id UUID;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'fk_itinerary_booking'
  ) THEN
    ALTER TABLE public.trip_itinerary_items
      ADD CONSTRAINT fk_itinerary_booking
      FOREIGN KEY (booking_id) REFERENCES public.bookings(id)
      ON DELETE SET NULL;
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_trip_itinerary_booking_id ON public.trip_itinerary_items (booking_id);
CREATE INDEX IF NOT EXISTS idx_trip_itinerary_trip_day ON public.trip_itinerary_items (trip_id, day_number);

-- 3. Create trip_notes table for collaborative group planning notes & reminders
CREATE TABLE IF NOT EXISTS public.trip_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id UUID NOT NULL REFERENCES public.trip_spaces(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_trip_notes_trip_id ON public.trip_notes (trip_id);

DROP TRIGGER IF EXISTS trg_trip_notes_updated_at ON public.trip_notes;
CREATE TRIGGER trg_trip_notes_updated_at
  BEFORE UPDATE ON public.trip_notes
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 4. Enable Row Level Security on trip_notes
ALTER TABLE public.trip_notes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS trip_notes_read ON public.trip_notes;
CREATE POLICY trip_notes_read ON public.trip_notes
  FOR SELECT USING (
    private.is_trip_member(trip_id, auth.uid()) OR
    private.is_admin(auth.uid())
  );

DROP POLICY IF EXISTS trip_notes_insert ON public.trip_notes;
CREATE POLICY trip_notes_insert ON public.trip_notes
  FOR INSERT WITH CHECK (
    auth.uid() IS NOT NULL AND
    author_id = auth.uid() AND
    private.is_trip_member(trip_id, auth.uid())
  );

DROP POLICY IF EXISTS trip_notes_update ON public.trip_notes;
CREATE POLICY trip_notes_update ON public.trip_notes
  FOR UPDATE USING (
    auth.uid() IS NOT NULL AND
    (
      author_id = auth.uid() OR
      EXISTS (SELECT 1 FROM public.trip_spaces ts WHERE ts.id = trip_notes.trip_id AND ts.owner_id = auth.uid()) OR
      private.is_admin(auth.uid())
    )
  )
  WITH CHECK (
    auth.uid() IS NOT NULL AND
    (
      author_id = auth.uid() OR
      EXISTS (SELECT 1 FROM public.trip_spaces ts WHERE ts.id = trip_notes.trip_id AND ts.owner_id = auth.uid()) OR
      private.is_admin(auth.uid())
    )
  );

DROP POLICY IF EXISTS trip_notes_delete ON public.trip_notes;
CREATE POLICY trip_notes_delete ON public.trip_notes
  FOR DELETE USING (
    auth.uid() IS NOT NULL AND
    (
      author_id = auth.uid() OR
      EXISTS (SELECT 1 FROM public.trip_spaces ts WHERE ts.id = trip_notes.trip_id AND ts.owner_id = auth.uid()) OR
      private.is_admin(auth.uid())
    )
  );

-- 5. Trigger: Automatically add Trip Space creator as 'admin' in trip_members
CREATE OR REPLACE FUNCTION public.trigger_auto_add_trip_owner_as_member()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.trip_members (trip_id, user_id, role)
  VALUES (NEW.id, NEW.owner_id, 'admin')
  ON CONFLICT (trip_id, user_id) DO UPDATE SET role = 'admin';
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_trip_spaces_auto_owner_member ON public.trip_spaces;
CREATE TRIGGER trg_trip_spaces_auto_owner_member
  AFTER INSERT ON public.trip_spaces
  FOR EACH ROW
  EXECUTE FUNCTION public.trigger_auto_add_trip_owner_as_member();

-- 6. Explicit Table Grants
GRANT SELECT, INSERT, UPDATE, DELETE ON public.trip_spaces TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.trip_members TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.trip_itinerary_items TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.trip_notes TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.trip_polls TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.trip_poll_options TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.trip_poll_votes TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.trip_expenses TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.trip_expense_splits TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.trip_invites TO authenticated;

-- Service role has full administrative access
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
