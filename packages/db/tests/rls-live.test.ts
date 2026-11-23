import fs from "fs";
import path from "path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../src/types/database";

/**
 * Reads environment variables from root or apps/web .env.local without exposing secrets in logs.
 */
function loadSupabaseEnv() {
  const possiblePaths = [
    path.resolve(process.cwd(), ".env.local"),
    path.resolve(process.cwd(), "../../.env.local"),
    path.resolve(__dirname, "../../../.env.local")
  ];

  const env: Record<string, string> = { ...process.env as Record<string, string> };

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

describe("Live Supabase Row Level Security (RLS) Verification", () => {
  const { url, anonKey, serviceRoleKey } = loadSupabaseEnv();

  // Guard: if credentials are not present, skip with clear error
  const isConfigured = Boolean(
    url && !url.includes("placeholder") &&
    anonKey && !anonKey.includes("placeholder") &&
    serviceRoleKey && !serviceRoleKey.includes("placeholder")
  );

  let adminClient: SupabaseClient<Database>;
  let anonClient: SupabaseClient<Database>;
  let userAClient: SupabaseClient<Database>;
  let userBClient: SupabaseClient<Database>;

  let userAId: string;
  let userBId: string;
  const userAEmail = `test-rls-usera-${Date.now()}@letgetgo-live-test.local`;
  const userBEmail = `test-rls-userb-${Date.now()}@letgetgo-live-test.local`;
  const testPassword = "TestPassword_123!Secure";

  const createdDestinationIds: string[] = [];

  beforeAll(async () => {
    if (!isConfigured) {
      console.warn("[RLS Test Suite] Supabase credentials not found in .env.local; skipping live tests.");
      return;
    }

    // 1. Instantiate admin client with service_role key (bypasses RLS for setup/cleanup)
    adminClient = createClient<Database>(url, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false }
    });

    // 2. Instantiate public/anon client (strictly bounded by anon RLS)
    anonClient = createClient<Database>(url, anonKey, {
      auth: { autoRefreshToken: false, persistSession: false }
    });

    // 3. Create real test users A and B in auth.users
    const { data: userARes, error: userAErr } = await adminClient.auth.admin.createUser({
      email: userAEmail,
      password: testPassword,
      email_confirm: true
    });
    if (userAErr || !userARes.user) {
      throw new Error(`Failed to create test User A: ${userAErr?.message}`);
    }
    userAId = userARes.user.id;

    const { data: userBRes, error: userBErr } = await adminClient.auth.admin.createUser({
      email: userBEmail,
      password: testPassword,
      email_confirm: true
    });
    if (userBErr || !userBRes.user) {
      throw new Error(`Failed to create test User B: ${userBErr?.message}`);
    }
    userBId = userBRes.user.id;

    // 4. Authenticate client A
    userAClient = createClient<Database>(url, anonKey, {
      auth: { autoRefreshToken: false, persistSession: false }
    });
    const { error: signInAErr } = await userAClient.auth.signInWithPassword({
      email: userAEmail,
      password: testPassword
    });
    if (signInAErr) throw new Error(`User A signIn failed: ${signInAErr.message}`);

    // 5. Authenticate client B
    userBClient = createClient<Database>(url, anonKey, {
      auth: { autoRefreshToken: false, persistSession: false }
    });
    const { error: signInBErr } = await userBClient.auth.signInWithPassword({
      email: userBEmail,
      password: testPassword
    });
    if (signInBErr) throw new Error(`User B signIn failed: ${signInBErr.message}`);
  });

  afterAll(async () => {
    if (!adminClient) return;

    // Clean up created destinations
    if (createdDestinationIds.length > 0) {
      await adminClient.from("destinations").delete().in("id", createdDestinationIds);
    }

    // Delete test users (cascades to profiles and owned trip spaces)
    if (userAId) {
      await adminClient.auth.admin.deleteUser(userAId);
    }
    if (userBId) {
      await adminClient.auth.admin.deleteUser(userBId);
    }
  });

  it("ensures live test prerequisites are active against real Supabase project", () => {
    expect(isConfigured).toBe(true);
    expect(userAId).toBeDefined();
    expect(userBId).toBeDefined();
  });

  it("Test 1: User Isolation - User A cannot mutate or delete User B's profile", async () => {
    // User A sets own profile
    const { error: upsertAErr } = await userAClient
      .from("profiles")
      .upsert({ user_id: userAId, display_name: "Traveler A Real", locale: "en" });
    expect(upsertAErr).toBeNull();

    // User B sets own profile
    const { error: upsertBErr } = await userBClient
      .from("profiles")
      .upsert({ user_id: userBId, display_name: "Traveler B Real", locale: "ml" });
    expect(upsertBErr).toBeNull();

    // User A attempts to overwrite User B's profile
    await userAClient
      .from("profiles")
      .update({ display_name: "Hacked by User A" })
      .eq("user_id", userBId);

    // Either RLS throws an error or updates 0 rows
    const { data: bProfile } = await adminClient
      .from("profiles")
      .select("display_name")
      .eq("user_id", userBId)
      .single();

    expect(bProfile?.display_name).toBe("Traveler B Real");
  });

  it("Test 2: Private Trip Space Isolation - User B cannot read or alter User A's private trip", async () => {
    const tripSlug = `test-trip-a-${Date.now()}`;

    // User A creates a private trip space
    const { data: tripA, error: createTripErr } = await userAClient
      .from("trip_spaces")
      .insert({
        title: "User A Private Munnar Getaway",
        slug: tripSlug,
        owner_id: userAId
      })
      .select("id, title, slug, owner_id")
      .single();

    expect(createTripErr).toBeNull();
    expect(tripA).toBeDefined();

    // User B attempts to read User A's private trip space
    const { data: userBView } = await userBClient
      .from("trip_spaces")
      .select("*")
      .eq("id", tripA!.id);

    // RLS policy trips_member_read must hide the trip entirely from non-member User B
    expect(userBView?.length ?? 0).toBe(0);

    // User B attempts to delete User A's private trip space
    await userBClient.from("trip_spaces").delete().eq("id", tripA!.id);

    // Verify trip still exists via admin
    const { data: verifyTrip } = await adminClient
      .from("trip_spaces")
      .select("id")
      .eq("id", tripA!.id)
      .single();

    expect(verifyTrip?.id).toBe(tripA!.id);
  });

  it("Test 3: Public Read Boundary - Anonymous client reads published destinations only", async () => {
    // Anonymous reads published catalogue
    const { data: published, error: pubErr } = await anonClient
      .from("destinations")
      .select("id, slug, status")
      .eq("status", "published");

    expect(pubErr).toBeNull();
    expect(published).toBeDefined();
    expect(published!.length).toBeGreaterThanOrEqual(7);

    // Admin creates an unpublished/draft destination
    const draftSlug = `draft-destination-${Date.now()}`;
    const { data: draftDest, error: draftCreateErr } = await adminClient
      .from("destinations")
      .insert({
        name: "Secret Unreleased Destination",
        slug: draftSlug,
        district: "Idukki",
        status: "draft"
      })
      .select("id")
      .single();

    expect(draftCreateErr).toBeNull();
    createdDestinationIds.push(draftDest!.id);

    // Anon attempts to read draft destination
    const { data: anonDraftView } = await anonClient
      .from("destinations")
      .select("*")
      .eq("slug", draftSlug);

    expect(anonDraftView?.length ?? 0).toBe(0);

    // Authenticated regular user (User A) also cannot read draft destination
    const { data: userADraftView } = await userAClient
      .from("destinations")
      .select("*")
      .eq("slug", draftSlug);

    expect(userADraftView?.length ?? 0).toBe(0);
  });

  it("Test 4: Privilege Non-Escalation - Regular user cannot self-assign admin roles", async () => {
    // User A attempts to insert an admin role for themselves into user_roles
    const { error: insertRoleErr } = await userAClient
      .from("user_roles")
      .insert({
        user_id: userAId,
        role: "admin"
      });

    // Insertion must fail under RLS
    expect(insertRoleErr).not.toBeNull();

    // Verify User A has no admin role
    const { data: roles } = await adminClient
      .from("user_roles")
      .select("role")
      .eq("user_id", userAId);

    const isAdmin = roles?.some((r) => r.role === "admin" || r.role === "super_admin");
    expect(isAdmin).toBe(false);
  });

  it("Test 5: Place Media & Reviews Audit", async () => {
    // Anon can read place_media
    const { data: media, error: mediaErr } = await anonClient
      .from("place_media")
      .select("id");

    expect(mediaErr).toBeNull();
    expect(Array.isArray(media)).toBe(true);

    // User A cannot insert into place_media directly without admin
    const { error: insertMediaErr } = await userAClient
      .from("place_media")
      .insert({
        place_id: "00000000-0000-0000-0000-000000000000",
        storage_path: "malicious/exploit.jpg"
      });

    expect(insertMediaErr).not.toBeNull();

    // Audit Reviews table: verify it is not present in migrations 0001-0006
    const { error: reviewsCheckErr } = await adminClient
      .from("reviews" as unknown as "destinations")
      .select("id")
      .limit(1);

    // "relation public.reviews does not exist" or table missing from schema cache -> Confirmed pending for Slice C13
    expect(reviewsCheckErr).not.toBeNull();
    expect(
      reviewsCheckErr?.message?.toLowerCase().includes("does not exist") ||
      reviewsCheckErr?.message?.toLowerCase().includes("schema cache") ||
      reviewsCheckErr?.message?.toLowerCase().includes("reviews") ||
      reviewsCheckErr?.code === "42P01" ||
      reviewsCheckErr?.code === "PGRST205"
    ).toBe(true);
  });
});
