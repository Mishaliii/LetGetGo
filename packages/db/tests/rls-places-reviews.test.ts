import fs from "fs";
import path from "path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../src/types/database";

function loadSupabaseEnv() {
  const possiblePaths = [
    path.resolve(process.cwd(), ".env.local"),
    path.resolve(process.cwd(), "../../.env.local"),
    path.resolve(__dirname, "../../../.env.local")
  ];

  const env: Record<string, string> = { ...(process.env as Record<string, string>) };

  for (const envPath of possiblePaths) {
    if (fs.existsSync(envPath)) {
      const content = fs.readFileSync(envPath, "utf8");
      for (const line of content.split("\n")) {
        const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
        if (match && match[1]) {
          let val = match[2] || "";
          if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
            val = val.slice(1, -1);
          }
          env[match[1]] = val.trim();
        }
      }
      break;
    }
  }

  const url = env["NEXT_PUBLIC_SUPABASE_URL"] || "";
  const anonKey = env["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"] || env["NEXT_PUBLIC_SUPABASE_ANON_KEY"] || "";
  const serviceRoleKey = env["SUPABASE_SERVICE_ROLE_KEY"] || "";

  return { url, anonKey, serviceRoleKey };
}

describe("Slice C13a: Places, Reviews & Bayesian Ranking Live RLS Verification", () => {
  const { url, anonKey, serviceRoleKey } = loadSupabaseEnv();

  const isConfigured = Boolean(
    url && !url.includes("placeholder") &&
    anonKey && !anonKey.includes("placeholder") &&
    serviceRoleKey && !serviceRoleKey.includes("placeholder")
  );

  let adminClient: SupabaseClient<Database>;
  let anonClient: SupabaseClient<Database>;
  let userAClient: SupabaseClient<Database>;
  let userBClient: SupabaseClient<Database>;
  let opsAdminClient: SupabaseClient<Database>;

  let userAId: string;
  let userBId: string;
  let opsAdminId: string;
  const userAEmail = `test-c13-usera-${Date.now()}@letgetgo-live-test.local`;
  const userBEmail = `test-c13-userb-${Date.now()}@letgetgo-live-test.local`;
  const opsAdminEmail = `test-c13-opsadmin-${Date.now()}@letgetgo-live-test.local`;
  const testPassword = "TestPassword_123!Secure";

  let testDestinationId: string;
  let testPlaceId: string;
  let testUnpublishedPlaceId: string;

  beforeAll(async () => {
    if (!isConfigured) {
      console.warn("Supabase credentials missing or placeholders; skipping live RLS tests.");
      return;
    }

    adminClient = createClient<Database>(url, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false }
    });
    anonClient = createClient<Database>(url, anonKey, {
      auth: { autoRefreshToken: false, persistSession: false }
    });

    // Create User A
    const { data: uA, error: errA } = await adminClient.auth.admin.createUser({
      email: userAEmail,
      password: testPassword,
      email_confirm: true,
      user_metadata: { display_name: "Live Test User A" }
    });
    expect(errA).toBeNull();
    userAId = uA.user!.id;

    // Create User B
    const { data: uB, error: errB } = await adminClient.auth.admin.createUser({
      email: userBEmail,
      password: testPassword,
      email_confirm: true,
      user_metadata: { display_name: "Live Test User B" }
    });
    expect(errB).toBeNull();
    userBId = uB.user!.id;

    // Create Ops Admin User
    const { data: uOps, error: errOps } = await adminClient.auth.admin.createUser({
      email: opsAdminEmail,
      password: testPassword,
      email_confirm: true,
      user_metadata: { display_name: "Live Test Ops Admin" }
    });
    expect(errOps).toBeNull();
    opsAdminId = uOps.user!.id;

    // Assign ops_admin role to opsAdminUser
    await adminClient
      .from("user_roles")
      .upsert({ user_id: opsAdminId, role: "ops_admin" });

    // Authenticate user clients
    userAClient = createClient<Database>(url, anonKey, {
      auth: { autoRefreshToken: false, persistSession: false }
    });
    const { error: signInAErr } = await userAClient.auth.signInWithPassword({
      email: userAEmail,
      password: testPassword
    });
    expect(signInAErr).toBeNull();

    userBClient = createClient<Database>(url, anonKey, {
      auth: { autoRefreshToken: false, persistSession: false }
    });
    const { error: signInBErr } = await userBClient.auth.signInWithPassword({
      email: userBEmail,
      password: testPassword
    });
    expect(signInBErr).toBeNull();

    opsAdminClient = createClient<Database>(url, anonKey, {
      auth: { autoRefreshToken: false, persistSession: false }
    });
    const { error: signInOpsErr } = await opsAdminClient.auth.signInWithPassword({
      email: opsAdminEmail,
      password: testPassword
    });
    expect(signInOpsErr).toBeNull();

    // Create a test published destination
    const { data: dest, error: destErr } = await adminClient
      .from("destinations")
      .insert({
        name: "Places Live Test Destination",
        slug: `places-test-dest-${Date.now()}`,
        district: "Idukki",
        status: "published"
      })
      .select("id")
      .single();
    expect(destErr).toBeNull();
    testDestinationId = dest!.id;

    // Create a published test place
    const { data: place, error: placeErr } = await adminClient
      .from("places")
      .insert({
        destination_id: testDestinationId,
        name: "Tea Museum Test",
        slug: `tea-museum-${Date.now()}`,
        category: "attraction",
        place_type: "attraction",
        lat: 10.08,
        lng: 77.06,
        status: "published"
      })
      .select("id")
      .single();
    expect(placeErr).toBeNull();
    testPlaceId = place!.id;

    // Create an unpublished test place
    const { data: unpubPlace, error: unpubPlaceErr } = await adminClient
      .from("places")
      .insert({
        destination_id: testDestinationId,
        name: "Secret Viewpoint Draft",
        slug: `secret-viewpoint-${Date.now()}`,
        category: "attraction",
        place_type: "attraction",
        lat: 10.09,
        lng: 77.07,
        status: "draft"
      })
      .select("id")
      .single();
    expect(unpubPlaceErr).toBeNull();
    testUnpublishedPlaceId = unpubPlace!.id;
  });

  afterAll(async () => {
    if (!isConfigured || !adminClient) return;

    // Cleanup places and destinations
    if (testPlaceId) {
      await adminClient.from("places").delete().eq("id", testPlaceId);
    }
    if (testUnpublishedPlaceId) {
      await adminClient.from("places").delete().eq("id", testUnpublishedPlaceId);
    }
    if (testDestinationId) {
      await adminClient.from("destinations").delete().eq("id", testDestinationId);
    }

    // Cleanup test users
    if (userAId) await adminClient.auth.admin.deleteUser(userAId);
    if (userBId) await adminClient.auth.admin.deleteUser(userBId);
    if (opsAdminId) await adminClient.auth.admin.deleteUser(opsAdminId);
  });

  it("Test 1: Public/anon sees only published places and published reviews", async () => {
    if (!isConfigured) return;

    // Anon cannot see draft place
    const { data: draftPlaces } = await anonClient
      .from("places")
      .select("id")
      .eq("id", testUnpublishedPlaceId);
    expect(draftPlaces?.length || 0).toBe(0);

    // Anon sees published place
    const { data: pubPlaces } = await anonClient
      .from("places")
      .select("id")
      .eq("id", testPlaceId);
    expect(pubPlaces?.length).toBe(1);
  });

  it("Test 2 & 3: User A inserts review (defaults to pending); User B cannot see pending review", async () => {
    if (!isConfigured) return;

    // User A inserts review
    const { data: reviewA, error: insertErr } = await userAClient
      .from("reviews")
      .insert({
        place_id: testPlaceId,
        rating: 5,
        title: "Spectacular misty hills and tea factory",
        body: "The historical estate machinery is fascinating and tea tasting was memorable.",
        visited_on: "2026-11-20"
      })
      .select()
      .single();

    expect(insertErr).toBeNull();
    expect(reviewA?.status).toBe("pending");
    expect(reviewA?.user_id).toBe(userAId);

    // User B attempts to read User A's pending review -> returns 0 rows
    const { data: userBRead } = await userBClient
      .from("reviews")
      .select("id")
      .eq("id", reviewA!.id);
    expect(userBRead?.length || 0).toBe(0);

    // Anon attempts to read User A's pending review -> returns 0 rows
    const { data: anonRead } = await anonClient
      .from("reviews")
      .select("id")
      .eq("id", reviewA!.id);
    expect(anonRead?.length || 0).toBe(0);

    // User A can see their own pending review
    const { data: userARead } = await userAClient
      .from("reviews")
      .select("id, status")
      .eq("id", reviewA!.id);
    expect(userARead?.length).toBe(1);
    expect(userARead?.[0]?.status).toBe("pending");
  });

  it("Test 4: User A cannot self-publish review on insert or update", async () => {
    if (!isConfigured) return;

    // Fetch review A
    const { data: reviews } = await userAClient
      .from("reviews")
      .select("id, status")
      .eq("place_id", testPlaceId);
    expect(reviews && reviews.length > 0).toBe(true);
    const reviewId = reviews![0]!.id;

    // User A tries to update status to 'published'
    const { data: updatedReview, error: updateErr } = await userAClient
      .from("reviews")
      .update({ status: "published" as const })
      .eq("id", reviewId)
      .select("status")
      .single();

    expect(updateErr).toBeNull();
    // Trigger forces status to remain pending
    expect(updatedReview?.status).toBe("pending");
  });

  it("Test 5 & 6: Non-admin cannot set verified_visit and cannot change user_id", async () => {
    if (!isConfigured) return;

    const { data: reviews } = await userAClient
      .from("reviews")
      .select("id, user_id, verified_visit")
      .eq("place_id", testPlaceId);
    expect(reviews && reviews.length > 0).toBe(true);
    const reviewId = reviews![0]!.id;

    // User A tries to set verified_visit = true
    const { data: updatedVerified } = await userAClient
      .from("reviews")
      .update({ verified_visit: true })
      .eq("id", reviewId)
      .select("verified_visit")
      .single();
    expect(updatedVerified?.verified_visit).toBe(false);

    // User A tries to change user_id to User B's ID -> rejected by trigger
    const { error: reassignErr } = await userAClient
      .from("reviews")
      .update({ user_id: userBId })
      .eq("id", reviewId);
    expect(reassignErr).not.toBeNull();
  });

  it("Test 7: Unique review per user per place enforced", async () => {
    if (!isConfigured) return;

    // User A tries to insert a second review for the same place -> fails with unique violation
    const { error: duplicateErr } = await userAClient
      .from("reviews")
      .insert({
        place_id: testPlaceId,
        rating: 4,
        body: "Attempting a second duplicate review for the exact same place.",
        visited_on: "2026-11-21"
      });

    expect(duplicateErr).not.toBeNull();
  });

  it("Test 8: Owner edit resets status to pending for re-moderation", async () => {
    if (!isConfigured) return;

    const { data: reviews } = await adminClient
      .from("reviews")
      .select("id")
      .eq("place_id", testPlaceId);
    expect(reviews && reviews.length > 0).toBe(true);
    const reviewId = reviews![0]!.id;

    // Ops Admin approves and publishes review
    await adminClient
      .from("reviews")
      .update({ status: "published" })
      .eq("id", reviewId);

    // Verify it is published
    const { data: pubCheck } = await anonClient
      .from("reviews")
      .select("id, status")
      .eq("id", reviewId);
    expect(pubCheck?.length).toBe(1);
    expect(pubCheck?.[0]?.status).toBe("published");

    // User A edits the review body
    const { data: afterEdit, error: editErr } = await userAClient
      .from("reviews")
      .update({ body: "Updated review body after visit with additional details." })
      .eq("id", reviewId)
      .select("status")
      .single();

    expect(editErr).toBeNull();
    // Rule: author edit resets status back to pending
    expect(afterEdit?.status).toBe("pending");

    // Anon can no longer see it until re-approved
    const { data: anonCheckAfterEdit } = await anonClient
      .from("reviews")
      .select("id")
      .eq("id", reviewId);
    expect(anonCheckAfterEdit?.length || 0).toBe(0);

    // Re-publish for remaining tests
    await adminClient
      .from("reviews")
      .update({ status: "published" })
      .eq("id", reviewId);
  });

  it("Test 9: User cannot edit another user's review", async () => {
    if (!isConfigured) return;

    const { data: reviews } = await adminClient
      .from("reviews")
      .select("id, body")
      .eq("place_id", testPlaceId);
    expect(reviews && reviews.length > 0).toBe(true);
    const reviewId = reviews![0]!.id;
    const originalBody = reviews![0]!.body;

    // User B tries to update User A's review
    const { data: unauthorizedUpdate } = await userBClient
      .from("reviews")
      .update({ body: "Malicious edit attempt by User B." })
      .eq("id", reviewId)
      .select();

    // RLS policy prevents update on another user's row (returns empty updated array)
    expect(unauthorizedUpdate?.length || 0).toBe(0);

    // Check body remained intact
    const { data: checkReview } = await adminClient
      .from("reviews")
      .select("body")
      .eq("id", reviewId)
      .single();
    expect(checkReview?.body).toBe(originalBody);
  });

  it("Test 10: Review reporting: authenticated can report; unique per user; anon cannot read reports", async () => {
    if (!isConfigured) return;

    const { data: reviews } = await adminClient
      .from("reviews")
      .select("id")
      .eq("place_id", testPlaceId);
    expect(reviews && reviews.length > 0).toBe(true);
    const reviewId = reviews![0]!.id;

    // User B reports User A's review
    const { data: reportB, error: reportErr } = await userBClient
      .from("review_reports")
      .insert({
        review_id: reviewId,
        reporter_id: userBId,
        reason: "Inappropriate language or commercial promotion",
        details: "Please verify accuracy of this review."
      })
      .select()
      .single();

    expect(reportErr).toBeNull();
    expect(reportB?.status).toBe("open");

    // User B attempts to submit a duplicate report for the same review -> rejected
    const { error: dupReportErr } = await userBClient
      .from("review_reports")
      .insert({
        review_id: reviewId,
        reporter_id: userBId,
        reason: "Duplicate report attempt"
      });
    expect(dupReportErr).not.toBeNull();

    // Anon attempts to read reports -> blocked by RLS / 0 rows
    const { data: anonReports } = await anonClient
      .from("review_reports")
      .select("*");
    expect(anonReports?.length || 0).toBe(0);

    // Another user (User A) who did not file the report cannot see it -> 0 rows
    const { data: userAReports } = await userAClient
      .from("review_reports")
      .select("*");
    expect(userAReports?.length || 0).toBe(0);

    // Reporter (User B) can see their own filed report
    const { data: userBReports } = await userBClient
      .from("review_reports")
      .select("*");
    expect(userBReports?.length).toBe(1);

    // Clean up report
    await adminClient.from("review_reports").delete().eq("review_id", reviewId);
  });

  it("Test 11: Bayesian place_ratings view privacy: exposes NO user IDs and shows aggregated score", async () => {
    if (!isConfigured) return;

    const { data: ratingRow, error: viewErr } = await anonClient
      .from("place_ratings")
      .select("*")
      .eq("place_id", testPlaceId)
      .single();

    expect(viewErr).toBeNull();
    expect(ratingRow).toBeDefined();
    expect(ratingRow?.place_id).toBe(testPlaceId);
    expect(ratingRow?.published_review_count).toBe(1);

    // Ensure NO user IDs are exposed in the view schema
    const keys = Object.keys(ratingRow || {});
    expect(keys).not.toContain("user_id");
    expect(keys).not.toContain("reporter_id");
    expect(keys).not.toContain("moderated_by");
    expect(keys).toContain("published_review_count");
    expect(keys).toContain("bayesian_score");
  });

  it("Test 12: User can delete own review; other users cannot delete it", async () => {
    if (!isConfigured) return;

    const { data: reviews } = await adminClient
      .from("reviews")
      .select("id")
      .eq("place_id", testPlaceId);
    expect(reviews && reviews.length > 0).toBe(true);
    const reviewId = reviews![0]!.id;

    // User B tries to delete User A's review -> 0 rows deleted
    const { data: unauthorizedDel } = await userBClient
      .from("reviews")
      .delete()
      .eq("id", reviewId)
      .select();
    expect(unauthorizedDel?.length || 0).toBe(0);

    // User A deletes their own review -> succeeds
    const { data: authorizedDel, error: delErr } = await userAClient
      .from("reviews")
      .delete()
      .eq("id", reviewId)
      .select();
    expect(delErr).toBeNull();
    expect(authorizedDel?.length).toBe(1);

    // Confirm it is gone
    const { data: checkDeleted } = await adminClient
      .from("reviews")
      .select("id")
      .eq("id", reviewId);
    expect(checkDeleted?.length || 0).toBe(0);
  });
});
