-- ==============================================================================
-- 0006_grant_public_read.sql
-- LetGetGo Migration: Explicit schema & table grants for public read tables
-- Ensures anon, authenticated, and service_role have appropriate access
-- even when default schema privileges or automatic API grants are disabled.
-- ==============================================================================

-- 1. Ensure schema usage is granted
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT USAGE ON SCHEMA extensions TO anon, authenticated, service_role;
GRANT USAGE ON SCHEMA private TO authenticated, service_role;

-- 2. Grant full administrative privileges to service_role
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;

-- 3. Explicit grants on all public catalogue and read tables for anon and authenticated
GRANT SELECT ON public.destinations TO anon, authenticated;
GRANT SELECT ON public.places TO anon, authenticated;
GRANT SELECT ON public.place_media TO anon, authenticated;
GRANT SELECT ON public.transfer_routes TO anon, authenticated;
GRANT SELECT ON public.transfer_prices TO anon, authenticated;
GRANT SELECT ON public.transfer_vehicle_types TO anon, authenticated;
GRANT SELECT ON public.journal_articles TO anon, authenticated;

-- 4. Function execution grants for crypto and helpers
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'gen_random_bytes' AND pronamespace = 'public'::regnamespace) THEN
    GRANT EXECUTE ON FUNCTION public.gen_random_bytes(integer) TO public, anon, authenticated, service_role;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'gen_random_bytes' AND pronamespace = 'extensions'::regnamespace) THEN
    GRANT EXECUTE ON FUNCTION extensions.gen_random_bytes(integer) TO public, anon, authenticated, service_role;
  END IF;
END $$;
