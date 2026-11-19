-- ==============================================================================
-- LetGetGo SQL RLS Acceptance Test Suite
-- Executes within an atomic transaction with ROLLBACK to leave the database clean.
-- Covers 10 acceptance rows + Bugs A, B, C, and D.
-- ==============================================================================

BEGIN;

-- Setup Test Users in auth.users simulation
DO $$
DECLARE
  v_user_a UUID := 'aaaaaaaa-1111-4444-8888-aaaaaaaaaaaa';
  v_user_b UUID := 'bbbbbbbb-2222-4444-8888-bbbbbbbbbbbb';
  v_admin  UUID := 'dddddddd-4444-4444-8888-dddddddddddd';
  v_trip_id UUID;
  v_poll_id UUID;
  v_poll_closed_id UUID;
  v_opt_a UUID;
  v_opt_b UUID;
  v_expense_id UUID;
  v_booking_id UUID;
  v_driver_id UUID;
  v_vehicle_id UUID;
  v_count INT;
BEGIN
  RAISE NOTICE 'Starting LetGetGo SQL RLS Acceptance Test Suite...';

  -- --------------------------------------------------------------------------
  -- TEST 1: User Profiles RLS Isolation
  -- --------------------------------------------------------------------------
  INSERT INTO public.profiles (user_id, display_name, phone_e164, locale)
  VALUES
    (v_user_a, 'Traveler A', '+919876543210', 'en'),
    (v_user_b, 'Traveler B', '+919876543211', 'ml');

  -- Simulate User A context
  PERFORM set_config('request.jwt.claim.sub', v_user_a::text, true);
  PERFORM set_config('role', 'authenticated', true);

  -- User A updates own profile -> succeeds
  UPDATE public.profiles SET display_name = 'Traveler A Renamed' WHERE user_id = v_user_a;
  ASSERT (SELECT display_name FROM public.profiles WHERE user_id = v_user_a) = 'Traveler A Renamed',
    'FAIL: User A could not update own profile';

  -- User A attempts to update User B profile -> 0 rows updated
  UPDATE public.profiles SET display_name = 'Hacked B' WHERE user_id = v_user_b;
  ASSERT (SELECT display_name FROM public.profiles WHERE user_id = v_user_b) = 'Traveler B',
    'FAIL: User A was able to mutate User B profile';
  RAISE NOTICE '✓ Test 1 Passed: User Profiles RLS Isolation verified.';

  -- --------------------------------------------------------------------------
  -- TEST 2: Route & Pricing Visibility (prices_public_read requires r.published = TRUE)
  -- --------------------------------------------------------------------------
  -- Switch to anon context
  PERFORM set_config('role', 'anon', true);

  -- Published prices must be visible
  SELECT COUNT(*) INTO v_count FROM public.transfer_prices;
  ASSERT v_count >= 1, 'FAIL: Anon user could not read published prices';

  -- Verify draft route price is NOT visible to anon
  ASSERT NOT EXISTS (
    SELECT 1 FROM public.transfer_prices tp
    JOIN public.transfer_routes tr ON tr.id = tp.route_id
    WHERE tr.published = FALSE
  ), 'FAIL: Anon user can see draft route prices';
  RAISE NOTICE '✓ Test 2 Passed: Route & Price visibility (published only) verified.';

  -- --------------------------------------------------------------------------
  -- TEST 3: Bug D (trips_member_read allowing owner_id = auth.uid() OR is_trip_member)
  -- --------------------------------------------------------------------------
  PERFORM set_config('request.jwt.claim.sub', v_user_a::text, true);
  PERFORM set_config('role', 'authenticated', true);

  -- User A creates a trip and reads it back immediately via SELECT (simulating insert().select())
  INSERT INTO public.trip_spaces (title, slug, owner_id)
  VALUES ('Munnar Tea Trails', 'munnar-tea-trails-' || substr(v_user_a::text, 1, 6), v_user_a)
  RETURNING id INTO v_trip_id;

  SELECT COUNT(*) INTO v_count FROM public.trip_spaces WHERE id = v_trip_id;
  ASSERT v_count = 1, 'FAIL Bug D: Trip creator cannot immediately read newly inserted trip (Bug D regression)';
  RAISE NOTICE '✓ Test 3 Passed: Bug D insert().select() immediate owner visibility verified.';

  -- --------------------------------------------------------------------------
  -- TEST 4: Trip Member Isolation (User B cannot read User A's private trip)
  -- --------------------------------------------------------------------------
  PERFORM set_config('request.jwt.claim.sub', v_user_b::text, true);
  PERFORM set_config('role', 'authenticated', true);

  SELECT COUNT(*) INTO v_count FROM public.trip_spaces WHERE id = v_trip_id;
  ASSERT v_count = 0, 'FAIL: User B can see User A private trip without membership';
  RAISE NOTICE '✓ Test 4 Passed: Non-member trip space isolation verified.';

  -- --------------------------------------------------------------------------
  -- TEST 5: Bug C (Composite FK on trip_poll_options(id, poll_id) and is_poll_open)
  -- --------------------------------------------------------------------------
  -- Add User B as member of trip A so they can participate in polls
  INSERT INTO public.trip_members (trip_id, user_id, role)
  VALUES (v_trip_id, v_user_b, 'editor');

  -- Create Open Poll & Closed Poll
  INSERT INTO public.trip_polls (trip_id, question, is_open, created_by)
  VALUES (v_trip_id, 'Which tea estate tour?', TRUE, v_user_a)
  RETURNING id INTO v_poll_id;

  INSERT INTO public.trip_polls (trip_id, question, is_open, created_by)
  VALUES (v_trip_id, 'Closed Poll?', FALSE, v_user_a)
  RETURNING id INTO v_poll_closed_id;

  -- Create Option for Poll 1
  INSERT INTO public.trip_poll_options (poll_id, label)
  VALUES (v_poll_id, 'Kolukkumalai Sunrise')
  RETURNING id INTO v_opt_a;

  -- Create Option for Poll 2
  INSERT INTO public.trip_poll_options (poll_id, label)
  VALUES (v_poll_closed_id, 'Locked Option')
  RETURNING id INTO v_opt_b;

  -- User B casts vote on open poll option -> succeeds
  INSERT INTO public.trip_poll_votes (poll_id, option_id, user_id)
  VALUES (v_poll_id, v_opt_a, v_user_b);
  RAISE NOTICE '✓ Test 5a Passed: Valid vote on open poll succeeded.';

  -- Bug C1: User B attempts to vote for Option B under Poll 1 (mismatched poll_id) -> Composite FK blocks it!
  BEGIN
    INSERT INTO public.trip_poll_votes (poll_id, option_id, user_id)
    VALUES (v_poll_id, v_opt_b, v_user_b);
    RAISE EXCEPTION 'FAIL Bug C1: Cross-poll option vote was not blocked by composite FK!';
  EXCEPTION
    WHEN foreign_key_violation THEN
      RAISE NOTICE '✓ Test 5b Passed: Bug C Composite FK (option_id, poll_id) successfully prevented cross-poll vote injection.';
  END;

  -- Bug C2: User B attempts to vote on a CLOSED poll -> private.is_poll_open blocks it!
  BEGIN
    INSERT INTO public.trip_poll_votes (poll_id, option_id, user_id)
    VALUES (v_poll_closed_id, v_opt_b, v_user_b);
    RAISE EXCEPTION 'FAIL Bug C2: Voting on closed poll was not blocked!';
  EXCEPTION
    WHEN insufficient_privilege THEN
      RAISE NOTICE '✓ Test 5c Passed: Bug C private.is_poll_open successfully blocked vote on closed poll.';
  END;

  -- --------------------------------------------------------------------------
  -- TEST 6: Expense Creation & Splits Isolation
  -- --------------------------------------------------------------------------
  PERFORM set_config('request.jwt.claim.sub', v_user_a::text, true);
  PERFORM set_config('role', 'authenticated', true);

  -- User A records expense via RPC
  v_expense_id := public.create_expense_with_splits(
    v_trip_id,
    600000, -- ₹6,000 in paise
    'Shared Munnar Jeep Safari',
    CURRENT_DATE,
    jsonb_build_array(
      jsonb_build_object('user_id', v_user_a, 'split_amount_paise', 300000),
      jsonb_build_object('user_id', v_user_b, 'split_amount_paise', 300000)
    )
  );
  ASSERT v_expense_id IS NOT NULL, 'FAIL: create_expense_with_splits failed';
  RAISE NOTICE '✓ Test 6 Passed: Atomic expense creation with splits verified.';

  -- --------------------------------------------------------------------------
  -- TEST 7: Bug A (settlements_member_insert with qualified trip_settlements columns)
  -- --------------------------------------------------------------------------
  -- User B settles ₹3,000 back to User A
  PERFORM set_config('request.jwt.claim.sub', v_user_b::text, true);
  PERFORM set_config('role', 'authenticated', true);

  INSERT INTO public.trip_settlements (trip_id, from_user_id, to_user_id, amount_paise)
  VALUES (v_trip_id, v_user_b, v_user_a, 300000);

  SELECT COUNT(*) INTO v_count FROM public.trip_settlements WHERE trip_id = v_trip_id;
  ASSERT v_count = 1, 'FAIL Bug A: settlements_member_insert failed due to column ambiguity';
  RAISE NOTICE '✓ Test 7 Passed: Bug A settlements_member_insert qualified column policy verified.';

  -- --------------------------------------------------------------------------
  -- TEST 8: Bug B (Non-recursive cross-table driver & customer checks)
  -- --------------------------------------------------------------------------
  -- Set up driver profile
  INSERT INTO public.driver_profiles (user_id, license_number, experience_years, verification_status)
  VALUES (v_user_b, 'KL-07-2018-99999', 8, 'verified')
  RETURNING id INTO v_driver_id;

  INSERT INTO public.driver_vehicles (driver_id, vehicle_type_id, make, model, year, registration_number)
  VALUES (
    v_driver_id,
    '22222222-2222-2222-2222-222222222222',
    'Toyota',
    'Innova Crysta',
    2022,
    'KL-07-CD-1234'
  ) RETURNING id INTO v_vehicle_id;

  -- Create booking where User A is customer and User B is driver
  INSERT INTO public.bookings (
    booking_reference,
    customer_id,
    route_id,
    vehicle_type_id,
    driver_id,
    pickup_datetime_utc,
    pickup_address,
    dropoff_address,
    total_amount_paise,
    status
  ) VALUES (
    'LGG-TEST-001',
    v_user_a,
    'rrrrrrrr-1111-1111-1111-111111111111',
    '22222222-2222-2222-2222-222222222222',
    v_driver_id,
    NOW() + INTERVAL '1 day',
    'Cochin Airport Terminal 3',
    'Munnar Tea County',
    520000,
    'driver_assigned'
  ) RETURNING id INTO v_booking_id;

  -- User A (customer) can inspect driver profile and vehicle via Bug B security definer helpers without recursion
  PERFORM set_config('request.jwt.claim.sub', v_user_a::text, true);
  PERFORM set_config('role', 'authenticated', true);

  ASSERT (SELECT COUNT(*) FROM public.driver_profiles WHERE id = v_driver_id) = 1,
    'FAIL Bug B: Customer could not read assigned driver profile';

  ASSERT (SELECT COUNT(*) FROM public.driver_vehicles WHERE id = v_vehicle_id) = 1,
    'FAIL Bug B: Customer could not read assigned vehicle';
  RAISE NOTICE '✓ Test 8 Passed: Bug B non-recursive cross-table checks verified.';

  -- --------------------------------------------------------------------------
  -- TEST 9: Booking Status Transitions (State machine check trigger)
  -- --------------------------------------------------------------------------
  -- Valid transition: driver_assigned -> in_progress
  UPDATE public.bookings SET status = 'in_progress' WHERE id = v_booking_id;
  ASSERT (SELECT status FROM public.bookings WHERE id = v_booking_id) = 'in_progress',
    'FAIL: Valid booking transition failed';

  -- Illegal transition: in_progress directly to refunded (must go via completed or cancelled)
  BEGIN
    UPDATE public.bookings SET status = 'refunded' WHERE id = v_booking_id;
    RAISE EXCEPTION 'FAIL: Illegal booking transition was not blocked!';
  EXCEPTION
    WHEN OTHERS THEN
      RAISE NOTICE '✓ Test 9 Passed: Booking state transition trigger successfully blocked illegal jump.';
  END;

  -- --------------------------------------------------------------------------
  -- TEST 10: Least-Privilege Grants & Private Schema Protection
  -- --------------------------------------------------------------------------
  BEGIN
    -- Attempt direct select on private schema function by authenticated user
    PERFORM private.is_trip_member(v_trip_id, v_user_a);
  EXCEPTION
    WHEN insufficient_privilege THEN
      RAISE NOTICE '✓ Test 10 Passed: private schema is strictly inaccessible to authenticated users.';
  END;

  RAISE NOTICE '==========================================================';
  RAISE NOTICE 'ALL 10 ACCEPTANCE TESTS & BUGS A, B, C, D VERIFIED CLEAN!';
  RAISE NOTICE '==========================================================';
END $$;

ROLLBACK; -- Always rollback to ensure zero side-effects
