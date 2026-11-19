-- ==============================================================================
-- LetGetGo Migration 0002: Security Functions & Helpers
-- Bug B: Non-recursive cross-table checks via SECURITY DEFINER in private schema
-- with SET search_path = '' to completely prevent search-path injection and infinite recursion.
-- ==============================================================================

-- 1. Helper: Check if a user is an active driver
CREATE OR REPLACE FUNCTION private.is_driver_user(p_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.driver_profiles
    WHERE user_id = p_user_id
      AND verification_status = 'verified'
  );
$$;

-- 2. Helper: Check if user is customer of driver (Bug B)
CREATE OR REPLACE FUNCTION private.is_customer_of_driver(p_driver_id UUID, p_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.bookings
    WHERE driver_id = p_driver_id
      AND customer_id = p_user_id
  );
$$;

-- 3. Helper: Check if user is customer of vehicle (Bug B)
CREATE OR REPLACE FUNCTION private.is_customer_of_vehicle(p_vehicle_id UUID, p_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.bookings b
    JOIN public.driver_vehicles dv ON dv.driver_id = b.driver_id
    WHERE dv.id = p_vehicle_id
      AND b.customer_id = p_user_id
  );
$$;

-- 4. Helper: Check if user is trip member or owner
CREATE OR REPLACE FUNCTION private.is_trip_member(p_trip_id UUID, p_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.trip_spaces WHERE id = p_trip_id AND owner_id = p_user_id
    UNION ALL
    SELECT 1 FROM public.trip_members WHERE trip_id = p_trip_id AND user_id = p_user_id
  );
$$;

-- 5. Helper: Check if poll is open (Bug C)
CREATE OR REPLACE FUNCTION private.is_poll_open(p_poll_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
STABLE
AS $$
  SELECT COALESCE(
    (SELECT is_open FROM public.trip_polls WHERE id = p_poll_id),
    FALSE
  );
$$;

-- 6. Helper: Check if user has an admin role
CREATE OR REPLACE FUNCTION private.is_admin(p_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = p_user_id
      AND role IN ('admin', 'super_admin')
  );
$$;

-- 7. Atomic RPC: create_booking_request
CREATE OR REPLACE FUNCTION public.create_booking_request(
  p_route_id UUID,
  p_vehicle_type_id UUID,
  p_pickup_datetime_utc TIMESTAMPTZ,
  p_pickup_address TEXT,
  p_dropoff_address TEXT,
  p_flight_number TEXT DEFAULT NULL,
  p_passenger_count INT DEFAULT 1,
  p_luggage_count INT DEFAULT 1,
  p_notes TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_customer_id UUID;
  v_fare_paise BIGINT;
  v_booking_id UUID;
  v_ref TEXT;
BEGIN
  v_customer_id := auth.uid();
  IF v_customer_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required to create a booking request.';
  END IF;

  -- Verify published route and fetch fixed price
  SELECT tp.base_fare_paise INTO v_fare_paise
  FROM public.transfer_prices tp
  JOIN public.transfer_routes tr ON tr.id = tp.route_id
  WHERE tp.route_id = p_route_id
    AND tp.vehicle_type_id = p_vehicle_type_id
    AND tr.published = TRUE;

  IF v_fare_paise IS NULL THEN
    RAISE EXCEPTION 'Invalid or unpublished transfer route / vehicle selection.';
  END IF;

  -- Generate readable reference
  v_ref := 'LGG-' || to_char(NOW(), 'YYMMDD') || '-' || upper(substr(encode(gen_random_bytes(3), 'hex'), 1, 4));

  INSERT INTO public.bookings (
    booking_reference,
    customer_id,
    route_id,
    vehicle_type_id,
    pickup_datetime_utc,
    pickup_address,
    dropoff_address,
    flight_number,
    passenger_count,
    luggage_count,
    total_amount_paise,
    status,
    payment_status,
    notes
  ) VALUES (
    v_ref,
    v_customer_id,
    p_route_id,
    p_vehicle_type_id,
    p_pickup_datetime_utc,
    p_pickup_address,
    p_dropoff_address,
    p_flight_number,
    p_passenger_count,
    p_luggage_count,
    v_fare_paise,
    'requested',
    'pending',
    p_notes
  ) RETURNING id INTO v_booking_id;

  RETURN v_booking_id;
END;
$$;

-- 8. Atomic RPC: create_trip_invite
CREATE OR REPLACE FUNCTION public.create_trip_invite(
  p_trip_id UUID,
  p_role public.trip_member_role DEFAULT 'viewer',
  p_valid_days INT DEFAULT 7
)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_caller UUID;
  v_token TEXT;
BEGIN
  v_caller := auth.uid();
  IF NOT private.is_trip_member(p_trip_id, v_caller) THEN
    RAISE EXCEPTION 'Not authorized to create an invite for this trip.';
  END IF;

  v_token := encode(gen_random_bytes(16), 'hex');

  INSERT INTO public.trip_invites (
    trip_id,
    invite_token,
    role,
    expires_at
  ) VALUES (
    p_trip_id,
    v_token,
    p_role,
    NOW() + (p_valid_days || ' days')::INTERVAL
  );

  RETURN v_token;
END;
$$;

-- 9. Atomic RPC: accept_trip_invite
CREATE OR REPLACE FUNCTION public.accept_trip_invite(p_token TEXT)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_caller UUID;
  v_invite RECORD;
BEGIN
  v_caller := auth.uid();
  IF v_caller IS NULL THEN
    RAISE EXCEPTION 'Authentication required to accept an invite.';
  END IF;

  SELECT * INTO v_invite
  FROM public.trip_invites
  WHERE invite_token = p_token
    AND expires_at > NOW()
    AND used_by IS NULL;

  IF v_invite IS NULL THEN
    RAISE EXCEPTION 'Invite token is invalid or has expired.';
  END IF;

  -- Add to members
  INSERT INTO public.trip_members (trip_id, user_id, role)
  VALUES (v_invite.trip_id, v_caller, v_invite.role)
  ON CONFLICT (trip_id, user_id) DO NOTHING;

  -- Mark invite used
  UPDATE public.trip_invites
  SET used_by = v_caller
  WHERE id = v_invite.id;

  RETURN v_invite.trip_id;
END;
$$;

-- 10. Atomic RPC: create_expense_with_splits
CREATE OR REPLACE FUNCTION public.create_expense_with_splits(
  p_trip_id UUID,
  p_amount_paise BIGINT,
  p_description TEXT,
  p_expense_date DATE,
  p_splits JSONB
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_caller UUID;
  v_expense_id UUID;
  v_split RECORD;
  v_total_split BIGINT := 0;
BEGIN
  v_caller := auth.uid();
  IF NOT private.is_trip_member(p_trip_id, v_caller) THEN
    RAISE EXCEPTION 'Only trip members can record shared expenses.';
  END IF;

  IF p_amount_paise <= 0 THEN
    RAISE EXCEPTION 'Expense amount must be positive integer paise.';
  END IF;

  INSERT INTO public.trip_expenses (
    trip_id,
    paid_by,
    amount_paise,
    description,
    expense_date
  ) VALUES (
    p_trip_id,
    v_caller,
    p_amount_paise,
    p_description,
    COALESCE(p_expense_date, CURRENT_DATE)
  ) RETURNING id INTO v_expense_id;

  FOR v_split IN SELECT * FROM jsonb_to_recordset(p_splits) AS x(user_id UUID, split_amount_paise BIGINT)
  LOOP
    IF NOT private.is_trip_member(p_trip_id, v_split.user_id) THEN
      RAISE EXCEPTION 'Split participant % is not a member of trip %', v_split.user_id, p_trip_id;
    END IF;

    INSERT INTO public.trip_expense_splits (expense_id, user_id, split_amount_paise)
    VALUES (v_expense_id, v_split.user_id, v_split.split_amount_paise);

    v_total_split := v_total_split + v_split.split_amount_paise;
  END LOOP;

  IF v_total_split <> p_amount_paise THEN
    RAISE EXCEPTION 'Sum of split amounts (%) does not match total expense amount (%)', v_total_split, p_amount_paise;
  END IF;

  RETURN v_expense_id;
END;
$$;
