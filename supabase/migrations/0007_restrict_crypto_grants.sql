-- ==============================================================================
-- 0007_restrict_crypto_grants.sql
-- LetGetGo Migration: Cryptographic Function Privilege Restriction
-- ==============================================================================
--
-- RATIONALE & ROLE ANALYSIS FOR gen_random_bytes:
--
-- 1. Roles that REQUIRE EXECUTE on public.gen_random_bytes:
--    - 'authenticated': Required because logged-in users create private group trip
--      spaces (where trips.invite_code defaults to encode(gen_random_bytes(6), 'hex'))
--      and generate expiring trip invites (trip_invites.invite_token defaults to
--      encode(gen_random_bytes(16), 'hex')). When a user performs INSERT, column
--      defaults execute under that user's role.
--    - 'service_role': Required for administrative workers, background queue handlers,
--      test runners, and reference generation (private.generate_booking_reference).
--    - 'postgres': Schema owner and superuser.
--
-- 2. Roles that DO NOT REQUIRE EXECUTE:
--    - 'anon': Public unauthenticated visitors only query published catalogue data
--      (destinations, places, transfer routes, published prices). They do not create
--      trips or generate invite tokens. Booking creation by guests runs through
--      SECURITY DEFINER functions or backend handlers.
--    - 'PUBLIC': Untrusted Postgres pseudo-role representing all users. Granting raw
--      cryptographic byte generation to PUBLIC exposes gen_random_bytes to arbitrary
--      unauthenticated invocation via PostgREST RPC.
--
-- ==============================================================================

DO $$
BEGIN
  -- 1. Restrict public schema wrapper if present
  IF EXISTS (
    SELECT 1 FROM pg_proc
    WHERE proname = 'gen_random_bytes'
      AND pronamespace = 'public'::regnamespace
  ) THEN
    REVOKE EXECUTE ON FUNCTION public.gen_random_bytes(integer) FROM PUBLIC;
    REVOKE EXECUTE ON FUNCTION public.gen_random_bytes(integer) FROM anon;
    GRANT EXECUTE ON FUNCTION public.gen_random_bytes(integer) TO authenticated;
    GRANT EXECUTE ON FUNCTION public.gen_random_bytes(integer) TO service_role;
  END IF;

  -- 2. Restrict extensions schema function if present
  IF EXISTS (
    SELECT 1 FROM pg_proc
    WHERE proname = 'gen_random_bytes'
      AND pronamespace = 'extensions'::regnamespace
  ) THEN
    REVOKE EXECUTE ON FUNCTION extensions.gen_random_bytes(integer) FROM PUBLIC;
    REVOKE EXECUTE ON FUNCTION extensions.gen_random_bytes(integer) FROM anon;
    GRANT EXECUTE ON FUNCTION extensions.gen_random_bytes(integer) TO authenticated;
    GRANT EXECUTE ON FUNCTION extensions.gen_random_bytes(integer) TO service_role;
  END IF;
END $$;
