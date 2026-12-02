-- ==============================================================================
-- 0017_c12b_catalogue_media_reviews_audit.sql
-- LetGetGo Migration: Slice C12b Destinations, Places, Media Moderation,
-- Review Moderation, Storage Pending Isolation, and Content Audit Logging
-- ==============================================================================

-- 1. Enrich destinations with bilingual Malayalam fields and optional map coordinates
ALTER TABLE public.destinations
  ADD COLUMN IF NOT EXISTS name_ml TEXT,
  ADD COLUMN IF NOT EXISTS description_ml TEXT,
  ADD COLUMN IF NOT EXISTS lat DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS lng DOUBLE PRECISION;

-- 2. Enrich places with opening_hours + rule requiring verification date when hours are saved
ALTER TABLE public.places
  ADD COLUMN IF NOT EXISTS opening_hours TEXT;

ALTER TABLE public.places
  DROP CONSTRAINT IF EXISTS chk_places_opening_hours_verified_at;
ALTER TABLE public.places
  ADD CONSTRAINT chk_places_opening_hours_verified_at
  CHECK (
    opening_hours IS NULL
    OR btrim(opening_hours) = ''
    OR opening_hours_verified_at IS NOT NULL
  );

-- 3. Enrich place_media for destination + place photos, required alt_text, attribution & moderation defaults
ALTER TABLE public.place_media
  ADD COLUMN IF NOT EXISTS destination_id UUID REFERENCES public.destinations(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS alt_text TEXT,
  ADD COLUMN IF NOT EXISTS is_own_photo BOOLEAN NOT NULL DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS source_url TEXT;

ALTER TABLE public.place_media
  ALTER COLUMN place_id DROP NOT NULL,
  ALTER COLUMN status SET DEFAULT 'pending';

-- Backfill alt_text on any existing legacy rows so NOT NULL / non-empty constraint succeeds cleanly
UPDATE public.place_media
SET alt_text = COALESCE(NULLIF(btrim(caption), ''), 'Kerala travel photograph')
WHERE alt_text IS NULL OR btrim(alt_text) = '';

ALTER TABLE public.place_media
  DROP CONSTRAINT IF EXISTS chk_place_media_target,
  DROP CONSTRAINT IF EXISTS chk_place_media_alt_text,
  DROP CONSTRAINT IF EXISTS chk_place_media_attribution;

ALTER TABLE public.place_media
  ADD CONSTRAINT chk_place_media_target
  CHECK (destination_id IS NOT NULL OR place_id IS NOT NULL);

ALTER TABLE public.place_media
  ADD CONSTRAINT chk_place_media_alt_text
  CHECK (alt_text IS NOT NULL AND btrim(alt_text) <> '');

ALTER TABLE public.place_media
  ADD CONSTRAINT chk_place_media_attribution
  CHECK (
    is_own_photo = TRUE
    OR (
      photographer_credit IS NOT NULL AND btrim(photographer_credit) <> ''
      AND source_url IS NOT NULL AND btrim(source_url) <> ''
      AND licence_reference IS NOT NULL AND btrim(licence_reference) <> ''
    )
  );

CREATE INDEX IF NOT EXISTS idx_place_media_destination_status
  ON public.place_media (destination_id, status);

-- 4. Tighten RLS for destinations, places, place_media:
--    - Public reads ONLY published rows
--    - Normal users can upload pending non-editorial media, never published
--    - Editors can insert/update content (no deletes)
--    - Only full admins can delete

DROP POLICY IF EXISTS destinations_admin_write ON public.destinations;
DROP POLICY IF EXISTS destinations_content_insert ON public.destinations;
DROP POLICY IF EXISTS destinations_content_update ON public.destinations;
DROP POLICY IF EXISTS destinations_admin_delete ON public.destinations;

CREATE POLICY destinations_content_insert ON public.destinations
  FOR INSERT TO authenticated
  WITH CHECK (private.is_content_manager(auth.uid()));

CREATE POLICY destinations_content_update ON public.destinations
  FOR UPDATE TO authenticated
  USING (private.is_content_manager(auth.uid()))
  WITH CHECK (private.is_content_manager(auth.uid()));

CREATE POLICY destinations_admin_delete ON public.destinations
  FOR DELETE TO authenticated
  USING (private.is_full_admin(auth.uid()));

DROP POLICY IF EXISTS places_admin_write ON public.places;
DROP POLICY IF EXISTS places_content_insert ON public.places;
DROP POLICY IF EXISTS places_content_update ON public.places;
DROP POLICY IF EXISTS places_admin_delete ON public.places;

CREATE POLICY places_content_insert ON public.places
  FOR INSERT TO authenticated
  WITH CHECK (private.is_content_manager(auth.uid()));

CREATE POLICY places_content_update ON public.places
  FOR UPDATE TO authenticated
  USING (private.is_content_manager(auth.uid()))
  WITH CHECK (private.is_content_manager(auth.uid()));

CREATE POLICY places_admin_delete ON public.places
  FOR DELETE TO authenticated
  USING (private.is_full_admin(auth.uid()));

DROP POLICY IF EXISTS place_media_read ON public.place_media;
DROP POLICY IF EXISTS place_media_admin_write ON public.place_media;
DROP POLICY IF EXISTS place_media_insert ON public.place_media;
DROP POLICY IF EXISTS place_media_content_update ON public.place_media;
DROP POLICY IF EXISTS place_media_admin_delete ON public.place_media;

CREATE POLICY place_media_read ON public.place_media
  FOR SELECT USING (
    status = 'published'
    OR (auth.uid() IS NOT NULL AND uploader_id = auth.uid())
    OR private.is_content_manager(auth.uid())
  );

CREATE POLICY place_media_insert ON public.place_media
  FOR INSERT TO authenticated
  WITH CHECK (
    private.is_content_manager(auth.uid())
    OR (
      auth.uid() IS NOT NULL
      AND uploader_id = auth.uid()
      AND status = 'pending'
      AND is_editorial = FALSE
    )
  );

CREATE POLICY place_media_content_update ON public.place_media
  FOR UPDATE TO authenticated
  USING (private.is_content_manager(auth.uid()))
  WITH CHECK (private.is_content_manager(auth.uid()));

CREATE POLICY place_media_admin_delete ON public.place_media
  FOR DELETE TO authenticated
  USING (private.is_full_admin(auth.uid()));

-- 5. Update reviews & review_reports RLS and immutability trigger:
--    - Editors and admins can moderate (publish/reject)
--    - Staff CANNOT modify author rating, title, body, visited_on, user_id, or place_id
--    - Only admins (or review author) can delete reviews

CREATE OR REPLACE FUNCTION public.trigger_enforce_review_rules()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  is_admin_user BOOLEAN;
  is_content_mgr BOOLEAN;
BEGIN
  is_admin_user := (auth.role() = 'service_role') OR (auth.uid() IS NOT NULL AND private.is_full_admin(auth.uid()));
  is_content_mgr := (auth.uid() IS NOT NULL AND private.is_content_manager(auth.uid()));

  IF auth.role() <> 'service_role' THEN
    IF TG_OP = 'UPDATE' AND is_content_mgr AND (auth.uid() IS DISTINCT FROM OLD.user_id) THEN
      IF NEW.title IS DISTINCT FROM OLD.title
         OR NEW.body IS DISTINCT FROM OLD.body
         OR NEW.rating IS DISTINCT FROM OLD.rating
         OR NEW.visited_on IS DISTINCT FROM OLD.visited_on
         OR NEW.user_id IS DISTINCT FROM OLD.user_id
         OR NEW.place_id IS DISTINCT FROM OLD.place_id
         OR NEW.booking_id IS DISTINCT FROM OLD.booking_id THEN
        RAISE EXCEPTION 'Review author text, rating, and visit metadata cannot be modified by staff';
      END IF;
    END IF;

    IF NOT is_content_mgr THEN
      IF TG_OP = 'INSERT' THEN
        IF NEW.user_id IS NULL OR NEW.user_id <> auth.uid() THEN
          NEW.user_id := auth.uid();
        END IF;
        NEW.verified_visit := FALSE;
        NEW.status := 'pending';
      ELSIF TG_OP = 'UPDATE' THEN
        IF NEW.user_id <> OLD.user_id THEN
          RAISE EXCEPTION 'user_id cannot be changed';
        END IF;
        IF NEW.booking_id IS DISTINCT FROM OLD.booking_id THEN
          RAISE EXCEPTION 'booking_id cannot be changed';
        END IF;
        NEW.verified_visit := OLD.verified_visit;
        IF NEW.status <> 'pending' AND OLD.status = 'published' THEN
          NEW.status := 'pending';
        ELSIF NEW.status = 'published' AND OLD.status = 'pending' THEN
          NEW.status := 'pending';
        END IF;
      END IF;
    END IF;

    IF NOT is_admin_user AND NEW.verified_visit = TRUE AND (TG_OP = 'INSERT' OR OLD.verified_visit = FALSE) THEN
      NEW.verified_visit := FALSE;
    ELSIF NEW.verified_visit = TRUE AND (TG_OP = 'INSERT' OR OLD.verified_visit = FALSE) THEN
      NEW.verified_visit := FALSE;
    END IF;
  END IF;

  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$;

DROP POLICY IF EXISTS reviews_select_policy ON public.reviews;
CREATE POLICY reviews_select_policy ON public.reviews
  FOR SELECT USING (
    status = 'published'
    OR (auth.uid() IS NOT NULL AND auth.uid() = user_id)
    OR private.is_content_manager(auth.uid())
  );

DROP POLICY IF EXISTS reviews_update_policy ON public.reviews;
CREATE POLICY reviews_update_policy ON public.reviews
  FOR UPDATE USING (
    (auth.uid() IS NOT NULL AND auth.uid() = user_id)
    OR private.is_content_manager(auth.uid())
  ) WITH CHECK (
    (auth.uid() IS NOT NULL AND auth.uid() = user_id)
    OR private.is_content_manager(auth.uid())
  );

DROP POLICY IF EXISTS reviews_delete_policy ON public.reviews;
CREATE POLICY reviews_delete_policy ON public.reviews
  FOR DELETE USING (
    (auth.uid() IS NOT NULL AND auth.uid() = user_id)
    OR private.is_full_admin(auth.uid())
  );

DROP POLICY IF EXISTS review_reports_select_policy ON public.review_reports;
CREATE POLICY review_reports_select_policy ON public.review_reports
  FOR SELECT USING (
    (auth.uid() IS NOT NULL AND auth.uid() = reporter_id)
    OR private.is_content_manager(auth.uid())
    OR auth.role() = 'service_role'
  );

-- 6. Extend admin_audit_logs for destination, place, media, and review actions
ALTER TABLE public.admin_audit_logs
  ALTER COLUMN target_user_id DROP NOT NULL,
  ADD COLUMN IF NOT EXISTS entity_type TEXT,
  ADD COLUMN IF NOT EXISTS entity_id UUID;

ALTER TABLE public.admin_audit_logs
  DROP CONSTRAINT IF EXISTS admin_audit_logs_action_check;

ALTER TABLE public.admin_audit_logs
  ADD CONSTRAINT admin_audit_logs_action_check
  CHECK (
    action IN (
      'role_changed',
      'user_disabled',
      'user_enabled',
      'destination_created',
      'destination_updated',
      'destination_published',
      'destination_unpublished',
      'destination_deleted',
      'place_created',
      'place_updated',
      'place_published',
      'place_unpublished',
      'place_deleted',
      'media_uploaded',
      'media_published',
      'media_rejected',
      'media_taken_down',
      'media_deleted',
      'review_published',
      'review_rejected',
      'review_deleted'
    )
  );

CREATE INDEX IF NOT EXISTS idx_admin_audit_logs_entity
  ON public.admin_audit_logs (entity_type, entity_id, created_at DESC);

DROP POLICY IF EXISTS admin_audit_logs_insert ON public.admin_audit_logs;
CREATE POLICY admin_audit_logs_insert ON public.admin_audit_logs
  FOR INSERT TO authenticated
  WITH CHECK (private.is_content_manager(auth.uid()) AND actor_user_id = auth.uid());

-- 7. Supabase Storage: Private staging bucket `place-media-pending` so unmoderated uploads are NEVER public
DO $$
BEGIN
  INSERT INTO storage.buckets (id, name, public)
  VALUES ('place-media-pending', 'place-media-pending', FALSE)
  ON CONFLICT (id) DO NOTHING;

  DROP POLICY IF EXISTS "place_media_pending_select" ON storage.objects;
  CREATE POLICY "place_media_pending_select" ON storage.objects
    FOR SELECT TO authenticated
    USING (
      bucket_id = 'place-media-pending'
      AND (
        auth.uid()::text = (storage.foldername(name))[1]
        OR private.is_content_manager(auth.uid())
      )
    );

  DROP POLICY IF EXISTS "place_media_pending_insert" ON storage.objects;
  CREATE POLICY "place_media_pending_insert" ON storage.objects
    FOR INSERT TO authenticated
    WITH CHECK (
      bucket_id = 'place-media-pending'
      AND (
        auth.uid()::text = (storage.foldername(name))[1]
        OR private.is_content_manager(auth.uid())
      )
    );

  DROP POLICY IF EXISTS "place_media_pending_delete" ON storage.objects;
  CREATE POLICY "place_media_pending_delete" ON storage.objects
    FOR DELETE TO authenticated
    USING (
      bucket_id = 'place-media-pending'
      AND private.is_content_manager(auth.uid())
    );

  DROP POLICY IF EXISTS "place_media_admin_delete_obj" ON storage.objects;
  CREATE POLICY "place_media_admin_delete_obj" ON storage.objects
    FOR DELETE TO authenticated
    USING (
      bucket_id = 'place-media'
      AND private.is_content_manager(auth.uid())
    );
EXCEPTION
  WHEN undefined_table OR insufficient_privilege THEN
    NULL;
END $$;
