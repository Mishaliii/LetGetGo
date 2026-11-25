-- ==============================================================================
-- 0004_catalogue_ops_admin.sql
-- LetGetGo Migration: Ops Admin Role, Catalogue Metadata, Transfer Price Versioning
-- ==============================================================================

-- 1. App Role: Add ops_admin
ALTER TYPE app_role ADD VALUE IF NOT EXISTS 'ops_admin';

-- 2. Security Functions: Update is_admin to recognize ops_admin, add is_ops_admin
CREATE OR REPLACE FUNCTION private.is_admin(p_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = p_user_id
      AND role::text IN ('admin', 'super_admin', 'ops_admin')
  );
$$;

CREATE OR REPLACE FUNCTION private.is_ops_admin(p_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = p_user_id
      AND role::text = 'ops_admin'
  );
$$;

-- 3. Places Metadata: Source reference and fact-checking timestamp
ALTER TABLE public.places
  ADD COLUMN IF NOT EXISTS source_reference TEXT,
  ADD COLUMN IF NOT EXISTS fact_checked_at TIMESTAMPTZ;

-- 4. Place Media Credits: Photographer credit and licence reference
ALTER TABLE public.place_media
  ADD COLUMN IF NOT EXISTS photographer_credit TEXT,
  ADD COLUMN IF NOT EXISTS licence_reference TEXT;

-- 5. Transfer Prices Versioning & Terms
ALTER TABLE public.transfer_prices
  DROP CONSTRAINT IF EXISTS uq_route_vehicle,
  ADD COLUMN IF NOT EXISTS valid_from TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS valid_until TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS included_items TEXT[] NOT NULL DEFAULT ARRAY['Fuel', 'Driver allowance', 'Toll charges'],
  ADD COLUMN IF NOT EXISTS excluded_items TEXT[] NOT NULL DEFAULT ARRAY['Parking fees outside route', 'Entry permits'],
  ADD COLUMN IF NOT EXISTS cancellation_terms TEXT NOT NULL DEFAULT 'Free cancellation up to 24 hours before pickup.';

-- Index for fast lookup of current active prices per route and vehicle
CREATE INDEX IF NOT EXISTS idx_transfer_prices_lookup 
  ON public.transfer_prices (route_id, vehicle_type_id, is_active);

-- 6. Bookings Historical Price Snapshot & Quoted Amount
ALTER TABLE public.bookings
  ADD COLUMN IF NOT EXISTS quoted_total_paise BIGINT,
  ADD COLUMN IF NOT EXISTS price_snapshot JSONB;

-- Backfill quoted_total_paise from total_amount_paise for existing rows
UPDATE public.bookings
SET quoted_total_paise = total_amount_paise
WHERE quoted_total_paise IS NULL;

-- 7. Admin Write Policies for Catalogue & Transfers
DROP POLICY IF EXISTS destinations_admin_write ON public.destinations;
CREATE POLICY destinations_admin_write ON public.destinations
  FOR ALL TO authenticated
  USING (private.is_admin(auth.uid()))
  WITH CHECK (private.is_admin(auth.uid()));

DROP POLICY IF EXISTS places_admin_write ON public.places;
CREATE POLICY places_admin_write ON public.places
  FOR ALL TO authenticated
  USING (private.is_admin(auth.uid()))
  WITH CHECK (private.is_admin(auth.uid()));

DROP POLICY IF EXISTS place_media_admin_write ON public.place_media;
CREATE POLICY place_media_admin_write ON public.place_media
  FOR ALL TO authenticated
  USING (private.is_admin(auth.uid()))
  WITH CHECK (private.is_admin(auth.uid()));

DROP POLICY IF EXISTS routes_admin_write ON public.transfer_routes;
CREATE POLICY routes_admin_write ON public.transfer_routes
  FOR ALL TO authenticated
  USING (private.is_admin(auth.uid()))
  WITH CHECK (private.is_admin(auth.uid()));

DROP POLICY IF EXISTS vehicle_types_admin_write ON public.transfer_vehicle_types;
CREATE POLICY vehicle_types_admin_write ON public.transfer_vehicle_types
  FOR ALL TO authenticated
  USING (private.is_admin(auth.uid()))
  WITH CHECK (private.is_admin(auth.uid()));

DROP POLICY IF EXISTS prices_admin_write ON public.transfer_prices;
CREATE POLICY prices_admin_write ON public.transfer_prices
  FOR ALL TO authenticated
  USING (private.is_admin(auth.uid()))
  WITH CHECK (private.is_admin(auth.uid()));
