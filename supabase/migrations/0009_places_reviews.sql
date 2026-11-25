-- 0009_places_reviews.sql
-- Places, Editorial Media, Verified Reviews, Review Reports, and Bayesian Ranking

-- 1. Enrich places table with columns required by AGENTS.md §0c and page-specs §2.9
ALTER TABLE public.places
  ADD COLUMN IF NOT EXISTS place_type TEXT NOT NULL DEFAULT 'attraction' CHECK (place_type IN ('attraction', 'food_spot')),
  ADD COLUMN IF NOT EXISTS name_ml TEXT,
  ADD COLUMN IF NOT EXISTS area TEXT,
  ADD COLUMN IF NOT EXISTS description_ml TEXT,
  ADD COLUMN IF NOT EXISTS cuisine TEXT,
  ADD COLUMN IF NOT EXISTS signature_dishes TEXT[],
  ADD COLUMN IF NOT EXISTS price_band TEXT,
  ADD COLUMN IF NOT EXISTS opening_hours_verified BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS opening_hours_verified_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS editors_pick BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS source_note TEXT;

CREATE INDEX IF NOT EXISTS idx_places_destination_type ON public.places (destination_id, place_type, status);
CREATE INDEX IF NOT EXISTS idx_places_slug ON public.places (slug);

-- 2. Enrich place_media table for editorial media
ALTER TABLE public.place_media
  ADD COLUMN IF NOT EXISTS kind TEXT NOT NULL DEFAULT 'photo' CHECK (kind IN ('photo', 'video')),
  ADD COLUMN IF NOT EXISTS caption_ml TEXT,
  ADD COLUMN IF NOT EXISTS uploader_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS is_editorial BOOLEAN NOT NULL DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS rights_confirmed BOOLEAN NOT NULL DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS exif_stripped BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS duration_seconds INT,
  ADD COLUMN IF NOT EXISTS file_size_bytes BIGINT,
  ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('pending', 'published', 'rejected', 'taken_down')),
  ADD COLUMN IF NOT EXISTS moderated_by UUID REFERENCES auth.users(id),
  ADD COLUMN IF NOT EXISTS moderated_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS rejection_reason TEXT,
  ADD COLUMN IF NOT EXISTS source_note TEXT;

CREATE INDEX IF NOT EXISTS idx_place_media_place_status ON public.place_media (place_id, status);

-- 3. Create reviews table
-- booking_id is a plain nullable uuid in C13; foreign key to bookings is added in C6
CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  place_id UUID NOT NULL REFERENCES public.places(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  booking_id UUID,
  rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  title TEXT,
  body TEXT NOT NULL CHECK (char_length(body) >= 20 AND char_length(body) <= 1500),
  visited_on DATE NOT NULL CHECK (visited_on <= CURRENT_DATE),
  verified_visit BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'published', 'rejected')),
  moderated_by UUID REFERENCES auth.users(id),
  moderated_at TIMESTAMPTZ,
  rejection_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_place_user_review UNIQUE (place_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_reviews_place_status ON public.reviews (place_id, status);
CREATE INDEX IF NOT EXISTS idx_reviews_user_id ON public.reviews (user_id);

-- 4. Create review_reports table
CREATE TABLE IF NOT EXISTS public.review_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  review_id UUID NOT NULL REFERENCES public.reviews(id) ON DELETE CASCADE,
  reporter_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  reason TEXT NOT NULL,
  details TEXT,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'resolved', 'dismissed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_review_reporter UNIQUE (review_id, reporter_id)
);

CREATE INDEX IF NOT EXISTS idx_review_reports_review ON public.review_reports (review_id);

-- 5. Trigger to enforce review author and security rules
CREATE OR REPLACE FUNCTION public.trigger_enforce_review_rules()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  is_admin_user BOOLEAN;
BEGIN
  is_admin_user := private.is_admin(auth.uid());

  -- If not an admin user, enforce author constraints
  IF NOT is_admin_user THEN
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
  -- Only internal service_role automated jobs can set verified_visit
  IF auth.role() <> 'service_role' AND NEW.verified_visit = TRUE AND (TG_OP = 'INSERT' OR OLD.verified_visit = FALSE) THEN
    NEW.verified_visit := FALSE;
  END IF;

  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS review_rules_trigger ON public.reviews;
CREATE TRIGGER review_rules_trigger
  BEFORE INSERT OR UPDATE ON public.reviews
  FOR EACH ROW
  EXECUTE FUNCTION public.trigger_enforce_review_rules();

-- 6. Bayesian Ranking View: place_ratings
-- WITH (security_invoker = true): respects RLS of underlying tables.
-- Exposes zero user IDs and zero raw review bodies; exposes aggregates only.
DROP VIEW IF EXISTS public.place_ratings;
CREATE VIEW public.place_ratings
WITH (security_invoker = true) AS
WITH place_stats AS (
  SELECT
    p.id AS place_id,
    p.place_type,
    p.editors_pick,
    COUNT(r.id) FILTER (WHERE r.status = 'published')::int AS published_review_count,
    AVG(r.rating) FILTER (WHERE r.status = 'published') AS raw_avg_rating
  FROM public.places p
  LEFT JOIN public.reviews r ON r.place_id = p.id
  GROUP BY p.id, p.place_type, p.editors_pick
),
type_stats AS (
  SELECT
    p.place_type,
    COALESCE(AVG(r.rating) FILTER (WHERE r.status = 'published'), 4.0) AS global_type_avg
  FROM public.places p
  LEFT JOIN public.reviews r ON r.place_id = p.id
  GROUP BY p.place_type
)
SELECT
  ps.place_id,
  ps.place_type,
  ps.editors_pick,
  ps.published_review_count,
  ROUND(ps.raw_avg_rating::numeric, 2) AS raw_avg_rating,
  -- Bayesian score calculation: (v / (v + 5)) * R + (5 / (v + 5)) * C
  ROUND(
    (
      (ps.published_review_count::numeric / (ps.published_review_count + 5)) * COALESCE(ps.raw_avg_rating, ts.global_type_avg)
      + (5.0 / (ps.published_review_count + 5)) * ts.global_type_avg
    )::numeric,
    2
  ) AS bayesian_score
FROM place_stats ps
JOIN type_stats ts ON ts.place_type = ps.place_type;

-- 7. Row Level Security Policies
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.review_reports ENABLE ROW LEVEL SECURITY;

-- Reviews SELECT: Public can see published; author can see own pending/rejected; admin sees all
DROP POLICY IF EXISTS reviews_select_policy ON public.reviews;
CREATE POLICY reviews_select_policy ON public.reviews
  FOR SELECT USING (
    status = 'published'
    OR (auth.uid() IS NOT NULL AND auth.uid() = user_id)
    OR private.is_admin(auth.uid())
  );

-- Reviews INSERT: Authenticated users can insert review for themselves
DROP POLICY IF EXISTS reviews_insert_policy ON public.reviews;
CREATE POLICY reviews_insert_policy ON public.reviews
  FOR INSERT WITH CHECK (
    auth.uid() IS NOT NULL AND auth.uid() = user_id
  );

-- Reviews UPDATE: Author can update own review; admin can update any review
DROP POLICY IF EXISTS reviews_update_policy ON public.reviews;
CREATE POLICY reviews_update_policy ON public.reviews
  FOR UPDATE USING (
    (auth.uid() IS NOT NULL AND auth.uid() = user_id)
    OR private.is_admin(auth.uid())
  ) WITH CHECK (
    (auth.uid() IS NOT NULL AND auth.uid() = user_id)
    OR private.is_admin(auth.uid())
  );

-- Reviews DELETE: Author can delete own review; admin can delete any review
DROP POLICY IF EXISTS reviews_delete_policy ON public.reviews;
CREATE POLICY reviews_delete_policy ON public.reviews
  FOR DELETE USING (
    (auth.uid() IS NOT NULL AND auth.uid() = user_id)
    OR private.is_admin(auth.uid())
  );

-- Review Reports SELECT: Admin only; anon and normal users cannot view reports
DROP POLICY IF EXISTS review_reports_select_policy ON public.review_reports;
CREATE POLICY review_reports_select_policy ON public.review_reports
  FOR SELECT USING (
    private.is_admin(auth.uid())
  );

-- Review Reports INSERT: Authenticated user can report a review
DROP POLICY IF EXISTS review_reports_insert_policy ON public.review_reports;
CREATE POLICY review_reports_insert_policy ON public.review_reports
  FOR INSERT WITH CHECK (
    auth.uid() IS NOT NULL AND auth.uid() = reporter_id
  );

-- 8. Explicit Permissions / Grants
GRANT SELECT ON public.reviews TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.reviews TO authenticated;

-- Anon has NO access to review_reports
GRANT INSERT ON public.review_reports TO authenticated;
GRANT SELECT, UPDATE ON public.review_reports TO authenticated;

GRANT ALL ON public.reviews, public.review_reports TO service_role;
GRANT SELECT ON public.place_ratings TO anon, authenticated, service_role;
