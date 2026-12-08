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
  let opsAdminClient: SupabaseClient<Database>;

  let userAId: string;
  let userBId: string;
  let opsAdminId: string;
  const userAEmail = `test-rls-usera-${Date.now()}@letgetgo-live-test.local`;
  const userBEmail = `test-rls-userb-${Date.now()}@letgetgo-live-test.local`;
  const opsAdminEmail = `test-rls-opsadmin-${Date.now()}@letgetgo-live-test.local`;
  const testPassword = "TestPassword_123!Secure";

  const createdDestinationIds: string[] = [];
  const createdTransferRouteIds: string[] = [];
  const createdVehicleTypeIds: string[] = [];
  const createdTransferPriceIds: string[] = [];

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

    // 6. Create and authenticate Ops Admin client
    const { data: opsRes, error: opsErr } = await adminClient.auth.admin.createUser({
      email: opsAdminEmail,
      password: testPassword,
      email_confirm: true
    });
    if (opsErr || !opsRes.user) {
      throw new Error(`Failed to create test Ops Admin: ${opsErr?.message}`);
    }
    opsAdminId = opsRes.user.id;

    // Assign ops_admin role in user_roles table
    const { error: assignRoleErr } = await adminClient.from("user_roles").insert({
      user_id: opsAdminId,
      role: "ops_admin"
    });
    if (assignRoleErr) throw new Error(`Failed to assign ops_admin role: ${assignRoleErr.message}`);

    opsAdminClient = createClient<Database>(url, anonKey, {
      auth: { autoRefreshToken: false, persistSession: false }
    });
    const { error: signInOpsErr } = await opsAdminClient.auth.signInWithPassword({
      email: opsAdminEmail,
      password: testPassword
    });
    if (signInOpsErr) throw new Error(`Ops Admin signIn failed: ${signInOpsErr.message}`);
  });

  afterAll(async () => {
    if (!adminClient) return;

    // Clean up created entities
    if (createdTransferPriceIds.length > 0) {
      await adminClient.from("transfer_prices").delete().in("id", createdTransferPriceIds);
    }
    if (createdVehicleTypeIds.length > 0) {
      await adminClient.from("transfer_vehicle_types").delete().in("id", createdVehicleTypeIds);
    }
    if (createdTransferRouteIds.length > 0) {
      await adminClient.from("transfer_routes").delete().in("id", createdTransferRouteIds);
    }
    if (createdDestinationIds.length > 0) {
      await adminClient.from("destinations").delete().in("id", createdDestinationIds);
    }

    // Safety sweep for any lingering test entities
    await adminClient.from("destinations").delete().like("slug", "ops-dest-%");
    await adminClient.from("transfer_routes").delete().like("slug", "ops-route-%");

    // Delete test users (cascades to profiles and owned trip spaces)
    if (userAId) {
      await adminClient.auth.admin.deleteUser(userAId);
    }
    if (userBId) {
      await adminClient.auth.admin.deleteUser(userBId);
    }
    if (opsAdminId) {
      await adminClient.auth.admin.deleteUser(opsAdminId);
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

    // Audit Reviews table: in C13 (0009_places_reviews.sql), reviews table is now present and active
    const { data: reviewsCheckData, error: reviewsCheckErr } = await adminClient
      .from("reviews")
      .select("id")
      .limit(1);

    expect(reviewsCheckErr).toBeNull();
    expect(Array.isArray(reviewsCheckData)).toBe(true);
  });

  it("Test 6: Crypto Privileges Boundary - Anonymous client cannot execute gen_random_bytes; authenticated client can create trips with invite code", async () => {
    // 1. Anonymous client attempts to call gen_random_bytes through the API/RPC
    const { error: anonRpcErr } = await (anonClient as unknown as {
      rpc: (fn: string, args?: Record<string, unknown>) => Promise<{ error: { code?: string; message?: string } | null }>
    }).rpc("gen_random_bytes", { count: 16 });
    expect(anonRpcErr).not.toBeNull();
    // Rejection code or permission denied message
    expect(
      anonRpcErr?.code === "42501" ||
      anonRpcErr?.code === "PGRST202" ||
      anonRpcErr?.message?.toLowerCase().includes("permission denied") ||
      anonRpcErr?.message?.toLowerCase().includes("not found")
    ).toBe(true);

    // 2. Authenticated regular user (User A) creates a trip space
    // The invite_code column default evaluates encode(gen_random_bytes(6), 'hex') under authenticated role
    const { data: trip, error: tripErr } = await userAClient
      .from("trip_spaces")
      .insert({
        slug: `crypto-test-trip-${Date.now()}`,
        title: "Crypto Test Trip Space",
        start_date: "2026-12-01",
        end_date: "2026-12-05",
        owner_id: userAId
      })
      .select("id, invite_code")
      .single();

    expect(tripErr).toBeNull();
    expect(trip).toBeDefined();
    expect(trip?.invite_code).toBeDefined();
    expect(typeof trip?.invite_code).toBe("string");
    expect(trip!.invite_code.length).toBeGreaterThanOrEqual(8);

    // Clean up created trip space
    if (trip?.id) {
      await adminClient.from("trip_spaces").delete().eq("id", trip.id);
    }
  });

  it("Test 7: Admin Write Boundary - Logged-in non-admin cannot mutate destinations, transfer_routes, or transfer_prices; ops/admin user can", async () => {
    // Part A: Non-admin User A is rejected on all write operations
    // 1. Destinations
    const { error: userAInsertDestErr } = await userAClient
      .from("destinations")
      .insert({
        name: "Unauthorized Destination",
        slug: `unauthorized-dest-${Date.now()}`,
        district: "Ernakulam"
      });
    expect(userAInsertDestErr).not.toBeNull();

    const { error: userAUpdateDestErr, data: userAUpdateDestData } = await userAClient
      .from("destinations")
      .update({ name: "Hacked Name" })
      .eq("slug", "munnar")
      .select();
    expect(userAUpdateDestErr !== null || (userAUpdateDestData?.length ?? 0) === 0).toBe(true);

    const { error: userADeleteDestErr, data: userADeleteDestData } = await userAClient
      .from("destinations")
      .delete()
      .eq("slug", "munnar")
      .select();
    expect(userADeleteDestErr !== null || (userADeleteDestData?.length ?? 0) === 0).toBe(true);

    // 2. Transfer Routes
    const { error: userAInsertRouteErr } = await userAClient
      .from("transfer_routes")
      .insert({
        slug: `unauthorized-route-${Date.now()}`,
        origin_name: "Rogue Origin",
        destination_name: "Rogue Dest",
        origin_lat: 10.0,
        origin_lng: 76.0,
        dest_lat: 10.5,
        dest_lng: 76.5,
        distance_km: 50,
        typical_duration_minutes: 60
      });
    expect(userAInsertRouteErr).not.toBeNull();

    const { error: userAUpdateRouteErr, data: userAUpdateRouteData } = await userAClient
      .from("transfer_routes")
      .update({ origin_name: "Hacked Route" })
      .eq("slug", "cochin-airport-to-munnar")
      .select();
    expect(userAUpdateRouteErr !== null || (userAUpdateRouteData?.length ?? 0) === 0).toBe(true);

    const { error: userADeleteRouteErr, data: userADeleteRouteData } = await userAClient
      .from("transfer_routes")
      .delete()
      .eq("slug", "cochin-airport-to-munnar")
      .select();
    expect(userADeleteRouteErr !== null || (userADeleteRouteData?.length ?? 0) === 0).toBe(true);

    // 3. Transfer Prices
    const { error: userAInsertPriceErr } = await userAClient
      .from("transfer_prices")
      .insert({
        route_id: "00000000-0000-0000-0000-000000000000",
        vehicle_type_id: "00000000-0000-0000-0000-000000000000",
        base_fare_paise: 100000
      });
    expect(userAInsertPriceErr).not.toBeNull();

    // Part B: Ops Admin user is permitted to insert, update and delete
    // 1. Destination mutations under ops_admin
    const opsDestSlug = `ops-dest-${Date.now()}`;
    const { data: opsDest, error: opsInsertDestErr } = await opsAdminClient
      .from("destinations")
      .insert({
        name: "Ops Admin Test Destination",
        slug: opsDestSlug,
        district: "Idukki",
        status: "published"
      })
      .select("id, slug, name")
      .single();

    expect(opsInsertDestErr).toBeNull();
    expect(opsDest?.id).toBeDefined();
    if (opsDest?.id) createdDestinationIds.push(opsDest.id);

    const { data: opsUpdatedDest, error: opsUpdateDestErr } = await opsAdminClient
      .from("destinations")
      .update({ name: "Ops Admin Test Destination Updated" })
      .eq("id", opsDest!.id)
      .select("name")
      .single();

    expect(opsUpdateDestErr).toBeNull();
    expect(opsUpdatedDest?.name).toBe("Ops Admin Test Destination Updated");

    // 2. Transfer Route mutations under ops_admin
    const opsRouteSlug = `ops-route-${Date.now()}`;
    const { data: opsRoute, error: opsInsertRouteErr } = await opsAdminClient
      .from("transfer_routes")
      .insert({
        slug: opsRouteSlug,
        origin_name: "Ops Test Origin",
        destination_name: "Ops Test Destination",
        origin_lat: 10.15,
        origin_lng: 76.40,
        dest_lat: 10.08,
        dest_lng: 77.06,
        distance_km: 85,
        typical_duration_minutes: 110,
        published: true
      })
      .select("id, slug")
      .single();

    expect(opsInsertRouteErr).toBeNull();
    expect(opsRoute?.id).toBeDefined();
    if (opsRoute?.id) createdTransferRouteIds.push(opsRoute.id);

    const { data: opsUpdatedRoute, error: opsUpdateRouteErr } = await opsAdminClient
      .from("transfer_routes")
      .update({ distance_km: 95 })
      .eq("id", opsRoute!.id)
      .select("distance_km")
      .single();

    expect(opsUpdateRouteErr).toBeNull();
    expect(opsUpdatedRoute?.distance_km).toBe(95);

    // 3. Transfer Vehicle Type and Price mutations under ops_admin
    const { data: vehicleType, error: insertVehErr } = await opsAdminClient
      .from("transfer_vehicle_types")
      .insert({
        code: `test-sedan-${Date.now()}`,
        name: "Test Standard AC Sedan",
        passenger_capacity: 4,
        luggage_capacity: 3,
        is_active: true
      })
      .select("id")
      .single();

    expect(insertVehErr).toBeNull();
    expect(vehicleType?.id).toBeDefined();
    if (vehicleType?.id) createdVehicleTypeIds.push(vehicleType.id);

    const { data: opsPrice, error: opsInsertPriceErr } = await opsAdminClient
      .from("transfer_prices")
      .insert({
        route_id: opsRoute!.id,
        vehicle_type_id: vehicleType!.id,
        base_fare_paise: 420000,
        is_active: true
      })
      .select("id, base_fare_paise")
      .single();

    expect(opsInsertPriceErr).toBeNull();
    expect(opsPrice?.id).toBeDefined();
    if (opsPrice?.id) createdTransferPriceIds.push(opsPrice.id);

    const { data: opsUpdatedPrice, error: opsUpdatePriceErr } = await opsAdminClient
      .from("transfer_prices")
      .update({ base_fare_paise: 450000 })
      .eq("id", opsPrice!.id)
      .select("base_fare_paise")
      .single();

    expect(opsUpdatePriceErr).toBeNull();
    expect(opsUpdatedPrice?.base_fare_paise).toBe(450000);

    // Clean up created entities under ops_admin
    const { error: delPriceErr } = await opsAdminClient
      .from("transfer_prices")
      .delete()
      .eq("id", opsPrice!.id);
    expect(delPriceErr).toBeNull();

    const { error: delVehErr } = await opsAdminClient
      .from("transfer_vehicle_types")
      .delete()
      .eq("id", vehicleType!.id);
    expect(delVehErr).toBeNull();

    const { error: delRouteErr } = await opsAdminClient
      .from("transfer_routes")
      .delete()
      .eq("id", opsRoute!.id);
    expect(delRouteErr).toBeNull();

    const { error: delDestErr } = await opsAdminClient
      .from("destinations")
      .delete()
      .eq("id", opsDest!.id);
    expect(delDestErr).toBeNull();
  }, 30000);

  it("Test 9: Verifies zero test rows with ops-dest- slug remain in destinations or public queries", async () => {
    if (!isConfigured) return;

    // Check destinations for any slug starting with ops-dest- via anon/public client
    const { data: testDests, error: destErr } = await anonClient
      .from("destinations")
      .select("id, slug, name, status")
      .like("slug", "ops-dest-%");

    expect(destErr).toBeNull();
    expect(testDests).toBeDefined();
    expect(testDests).toHaveLength(0);

    // Also check admin client
    const { data: allOpsDests, error: adminDestErr } = await adminClient
      .from("destinations")
      .select("id, slug")
      .like("slug", "ops-dest-%");

    expect(adminDestErr).toBeNull();
    expect(allOpsDests).toBeDefined();
    expect(allOpsDests).toHaveLength(0);

    // Check for the specific test route ops-route-1795589850692
    const { data: testRoutes, error: routeErr } = await adminClient
      .from("transfer_routes")
      .select("id, slug")
      .eq("slug", "ops-route-1795589850692");

    expect(routeErr).toBeNull();
    expect(testRoutes).toBeDefined();
    expect(testRoutes).toHaveLength(0);
  });

  it("Test 10: Destination detail columns (best_time_to_visit, how_to_reach_*) respect published vs draft RLS", async () => {
    if (!isConfigured) return;

    const draftSlug = `draft-d8-dest-${Date.now()}`;
    const pubSlug = `pub-d8-dest-${Date.now()}`;

    const { data: insertedRows, error: insertErr } = await adminClient
      .from("destinations")
      .insert([
        {
          slug: draftSlug,
          name: "D8 Draft Detail Test",
          district: "Idukki",
          best_time_to_visit: "Draft best season",
          how_to_reach_road: "Draft road route",
          how_to_reach_rail: "Draft rail station",
          how_to_reach_air: "Draft airport",
          status: "draft"
        },
        {
          slug: pubSlug,
          name: "D8 Published Detail Test",
          district: "Idukki",
          best_time_to_visit: "Published best season",
          how_to_reach_road: "NH 85 road access",
          how_to_reach_rail: "Aluva Railway Station",
          how_to_reach_air: "Cochin International Airport",
          status: "published"
        }
      ])
      .select("id, slug");

    expect(insertErr).toBeNull();
    expect(insertedRows).toHaveLength(2);
    for (const r of insertedRows || []) {
      createdDestinationIds.push(r.id);
    }

    const { data: anonDraft } = await anonClient
      .from("destinations")
      .select("id, best_time_to_visit, how_to_reach_road, how_to_reach_rail, how_to_reach_air")
      .eq("slug", draftSlug);
    expect(anonDraft?.length ?? 0).toBe(0);

    const { data: userADraft } = await userAClient
      .from("destinations")
      .select("id, best_time_to_visit, how_to_reach_road, how_to_reach_rail, how_to_reach_air")
      .eq("slug", draftSlug);
    expect(userADraft?.length ?? 0).toBe(0);

    const { data: anonPublished, error: pubErr } = await anonClient
      .from("destinations")
      .select("id, best_time_to_visit, how_to_reach_road, how_to_reach_rail, how_to_reach_air")
      .eq("slug", pubSlug)
      .single();

    expect(pubErr).toBeNull();
    expect(anonPublished?.best_time_to_visit).toBe("Published best season");
    expect(anonPublished?.how_to_reach_road).toBe("NH 85 road access");
    expect(anonPublished?.how_to_reach_rail).toBe("Aluva Railway Station");
    expect(anonPublished?.how_to_reach_air).toBe("Cochin International Airport");
  });

  it("Test 11: Seeded places without human admin audit entries have unverified source and opening_hours cleared and RLS blocks anon edits", async () => {
    if (!isConfigured) return;

    const { data: munnarPlaces, error: placesErr } = await anonClient
      .from("places")
      .select("slug, source_note, source_reference, opening_hours, opening_hours_verified, opening_hours_verified_at")
      .in("slug", ["eravikulam-national-park", "mattupetty-dam-lake", "saravana-bhavan-munnar"]);

    expect(placesErr).toBeNull();
    for (const p of munnarPlaces || []) {
      expect(p.source_note).toBeNull();
      expect(p.source_reference).toBeNull();
      expect(p.opening_hours).toBeNull();
      expect(p.opening_hours_verified).toBe(false);
      expect(p.opening_hours_verified_at).toBeNull();
    }

    // Confirm anon cannot mutate places metadata under RLS
    const { error: anonUpdateErr } = await anonClient
      .from("places")
      .update({ opening_hours_verified: true, source_note: "Tampered Source" })
      .eq("slug", "eravikulam-national-park");

    const { data: verifyAfterAnon } = await anonClient
      .from("places")
      .select("opening_hours_verified, source_note")
      .eq("slug", "eravikulam-national-park")
      .maybeSingle();

    if (verifyAfterAnon) {
      expect(verifyAfterAnon.opening_hours_verified).toBe(false);
      expect(verifyAfterAnon.source_note).toBeNull();
    } else if (anonUpdateErr) {
      expect(anonUpdateErr).toBeTruthy();
    }
  });
});
