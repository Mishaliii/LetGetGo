import { describe, it, expect } from "vitest";
import * as fs from "fs";
import * as path from "path";

describe("Supabase SQL Migrations & RLS Policies Verification", () => {
  const migrationsDir = path.resolve(__dirname, "../../../supabase/migrations");
  const testsDir = path.resolve(__dirname, "../../../supabase/tests");

  it("ensures all required migration files exist", () => {
    const files = fs.readdirSync(migrationsDir);
    expect(files).toContain("0001_schema.sql");
    expect(files).toContain("0002_security_functions.sql");
    expect(files).toContain("0003_policies.sql");
    expect(files).toContain("0004_catalogue_ops_admin.sql");
    expect(files).toContain("0005_destinations_launch_catalog.sql");
    expect(files).toContain("0006_grant_public_read.sql");
    expect(files).toContain("0007_restrict_crypto_grants.sql");
    expect(files).toContain("0008_admin_write_grants.sql");
    expect(files).toContain("0009_places_reviews.sql");
    expect(files).toContain("0010_places_reviews_refinements.sql");
    expect(files).toContain("0011_transfers_bookings_fk.sql");
    expect(files).toContain("0012_trip_space.sql");
    expect(files).toContain("0013_fix_trip_owner_role.sql");
    expect(files).toContain("0014_cleanup_test_rows.sql");
    expect(files).toContain("0019_destination_detail_fields.sql");
    expect(files).toContain("0020_fix_destinations_read_policy.sql");
    expect(files).toContain("0021_audit_clear_unverified_sources_and_hours.sql");
    expect(files).toContain("0022_supplier_applications.sql");
    expect(files).toContain("0023_grant_update_supplier_applications.sql");
    expect(files).toContain("0024_supplier_rooms.sql");
  });

  it("verifies 0022_supplier_applications enables RLS for applicants and admins", () => {
    const m22Sql = fs.readFileSync(
      path.join(migrationsDir, "0022_supplier_applications.sql"),
      "utf-8"
    );
    expect(m22Sql).toContain("CREATE TABLE IF NOT EXISTS public.supplier_applications");
    expect(m22Sql).toContain("ENABLE ROW LEVEL SECURITY");
    expect(m22Sql).toContain("supplier_applications_select_own");
    expect(m22Sql).toContain("supplier_applications_insert_own");
    expect(m22Sql).toContain("supplier_applications_admin_select");
    expect(m22Sql).toContain("supplier_applications_admin_update");
  });

  it("verifies 0021_audit_clear_unverified_sources_and_hours clears unverified sources and opening_hours_verified", () => {
    const m21Sql = fs.readFileSync(
      path.join(migrationsDir, "0021_audit_clear_unverified_sources_and_hours.sql"),
      "utf-8"
    );
    expect(m21Sql).toContain("UPDATE public.places");
    expect(m21Sql).toContain("source_note = NULL");
    expect(m21Sql).toContain("source_reference = NULL");
    expect(m21Sql).toContain("opening_hours_verified = FALSE");
    expect(m21Sql).toContain("admin_audit_logs");
  });

  it("verifies 0019_destination_detail_fields migration adds missing destination detail columns and 0020 preserves content-manager RLS", () => {
    const m19Sql = fs.readFileSync(
      path.join(migrationsDir, "0019_destination_detail_fields.sql"),
      "utf-8"
    );
    const m20Sql = fs.readFileSync(
      path.join(migrationsDir, "0020_fix_destinations_read_policy.sql"),
      "utf-8"
    );
    expect(m19Sql).toContain("ALTER TABLE public.destinations");
    expect(m19Sql).toContain("best_time_to_visit");
    expect(m19Sql).toContain("how_to_reach_road");
    expect(m19Sql).toContain("how_to_reach_rail");
    expect(m19Sql).toContain("how_to_reach_air");
    expect(m20Sql).toContain("destinations_read");
    expect(m20Sql).toContain("status = 'published'");
    expect(m20Sql).toContain("private.is_content_manager(auth.uid())");
  });

  it("verifies 0014_cleanup_test_rows migration deletes ops-dest- and ops-route test rows", () => {
    const m14Sql = fs.readFileSync(path.join(migrationsDir, "0014_cleanup_test_rows.sql"), "utf-8");
    expect(m14Sql).toContain("DELETE FROM destinations");
    expect(m14Sql).toContain("slug LIKE 'ops-dest-%'");
    expect(m14Sql).toContain("DELETE FROM transfer_routes");
    expect(m14Sql).toContain("ops-route-1795589850692");
  });

  it("verifies 0013_fix_trip_owner_role migration sets owner role in trigger", () => {
    const m13Sql = fs.readFileSync(path.join(migrationsDir, "0013_fix_trip_owner_role.sql"), "utf-8");
    expect(m13Sql).toContain("role = 'owner'");
    expect(m13Sql).toContain("trigger_auto_add_trip_owner_as_member");
  });

  it("verifies 0012_trip_space migration enhances trip tables, adds trip_notes and auto owner membership", () => {
    const m12Sql = fs.readFileSync(path.join(migrationsDir, "0012_trip_space.sql"), "utf-8");
    expect(m12Sql).toContain("destination_corridor");
    expect(m12Sql).toContain("fk_itinerary_booking");
    expect(m12Sql).toContain("CREATE TABLE IF NOT EXISTS public.trip_notes");
    expect(m12Sql).toContain("trigger_auto_add_trip_owner_as_member");
    expect(m12Sql).toContain("GRANT SELECT, INSERT, UPDATE, DELETE ON public.trip_spaces TO authenticated");
  });

  it("verifies 0011_transfers_bookings_fk migration adds reviews booking foreign key and trigger", () => {
    const m11Sql = fs.readFileSync(path.join(migrationsDir, "0011_transfers_bookings_fk.sql"), "utf-8");
    expect(m11Sql).toContain("fk_reviews_booking");
    expect(m11Sql).toContain("REFERENCES public.bookings(id)");
    expect(m11Sql).toContain("has_valid_completed_booking");
    expect(m11Sql).toContain("NEW.verified_visit := TRUE");
  });

  it("verifies 0010_places_reviews_refinements migration refines trigger and review_reports policy", () => {
    const m10Sql = fs.readFileSync(path.join(migrationsDir, "0010_places_reviews_refinements.sql"), "utf-8");
    expect(m10Sql).toContain("is_privileged := (auth.role() = 'service_role') OR (auth.uid() IS NOT NULL AND private.is_admin(auth.uid()))");
    expect(m10Sql).toContain("review_reports_select_policy");
  });

  it("verifies 0009_places_reviews migration creates reviews, reports, place_ratings view and strict RLS", () => {
    const m9Sql = fs.readFileSync(path.join(migrationsDir, "0009_places_reviews.sql"), "utf-8");
    expect(m9Sql).toContain("CREATE TABLE IF NOT EXISTS public.reviews");
    expect(m9Sql).toContain("CREATE TABLE IF NOT EXISTS public.review_reports");
    expect(m9Sql).toContain("CREATE VIEW public.place_ratings");
    expect(m9Sql).toContain("WITH (security_invoker = true)");
    expect(m9Sql).toContain("unique_place_user_review UNIQUE (place_id, user_id)");
    expect(m9Sql).toContain("unique_review_reporter UNIQUE (review_id, reporter_id)");
    expect(m9Sql).toContain("trigger_enforce_review_rules");
    expect(m9Sql).toContain("GRANT SELECT ON public.reviews TO anon, authenticated");
    expect(m9Sql).toContain("GRANT SELECT ON public.place_ratings TO anon, authenticated, service_role");
  });

  it("verifies 0007_restrict_crypto_grants migration revokes crypto execution from public and anon", () => {
    const m7Sql = fs.readFileSync(path.join(migrationsDir, "0007_restrict_crypto_grants.sql"), "utf-8");
    expect(m7Sql).toContain("REVOKE EXECUTE ON FUNCTION public.gen_random_bytes(integer) FROM PUBLIC");
    expect(m7Sql).toContain("REVOKE EXECUTE ON FUNCTION public.gen_random_bytes(integer) FROM anon");
    expect(m7Sql).toContain("GRANT EXECUTE ON FUNCTION public.gen_random_bytes(integer) TO authenticated");
    expect(m7Sql).toContain("GRANT EXECUTE ON FUNCTION public.gen_random_bytes(integer) TO service_role");
  });

  it("verifies 0004_catalogue_ops_admin migration schema, functions, and admin write policies", () => {
    const m4Sql = fs.readFileSync(path.join(migrationsDir, "0004_catalogue_ops_admin.sql"), "utf-8");
    expect(m4Sql).toContain("ALTER TYPE app_role ADD VALUE IF NOT EXISTS 'ops_admin'");
    expect(m4Sql).toContain("private.is_ops_admin");
    expect(m4Sql).toContain("source_reference");
    expect(m4Sql).toContain("fact_checked_at");
    expect(m4Sql).toContain("photographer_credit");
    expect(m4Sql).toContain("licence_reference");
    expect(m4Sql).toContain("valid_from");
    expect(m4Sql).toContain("is_active");
    expect(m4Sql).toContain("included_items");
    expect(m4Sql).toContain("excluded_items");
    expect(m4Sql).toContain("cancellation_terms");
    expect(m4Sql).toContain("quoted_total_paise");
    expect(m4Sql).toContain("price_snapshot");
    expect(m4Sql).toContain("destinations_admin_write");
    expect(m4Sql).toContain("places_admin_write");
    expect(m4Sql).toContain("place_media_admin_write");
    expect(m4Sql).toContain("routes_admin_write");
    expect(m4Sql).toContain("prices_admin_write");
  });

  it("verifies Bug A fix: settlements_member_insert uses qualified column references", () => {
    const policiesSql = fs.readFileSync(path.join(migrationsDir, "0003_policies.sql"), "utf-8");
    expect(policiesSql).toContain("settlements_member_insert");
    expect(policiesSql).toContain("trip_settlements.trip_id");
    expect(policiesSql).toContain("trip_settlements.to_user_id");
  });

  it("verifies Bug B fix: private schema non-recursive helpers with search_path = ''", () => {
    const secSql = fs.readFileSync(path.join(migrationsDir, "0002_security_functions.sql"), "utf-8");
    expect(secSql).toContain("CREATE OR REPLACE FUNCTION private.is_driver_user");
    expect(secSql).toContain("CREATE OR REPLACE FUNCTION private.is_customer_of_driver");
    expect(secSql).toContain("CREATE OR REPLACE FUNCTION private.is_customer_of_vehicle");
    expect(secSql).toContain("SET search_path = ''");
  });

  it("verifies Bug C fix: composite unique constraint and foreign key on poll options and is_poll_open check", () => {
    const schemaSql = fs.readFileSync(path.join(migrationsDir, "0001_schema.sql"), "utf-8");
    const policiesSql = fs.readFileSync(path.join(migrationsDir, "0003_policies.sql"), "utf-8");

    expect(schemaSql).toContain("CONSTRAINT uq_poll_option UNIQUE (id, poll_id)");
    expect(schemaSql).toContain("FOREIGN KEY (option_id, poll_id)");
    expect(policiesSql).toContain("private.is_poll_open(trip_poll_votes.poll_id)");
  });

  it("verifies Bug D fix: trips_member_read allows owner_id = auth.uid() OR private.is_trip_member", () => {
    const policiesSql = fs.readFileSync(path.join(migrationsDir, "0003_policies.sql"), "utf-8");
    expect(policiesSql).toContain("trips_member_read");
    expect(policiesSql).toContain("owner_id = auth.uid()");
    expect(policiesSql).toContain("private.is_trip_member");
  });

  it("verifies prices_public_read requires published route", () => {
    const policiesSql = fs.readFileSync(path.join(migrationsDir, "0003_policies.sql"), "utf-8");
    expect(policiesSql).toContain("prices_public_read");
    expect(policiesSql).toContain("r.published = TRUE");
  });

  it("verifies atomic RPC functions and trigger validations exist", () => {
    const secSql = fs.readFileSync(path.join(migrationsDir, "0002_security_functions.sql"), "utf-8");
    const schemaSql = fs.readFileSync(path.join(migrationsDir, "0001_schema.sql"), "utf-8");

    expect(secSql).toContain("create_booking_request");
    expect(secSql).toContain("create_trip_invite");
    expect(secSql).toContain("accept_trip_invite");
    expect(secSql).toContain("create_expense_with_splits");
    expect(schemaSql).toContain("is_valid_booking_transition");
  });

  it("verifies runnable SQL RLS test suite exists and covers all 10 acceptance rows", () => {
    const testSql = fs.readFileSync(path.join(testsDir, "rls_tests.sql"), "utf-8");
    expect(testSql).toContain("TEST 1: User Profiles RLS Isolation");
    expect(testSql).toContain("TEST 2: Route & Pricing Visibility");
    expect(testSql).toContain("TEST 3: Bug D");
    expect(testSql).toContain("TEST 4: Trip Member Isolation");
    expect(testSql).toContain("TEST 5: Bug C");
    expect(testSql).toContain("TEST 6: Expense Creation & Splits Isolation");
    expect(testSql).toContain("TEST 7: Bug A");
    expect(testSql).toContain("TEST 8: Bug B");
    expect(testSql).toContain("TEST 9: Booking Status Transitions");
    expect(testSql).toContain("TEST 10: Least-Privilege Grants");
    expect(testSql).toContain("ROLLBACK;");
  });
});
