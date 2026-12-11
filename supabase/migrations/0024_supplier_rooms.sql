-- Migration 0024: supplier_rooms table + RLS + grants (Slice D16)

CREATE TABLE IF NOT EXISTS public.supplier_rooms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id uuid NOT NULL REFERENCES public.supplier_listings(id) ON DELETE CASCADE,
  name text NOT NULL,
  price_paise integer NOT NULL CHECK (price_paise >= 0),
  capacity integer NOT NULL DEFAULT 2 CHECK (capacity >= 1),
  count integer NOT NULL DEFAULT 1 CHECK (count >= 1),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_supplier_rooms_listing_id
  ON public.supplier_rooms (listing_id);

ALTER TABLE public.supplier_rooms ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.supplier_rooms FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.supplier_rooms TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.supplier_rooms TO service_role;

DROP POLICY IF EXISTS supplier_rooms_owner_rw ON public.supplier_rooms;
CREATE POLICY supplier_rooms_owner_rw
  ON public.supplier_rooms
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.supplier_listings sl
      WHERE sl.id = supplier_rooms.listing_id
        AND sl.supplier_user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.supplier_listings sl
      WHERE sl.id = supplier_rooms.listing_id
        AND sl.supplier_user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS supplier_rooms_admin_rw ON public.supplier_rooms;
CREATE POLICY supplier_rooms_admin_rw
  ON public.supplier_rooms
  FOR ALL
  TO authenticated
  USING (private.is_admin(auth.uid()))
  WITH CHECK (private.is_admin(auth.uid()));
