-- ==============================================================================
-- LetGetGo Migration 0003: Row Level Security Policies & Grants
-- Covers:
--   Bug A: settlements_member_insert with qualified columns
--   Bug B: non-recursive driver/customer checks
--   Bug C: trip_poll_votes checking private.is_poll_open(poll_id)
--   Bug D: trips_member_read allowing owner_id = auth.uid() OR private.is_trip_member(id, auth.uid())
--   prices_public_read requiring r.published = TRUE
--   Storage bucket creation & policies
--   Explicit REVOKE + least-privilege GRANTs
-- ==============================================================================

-- 1. Enable RLS on all public tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE destinations ENABLE ROW LEVEL SECURITY;
ALTER TABLE places ENABLE ROW LEVEL SECURITY;
ALTER TABLE place_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE transfer_vehicle_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE transfer_routes ENABLE ROW LEVEL SECURITY;
ALTER TABLE transfer_prices ENABLE ROW LEVEL SECURITY;
ALTER TABLE driver_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE driver_vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE driver_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE booking_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_webhook_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE trip_spaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE trip_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE trip_invites ENABLE ROW LEVEL SECURITY;
ALTER TABLE trip_itinerary_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE trip_polls ENABLE ROW LEVEL SECURITY;
ALTER TABLE trip_poll_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE trip_poll_votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE trip_expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE trip_expense_splits ENABLE ROW LEVEL SECURITY;
ALTER TABLE trip_settlements ENABLE ROW LEVEL SECURITY;
ALTER TABLE trip_checklist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE trip_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE journal_articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE support_tickets ENABLE ROW LEVEL SECURITY;

-- 2. Profiles Policies
CREATE POLICY profiles_read ON profiles
  FOR SELECT USING (TRUE);

CREATE POLICY profiles_update ON profiles
  FOR UPDATE USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY profiles_insert ON profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- 3. User Roles Policies
CREATE POLICY user_roles_read ON user_roles
  FOR SELECT USING (auth.uid() = user_id OR private.is_admin(auth.uid()));

-- 4. Catalog Policies (Destinations, Places, Media, Vehicles)
CREATE POLICY destinations_read ON destinations
  FOR SELECT USING (status = 'published' OR private.is_admin(auth.uid()));

CREATE POLICY places_read ON places
  FOR SELECT USING (status = 'published' OR private.is_admin(auth.uid()));

CREATE POLICY place_media_read ON place_media
  FOR SELECT USING (TRUE);

CREATE POLICY vehicle_types_read ON transfer_vehicle_types
  FOR SELECT USING (is_active = TRUE OR private.is_admin(auth.uid()));

-- 5. Routes and Prices (prices_public_read checking r.published = TRUE)
CREATE POLICY routes_public_read ON transfer_routes
  FOR SELECT USING (published = TRUE OR private.is_admin(auth.uid()));

CREATE POLICY prices_public_read ON transfer_prices
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM transfer_routes r
      WHERE r.id = transfer_prices.route_id
        AND (r.published = TRUE OR private.is_admin(auth.uid()))
    )
  );

-- 6. Driver Profiles, Vehicles, and Documents (Bug B non-recursive checks)
CREATE POLICY driver_profiles_read ON driver_profiles
  FOR SELECT USING (
    user_id = auth.uid() OR
    private.is_customer_of_driver(id, auth.uid()) OR
    private.is_admin(auth.uid())
  );

CREATE POLICY driver_profiles_update ON driver_profiles
  FOR UPDATE USING (user_id = auth.uid() OR private.is_admin(auth.uid()));

CREATE POLICY driver_vehicles_read ON driver_vehicles
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM driver_profiles dp WHERE dp.id = driver_vehicles.driver_id AND dp.user_id = auth.uid()) OR
    private.is_customer_of_vehicle(id, auth.uid()) OR
    private.is_admin(auth.uid())
  );

CREATE POLICY driver_documents_owner ON driver_documents
  FOR ALL USING (
    EXISTS (SELECT 1 FROM driver_profiles dp WHERE dp.id = driver_documents.driver_id AND dp.user_id = auth.uid()) OR
    private.is_admin(auth.uid())
  );

-- 7. Bookings Policies
CREATE POLICY bookings_read ON bookings
  FOR SELECT USING (
    customer_id = auth.uid() OR
    EXISTS (SELECT 1 FROM driver_profiles dp WHERE dp.id = bookings.driver_id AND dp.user_id = auth.uid()) OR
    private.is_admin(auth.uid())
  );

CREATE POLICY bookings_insert ON bookings
  FOR INSERT WITH CHECK (customer_id = auth.uid());

CREATE POLICY bookings_update ON bookings
  FOR UPDATE USING (
    customer_id = auth.uid() OR
    EXISTS (SELECT 1 FROM driver_profiles dp WHERE dp.id = bookings.driver_id AND dp.user_id = auth.uid()) OR
    private.is_admin(auth.uid())
  );

CREATE POLICY booking_events_read ON booking_events
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM bookings b
      WHERE b.id = booking_events.booking_id
        AND (b.customer_id = auth.uid() OR private.is_admin(auth.uid()))
    )
  );

-- 8. Payment Transactions
CREATE POLICY payment_tx_read ON payment_transactions
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM bookings b
      WHERE b.id = payment_transactions.booking_id
        AND (b.customer_id = auth.uid() OR private.is_admin(auth.uid()))
    )
  );

-- 9. Trip Spaces (Bug D: trips_member_read allows owner_id = auth.uid() OR private.is_trip_member)
CREATE POLICY trips_member_read ON trip_spaces
  FOR SELECT USING (
    owner_id = auth.uid() OR
    private.is_trip_member(id, auth.uid())
  );

CREATE POLICY trips_insert ON trip_spaces
  FOR INSERT WITH CHECK (owner_id = auth.uid());

CREATE POLICY trips_owner_update ON trip_spaces
  FOR UPDATE USING (owner_id = auth.uid())
  WITH CHECK (owner_id = auth.uid());

CREATE POLICY trips_owner_delete ON trip_spaces
  FOR DELETE USING (owner_id = auth.uid());

-- Trip Members
CREATE POLICY trip_members_read ON trip_members
  FOR SELECT USING (private.is_trip_member(trip_id, auth.uid()));

CREATE POLICY trip_members_manage ON trip_members
  FOR ALL USING (
    EXISTS (SELECT 1 FROM trip_spaces ts WHERE ts.id = trip_members.trip_id AND ts.owner_id = auth.uid()) OR
    user_id = auth.uid()
  );

-- Trip Invites
CREATE POLICY trip_invites_read ON trip_invites
  FOR SELECT USING (private.is_trip_member(trip_id, auth.uid()));

CREATE POLICY trip_invites_manage ON trip_invites
  FOR INSERT WITH CHECK (private.is_trip_member(trip_id, auth.uid()));

-- Trip Itinerary Items
CREATE POLICY itinerary_read ON trip_itinerary_items
  FOR SELECT USING (private.is_trip_member(trip_id, auth.uid()));

CREATE POLICY itinerary_manage ON trip_itinerary_items
  FOR ALL USING (private.is_trip_member(trip_id, auth.uid()));

-- 10. Polls, Options & Votes (Bug C: is_poll_open check on votes)
CREATE POLICY polls_read ON trip_polls
  FOR SELECT USING (private.is_trip_member(trip_id, auth.uid()));

CREATE POLICY polls_manage ON trip_polls
  FOR ALL USING (private.is_trip_member(trip_id, auth.uid()));

CREATE POLICY poll_options_read ON trip_poll_options
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM trip_polls tp
      WHERE tp.id = trip_poll_options.poll_id
        AND private.is_trip_member(tp.trip_id, auth.uid())
    )
  );

CREATE POLICY poll_options_manage ON trip_poll_options
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM trip_polls tp
      WHERE tp.id = trip_poll_options.poll_id
        AND private.is_trip_member(tp.trip_id, auth.uid())
    )
  );

CREATE POLICY poll_votes_read ON trip_poll_votes
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM trip_polls tp
      WHERE tp.id = trip_poll_votes.poll_id
        AND private.is_trip_member(tp.trip_id, auth.uid())
    )
  );

CREATE POLICY poll_votes_insert ON trip_poll_votes
  FOR INSERT WITH CHECK (
    user_id = auth.uid() AND
    private.is_poll_open(trip_poll_votes.poll_id) AND
    EXISTS (
      SELECT 1 FROM trip_polls tp
      WHERE tp.id = trip_poll_votes.poll_id
        AND private.is_trip_member(tp.trip_id, auth.uid())
    )
  );

CREATE POLICY poll_votes_update ON trip_poll_votes
  FOR UPDATE USING (
    user_id = auth.uid() AND
    private.is_poll_open(trip_poll_votes.poll_id)
  )
  WITH CHECK (
    user_id = auth.uid() AND
    private.is_poll_open(trip_poll_votes.poll_id)
  );

CREATE POLICY poll_votes_delete ON trip_poll_votes
  FOR DELETE USING (
    user_id = auth.uid() AND
    private.is_poll_open(trip_poll_votes.poll_id)
  );

-- 11. Expenses, Splits & Settlements (Bug A: Qualified column targets)
CREATE POLICY expenses_read ON trip_expenses
  FOR SELECT USING (private.is_trip_member(trip_id, auth.uid()));

CREATE POLICY expenses_manage ON trip_expenses
  FOR ALL USING (private.is_trip_member(trip_id, auth.uid()));

CREATE POLICY expense_splits_read ON trip_expense_splits
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM trip_expenses te
      WHERE te.id = trip_expense_splits.expense_id
        AND private.is_trip_member(te.trip_id, auth.uid())
    )
  );

CREATE POLICY expense_splits_manage ON trip_expense_splits
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM trip_expenses te
      WHERE te.id = trip_expense_splits.expense_id
        AND private.is_trip_member(te.trip_id, auth.uid())
    )
  );

-- Bug A Fix: settlements_member_insert with qualified columns trip_settlements.trip_id and trip_settlements.to_user_id
CREATE POLICY settlements_member_read ON trip_settlements
  FOR SELECT USING (private.is_trip_member(trip_id, auth.uid()));

CREATE POLICY settlements_member_insert ON trip_settlements
  FOR INSERT WITH CHECK (
    private.is_trip_member(trip_settlements.trip_id, auth.uid()) AND
    trip_settlements.to_user_id IS NOT NULL AND
    auth.uid() = trip_settlements.from_user_id
  );

CREATE POLICY settlements_member_update ON trip_settlements
  FOR UPDATE USING (
    private.is_trip_member(trip_settlements.trip_id, auth.uid()) AND
    (auth.uid() = trip_settlements.from_user_id OR auth.uid() = trip_settlements.to_user_id)
  );

-- 12. Checklists & Files
CREATE POLICY checklist_read ON trip_checklist_items
  FOR SELECT USING (private.is_trip_member(trip_id, auth.uid()));

CREATE POLICY checklist_manage ON trip_checklist_items
  FOR ALL USING (private.is_trip_member(trip_id, auth.uid()));

CREATE POLICY trip_files_read ON trip_files
  FOR SELECT USING (private.is_trip_member(trip_id, auth.uid()));

CREATE POLICY trip_files_manage ON trip_files
  FOR ALL USING (private.is_trip_member(trip_id, auth.uid()));

-- 13. Journal & Support
CREATE POLICY journal_read ON journal_articles
  FOR SELECT USING (status = 'published' OR private.is_admin(auth.uid()));

CREATE POLICY support_user_policy ON support_tickets
  FOR ALL USING (user_id = auth.uid() OR private.is_admin(auth.uid()));

-- 14. Storage Buckets & Policies
DO $$
BEGIN
  INSERT INTO storage.buckets (id, name, public)
  VALUES
    ('place-media', 'place-media', TRUE),
    ('driver-kyc', 'driver-kyc', FALSE),
    ('trip-files', 'trip-files', FALSE)
  ON CONFLICT (id) DO NOTHING;
EXCEPTION
  WHEN undefined_table THEN
    -- In environments where storage schema is initialized separately
    NULL;
END $$;

DO $$
BEGIN
  -- Place Media: Public select, admin write
  CREATE POLICY "place_media_public_select" ON storage.objects
    FOR SELECT USING (bucket_id = 'place-media');
  CREATE POLICY "place_media_admin_write" ON storage.objects
    FOR INSERT WITH CHECK (bucket_id = 'place-media' AND private.is_admin(auth.uid()));

  -- Driver KYC: Driver upload & select own, admin select all
  CREATE POLICY "driver_kyc_select" ON storage.objects
    FOR SELECT USING (
      bucket_id = 'driver-kyc' AND
      (auth.uid()::text = (storage.foldername(name))[1] OR private.is_admin(auth.uid()))
    );
  CREATE POLICY "driver_kyc_insert" ON storage.objects
    FOR INSERT WITH CHECK (
      bucket_id = 'driver-kyc' AND
      auth.uid()::text = (storage.foldername(name))[1]
    );

  -- Trip Files: Trip members only
  CREATE POLICY "trip_files_access" ON storage.objects
    FOR ALL USING (
      bucket_id = 'trip-files' AND
      private.is_trip_member((storage.foldername(name))[1]::uuid, auth.uid())
    );
EXCEPTION
  WHEN undefined_table THEN NULL;
  WHEN duplicate_object THEN NULL;
END $$;

-- 15. Explicit REVOKE + Least-Privilege Grants
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM public, anon;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA public FROM public, anon;
REVOKE ALL ON SCHEMA private FROM public, anon, authenticated;

-- Grants for Anon (Catalog & Public Content)
GRANT SELECT ON public.destinations TO anon;
GRANT SELECT ON public.places TO anon;
GRANT SELECT ON public.place_media TO anon;
GRANT SELECT ON public.transfer_vehicle_types TO anon;
GRANT SELECT ON public.transfer_routes TO anon;
GRANT SELECT ON public.transfer_prices TO anon;
GRANT SELECT ON public.journal_articles TO anon;

-- Grants for Authenticated Users
GRANT SELECT ON public.destinations, public.places, public.place_media,
  public.transfer_vehicle_types, public.transfer_routes, public.transfer_prices,
  public.journal_articles TO authenticated;

GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT SELECT ON public.user_roles TO authenticated;

GRANT SELECT, INSERT, UPDATE ON public.bookings TO authenticated;
GRANT SELECT ON public.booking_events TO authenticated;
GRANT SELECT ON public.payment_transactions TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.trip_spaces TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.trip_members TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.trip_invites TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.trip_itinerary_items TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.trip_polls TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.trip_poll_options TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.trip_poll_votes TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.trip_expenses TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.trip_expense_splits TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.trip_settlements TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.trip_checklist_items TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.trip_files TO authenticated;

GRANT SELECT, INSERT, UPDATE ON public.driver_profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.driver_vehicles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.driver_documents TO authenticated;

GRANT SELECT, INSERT ON public.support_tickets TO authenticated;

-- RPC Execution Grants
GRANT EXECUTE ON FUNCTION public.create_booking_request TO authenticated;
GRANT EXECUTE ON FUNCTION public.create_trip_invite TO authenticated;
GRANT EXECUTE ON FUNCTION public.accept_trip_invite TO authenticated;
GRANT EXECUTE ON FUNCTION public.create_expense_with_splits TO authenticated;
