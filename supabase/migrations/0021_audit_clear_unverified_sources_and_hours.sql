-- ==============================================================================
-- 0021_audit_clear_unverified_sources_and_hours.sql
-- Slice D8b Step 3: Source and opening-hours audit cleanup.
--
-- Audit of live rows (2026-12-08) showed zero human admin_audit_logs entries for
-- seeded places (only rls-test fixtures existed), while seeded rows carried
-- invented/unverified source_reference / TODO(content) source_note strings and
-- opening_hours_verified = TRUE with opening_hours IS NULL.
--
-- Clear invented/unverified source text and reset opening_hours_verified = FALSE
-- (with opening_hours_verified_at = NULL to satisfy chk_places_opening_hours_verified_at)
-- wherever no non-test admin_audit_logs entry exists or opening_hours is NULL.
-- ==============================================================================

UPDATE public.places AS p
SET
  source_note = NULL,
  source_reference = NULL,
  fact_checked_at = NULL,
  opening_hours = NULL,
  opening_hours_verified = FALSE,
  opening_hours_verified_at = NULL
WHERE
  (
    p.opening_hours IS NULL
    AND p.opening_hours_verified = TRUE
  )
  OR p.source_note LIKE 'TODO(content):%'
  OR NOT EXISTS (
    SELECT 1
    FROM public.admin_audit_logs AS l
    WHERE l.entity_type = 'place'
      AND l.entity_id = p.id
      AND COALESCE(l.details->>'source', '') <> 'rls-test'
  );
