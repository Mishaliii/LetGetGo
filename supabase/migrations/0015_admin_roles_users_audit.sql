-- ==============================================================================
-- 0015_admin_roles_users_audit.sql
-- LetGetGo Migration: Admin Shell, Roles (admin / editor / supplier),
-- User Disable Flags, Immutable Admin Audit Logs, and Supplier Isolation
-- ==============================================================================

-- 1. Extend app_role enum with 'editor'
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'editor';

-- 2. Add user disable / moderation state fields to profiles
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS is_disabled BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS disabled_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS disabled_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS disabled_reason TEXT;

-- 3. Immutable admin audit logs (who, what, when)
CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  action TEXT NOT NULL CHECK (action IN ('role_changed', 'user_disabled', 'user_enabled')),
  target_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_admin_audit_logs_created_at
  ON public.admin_audit_logs (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_admin_audit_logs_target_user
  ON public.admin_audit_logs (target_user_id, created_at DESC);

-- 4. Supplier listings table (used for supplier own-listings isolation and upcoming inventory slices)
CREATE TABLE IF NOT EXISTS public.supplier_listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  supplier_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  listing_type TEXT NOT NULL CHECK (listing_type IN ('stay', 'transfer', 'package', 'activity')),
  title TEXT NOT NULL,
  status public.content_status NOT NULL DEFAULT 'draft',
  destination_id UUID REFERENCES public.destinations(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_supplier_listings_owner
  ON public.supplier_listings (supplier_user_id, status);

-- 5. Role helper functions (use role::text so newly added enum values require no restart)
CREATE OR REPLACE FUNCTION private.is_full_admin(p_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles ur
    LEFT JOIN public.profiles p ON p.user_id = ur.user_id
    WHERE ur.user_id = p_user_id
      AND ur.role::text IN ('admin', 'super_admin', 'ops_admin')
      AND COALESCE(p.is_disabled, FALSE) = FALSE
  );
$$;

-- Keep private.is_admin aligned with full admin & disabled check
CREATE OR REPLACE FUNCTION private.is_admin(p_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
STABLE
AS $$
  SELECT private.is_full_admin(p_user_id);
$$;

CREATE OR REPLACE FUNCTION private.is_editor(p_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles ur
    LEFT JOIN public.profiles p ON p.user_id = ur.user_id
    WHERE ur.user_id = p_user_id
      AND ur.role::text = 'editor'
      AND COALESCE(p.is_disabled, FALSE) = FALSE
  );
$$;

CREATE OR REPLACE FUNCTION private.is_content_manager(p_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
STABLE
AS $$
  SELECT private.is_full_admin(p_user_id) OR private.is_editor(p_user_id);
$$;

CREATE OR REPLACE FUNCTION private.is_supplier(p_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles ur
    LEFT JOIN public.profiles p ON p.user_id = ur.user_id
    WHERE ur.user_id = p_user_id
      AND ur.role::text = 'supplier'
      AND COALESCE(p.is_disabled, FALSE) = FALSE
  );
$$;

-- Safe RPC for admin login / portal session check without exposing user_roles table reads to normal users
CREATE OR REPLACE FUNCTION public.get_my_admin_role()
RETURNS TEXT
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
STABLE
AS $$
  SELECT CASE
    WHEN auth.uid() IS NULL THEN NULL
    WHEN private.is_full_admin(auth.uid()) THEN 'admin'
    WHEN private.is_editor(auth.uid()) THEN 'editor'
    ELSE NULL
  END;
$$;

REVOKE ALL ON FUNCTION public.get_my_admin_role() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_my_admin_role() TO authenticated, service_role;

-- 6. Protect profiles disable columns from self-modification by non-admins
CREATE OR REPLACE FUNCTION public.protect_profile_disable_fields()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF auth.role() <> 'service_role' AND NOT private.is_full_admin(auth.uid()) THEN
    IF NEW.is_disabled IS DISTINCT FROM OLD.is_disabled
       OR NEW.disabled_at IS DISTINCT FROM OLD.disabled_at
       OR NEW.disabled_by IS DISTINCT FROM OLD.disabled_by
       OR NEW.disabled_reason IS DISTINCT FROM OLD.disabled_reason THEN
      RAISE EXCEPTION 'Only administrators may modify account disable fields';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_profile_disable_fields ON public.profiles;
CREATE TRIGGER trg_protect_profile_disable_fields
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_profile_disable_fields();

DROP POLICY IF EXISTS profiles_admin_update ON public.profiles;
CREATE POLICY profiles_admin_update ON public.profiles
  FOR UPDATE TO authenticated
  USING (private.is_full_admin(auth.uid()))
  WITH CHECK (private.is_full_admin(auth.uid()));

-- 7. Tighten user_roles RLS: normal users & editors cannot read or change roles
DROP POLICY IF EXISTS user_roles_read ON public.user_roles;
DROP POLICY IF EXISTS user_roles_admin_read ON public.user_roles;
CREATE POLICY user_roles_admin_read ON public.user_roles
  FOR SELECT TO authenticated
  USING (private.is_full_admin(auth.uid()));

DROP POLICY IF EXISTS user_roles_admin_write ON public.user_roles;
CREATE POLICY user_roles_admin_write ON public.user_roles
  FOR ALL TO authenticated
  USING (private.is_full_admin(auth.uid()))
  WITH CHECK (private.is_full_admin(auth.uid()));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;

-- 8. Content-only access for editors on destinations, places, place_media, journal_articles
DROP POLICY IF EXISTS destinations_read ON public.destinations;
CREATE POLICY destinations_read ON public.destinations
  FOR SELECT USING (status = 'published' OR private.is_content_manager(auth.uid()));

DROP POLICY IF EXISTS destinations_admin_write ON public.destinations;
CREATE POLICY destinations_admin_write ON public.destinations
  FOR ALL TO authenticated
  USING (private.is_content_manager(auth.uid()))
  WITH CHECK (private.is_content_manager(auth.uid()));

DROP POLICY IF EXISTS places_read ON public.places;
CREATE POLICY places_read ON public.places
  FOR SELECT USING (status = 'published' OR private.is_content_manager(auth.uid()));

DROP POLICY IF EXISTS places_admin_write ON public.places;
CREATE POLICY places_admin_write ON public.places
  FOR ALL TO authenticated
  USING (private.is_content_manager(auth.uid()))
  WITH CHECK (private.is_content_manager(auth.uid()));

DROP POLICY IF EXISTS place_media_admin_write ON public.place_media;
CREATE POLICY place_media_admin_write ON public.place_media
  FOR ALL TO authenticated
  USING (private.is_content_manager(auth.uid()))
  WITH CHECK (private.is_content_manager(auth.uid()));

DROP POLICY IF EXISTS journal_read ON public.journal_articles;
CREATE POLICY journal_read ON public.journal_articles
  FOR SELECT USING (status = 'published' OR private.is_content_manager(auth.uid()));

DROP POLICY IF EXISTS journal_content_write ON public.journal_articles;
CREATE POLICY journal_content_write ON public.journal_articles
  FOR ALL TO authenticated
  USING (private.is_content_manager(auth.uid()))
  WITH CHECK (private.is_content_manager(auth.uid()));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.journal_articles TO authenticated;

DO $$
BEGIN
  DROP POLICY IF EXISTS "place_media_admin_write" ON storage.objects;
  CREATE POLICY "place_media_admin_write" ON storage.objects
    FOR INSERT WITH CHECK (bucket_id = 'place-media' AND private.is_content_manager(auth.uid()));
EXCEPTION
  WHEN undefined_table OR insufficient_privilege THEN
    NULL;
END $$;

-- 9. Immutable admin_audit_logs RLS
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS admin_audit_logs_read ON public.admin_audit_logs;
CREATE POLICY admin_audit_logs_read ON public.admin_audit_logs
  FOR SELECT TO authenticated
  USING (private.is_full_admin(auth.uid()));

DROP POLICY IF EXISTS admin_audit_logs_insert ON public.admin_audit_logs;
CREATE POLICY admin_audit_logs_insert ON public.admin_audit_logs
  FOR INSERT TO authenticated
  WITH CHECK (private.is_full_admin(auth.uid()) AND actor_user_id = auth.uid());

GRANT SELECT, INSERT ON public.admin_audit_logs TO authenticated;
GRANT ALL ON public.admin_audit_logs TO service_role;

-- 10. Supplier listings RLS (own listings only for supplier; full access for admin)
ALTER TABLE public.supplier_listings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS supplier_listings_select ON public.supplier_listings;
CREATE POLICY supplier_listings_select ON public.supplier_listings
  FOR SELECT TO authenticated
  USING (
    status = 'published'
    OR (supplier_user_id = auth.uid() AND private.is_supplier(auth.uid()))
    OR private.is_full_admin(auth.uid())
  );

DROP POLICY IF EXISTS supplier_listings_insert ON public.supplier_listings;
CREATE POLICY supplier_listings_insert ON public.supplier_listings
  FOR INSERT TO authenticated
  WITH CHECK (
    (supplier_user_id = auth.uid() AND private.is_supplier(auth.uid()))
    OR private.is_full_admin(auth.uid())
  );

DROP POLICY IF EXISTS supplier_listings_update ON public.supplier_listings;
CREATE POLICY supplier_listings_update ON public.supplier_listings
  FOR UPDATE TO authenticated
  USING (
    (supplier_user_id = auth.uid() AND private.is_supplier(auth.uid()))
    OR private.is_full_admin(auth.uid())
  )
  WITH CHECK (
    (supplier_user_id = auth.uid() AND private.is_supplier(auth.uid()))
    OR private.is_full_admin(auth.uid())
  );

DROP POLICY IF EXISTS supplier_listings_delete ON public.supplier_listings;
CREATE POLICY supplier_listings_delete ON public.supplier_listings
  FOR DELETE TO authenticated
  USING (
    (supplier_user_id = auth.uid() AND private.is_supplier(auth.uid()))
    OR private.is_full_admin(auth.uid())
  );

GRANT SELECT, INSERT, UPDATE, DELETE ON public.supplier_listings TO authenticated;
GRANT ALL ON public.supplier_listings TO service_role;
