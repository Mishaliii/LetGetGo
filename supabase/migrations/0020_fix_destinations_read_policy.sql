-- ==============================================================================
-- 0020_fix_destinations_read_policy.sql
-- Restore content manager (editor/ops_admin/admin) SELECT visibility on
-- public.destinations drafts (as established in 0015_admin_roles_users_audit.sql)
-- without modifying the applied 0019 migration.
-- ==============================================================================

DROP POLICY IF EXISTS destinations_read ON public.destinations;
CREATE POLICY destinations_read ON public.destinations
  FOR SELECT USING (
    status = 'published'
    OR private.is_content_manager(auth.uid())
  );
