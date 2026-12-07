-- ==============================================================================
-- 0019_destination_detail_fields.sql
-- LetGetGo Migration (Slice D8): Full Destination Detail Fields
-- Adds missing nullable database-backed columns on public.destinations:
--   - best_time_to_visit
--   - how_to_reach_road
--   - how_to_reach_rail
--   - how_to_reach_air
-- Keeps destinations_read RLS strictly enforced (published public, drafts admin only).
-- ==============================================================================

ALTER TABLE public.destinations
  ADD COLUMN IF NOT EXISTS best_time_to_visit TEXT,
  ADD COLUMN IF NOT EXISTS how_to_reach_road TEXT,
  ADD COLUMN IF NOT EXISTS how_to_reach_rail TEXT,
  ADD COLUMN IF NOT EXISTS how_to_reach_air TEXT;

-- Ensure RLS remains active and draft destinations stay isolated from public reads
ALTER TABLE public.destinations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS destinations_read ON public.destinations;
CREATE POLICY destinations_read ON public.destinations
  FOR SELECT USING (
    status = 'published'
    OR private.is_admin(auth.uid())
  );
