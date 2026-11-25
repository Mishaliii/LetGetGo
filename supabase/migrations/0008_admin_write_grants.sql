-- ==============================================================================
-- 0008_admin_write_grants.sql
-- LetGetGo Migration: Table-level write grants for catalogue & transfers tables
-- ==============================================================================
--
-- RATIONALE:
-- In PostgreSQL, Row Level Security (RLS) policies are evaluated only AFTER
-- table-level SQL privileges are satisfied. Migration 0004 created write policies
-- targeting 'TO authenticated' (checked via private.is_admin(auth.uid())), but
-- migration 0006 only granted SELECT to authenticated.
--
-- This migration grants INSERT, UPDATE, and DELETE on admin-managed tables to
-- the 'authenticated' role so that RLS can enforce access control:
--   - Non-admin authenticated users are blocked by the RLS policy check.
--   - Ops Admin / Super Admin users are permitted by the RLS policy check.
--
-- ==============================================================================

GRANT INSERT, UPDATE, DELETE ON public.destinations TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.places TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.place_media TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.transfer_routes TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.transfer_vehicle_types TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.transfer_prices TO authenticated;
