-- Migration 0022: supplier_applications table + RLS + grants (Slice D15)

CREATE TABLE IF NOT EXISTS public.supplier_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  business_name text NOT NULL,
  phone text NOT NULL,
  type text NOT NULL CHECK (type IN ('hotel', 'tour')),
  location text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_supplier_applications_user_id
  ON public.supplier_applications (user_id);

CREATE INDEX IF NOT EXISTS idx_supplier_applications_status_created_at
  ON public.supplier_applications (status, created_at DESC);

ALTER TABLE public.supplier_applications ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.supplier_applications FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT ON TABLE public.supplier_applications TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.supplier_applications TO service_role;

DROP POLICY IF EXISTS supplier_applications_select_own ON public.supplier_applications;
CREATE POLICY supplier_applications_select_own
  ON public.supplier_applications
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

DROP POLICY IF EXISTS supplier_applications_insert_own ON public.supplier_applications;
CREATE POLICY supplier_applications_insert_own
  ON public.supplier_applications
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid() AND status = 'pending');

DROP POLICY IF EXISTS supplier_applications_admin_select ON public.supplier_applications;
CREATE POLICY supplier_applications_admin_select
  ON public.supplier_applications
  FOR SELECT
  TO authenticated
  USING (private.is_admin(auth.uid()));

DROP POLICY IF EXISTS supplier_applications_admin_update ON public.supplier_applications;
CREATE POLICY supplier_applications_admin_update
  ON public.supplier_applications
  FOR UPDATE
  TO authenticated
  USING (private.is_admin(auth.uid()))
  WITH CHECK (private.is_admin(auth.uid()));
