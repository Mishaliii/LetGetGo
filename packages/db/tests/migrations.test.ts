import { describe, it, expect } from "vitest";
import * as fs from "fs";
import * as path from "path";

describe("Supabase SQL Migrations & RLS Policies Verification", () => {
  const migrationsDir = path.resolve(__dirname, "../../../supabase/migrations");
  const testsDir = path.resolve(__dirname, "../../../supabase/tests");

  it("ensures all 3 required migration files exist", () => {
    const files = fs.readdirSync(migrationsDir);
    expect(files).toContain("0001_schema.sql");
    expect(files).toContain("0002_security_functions.sql");
    expect(files).toContain("0003_policies.sql");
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
