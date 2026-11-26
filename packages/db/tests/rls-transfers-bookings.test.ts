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

describe("Slice C6: Transfers, Unified Bookings & Verified Review Linkage Live RLS", () => {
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

  let userAId: string;
  let userBId: string;
  const userAEmail = `test-c6-usera-${Date.now()}@letgetgo-live-test.local`;
  const userBEmail = `test-c6-userb-${Date.now()}@letgetgo-live-test.local`;
  const testPassword = "TestPassword_123!Secure";

  let testRouteId: string;
  let testVehicleTypeId: string;
  let testPlaceId: string;
  let testDestinationId: string;
  let bookingAId: string;
  let bookingIncompleteId: string;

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

    // Setup Test Destination
    const { data: dest } = await adminClient
      .from("destinations")
      .insert({
        slug: `c6-dest-${Date.now()}`,
        name: "Test C6 Destination",
        district: "Ernakulam",
        status: "published"
      })
      .select()
      .single();
    testDestinationId = dest!.id;

    // Setup Test Place
    const { data: pl } = await adminClient
      .from("places")
      .insert({
        destination_id: testDestinationId,
        slug: `c6-place-${Date.now()}`,
        name: "Test C6 Place",
        category: "Attraction",
        lat: 9.9312,
        lng: 76.2673,
        status: "published"
      })
      .select()
      .single();
    testPlaceId = pl!.id;

    // Setup Test Vehicle Type (upsert baseline seed if absent)
    await adminClient
      .from("transfer_vehicle_types")
      .upsert([
        {
          id: "11111111-1111-4111-8111-111111111111",
          code: "sedan",
          name: "Sedan (Dzire / Etios)",
          description: "Comfortable air-conditioned sedan suitable for small groups.",
          passenger_capacity: 3,
          luggage_capacity: 3,
          sort_order: 1
        },
        {
          id: "22222222-2222-4222-8222-222222222222",
          code: "innova",
          name: "Innova Crysta",
          description: "Spacious multi-utility vehicle with dedicated rear luggage bay.",
          passenger_capacity: 6,
          luggage_capacity: 5,
          sort_order: 2
        },
        {
          id: "33333333-3333-4333-8333-333333333333",
          code: "tempo",
          name: "Tempo Traveller",
          description: "Executive minibus for extended family and collaborative group journeys.",
          passenger_capacity: 12,
          luggage_capacity: 12,
          sort_order: 3
        }
      ], { onConflict: "code" });

    const { data: veh } = await adminClient
      .from("transfer_vehicle_types")
      .select("id")
      .eq("code", "sedan")
      .single();
    testVehicleTypeId = veh!.id;

    // Setup Test Route
    const { data: rt } = await adminClient
      .from("transfer_routes")
      .insert({
        slug: `c6-route-${Date.now()}`,
        origin_name: "Cochin Airport (COK)",
        destination_name: "Fort Kochi",
        origin_lat: 10.1518,
        origin_lng: 76.3930,
        dest_lat: 9.9656,
        dest_lng: 76.2421,
        distance_km: 42.5,
        typical_duration_minutes: 75,
        status: "published",
        published: true
      })
      .select()
      .single();
    testRouteId = rt!.id;
  });

  afterAll(async () => {
    if (!isConfigured) return;

    // Clean up created entities
    if (bookingAId) await adminClient.from("bookings").delete().eq("id", bookingAId);
    if (bookingIncompleteId) await adminClient.from("bookings").delete().eq("id", bookingIncompleteId);
    if (testPlaceId) await adminClient.from("places").delete().eq("id", testPlaceId);
    if (testRouteId) await adminClient.from("transfer_routes").delete().eq("id", testRouteId);
    if (testDestinationId) await adminClient.from("destinations").delete().eq("id", testDestinationId);

    // Clean up test users
    if (userAId) await adminClient.auth.admin.deleteUser(userAId);
    if (userBId) await adminClient.auth.admin.deleteUser(userBId);
  });

  it("Test 1: Public/Anon cannot read or insert bookings", async () => {
    if (!isConfigured) return;

    // Anon select is denied at grant/table permission level
    const { data: _anonRead, error: anonReadErr } = await anonClient
      .from("bookings")
      .select("*");
    expect(anonReadErr).not.toBeNull();
    expect(anonReadErr?.code).toBe("42501");

    // Anon insert must fail
    const { error: anonInsertErr } = await anonClient
      .from("bookings")
      .insert({
        booking_reference: `LGG-ANON-${Date.now()}`,
        customer_id: userAId,
        route_id: testRouteId,
        vehicle_type_id: testVehicleTypeId,
        pickup_datetime_utc: new Date(Date.now() + 86400000).toISOString(),
        pickup_address: "Terminal 3, Cochin Airport",
        dropoff_address: "Fort Kochi Heritage Hotel",
        total_amount_paise: 240000,
        status: "requested"
      });
    expect(anonInsertErr).not.toBeNull();
  });

  it("Test 2: User A can create and view own transfer booking", async () => {
    if (!isConfigured) return;

    const { data: booking, error: insertErr } = await userAClient
      .from("bookings")
      .insert({
        customer_id: userAId,
        route_id: testRouteId,
        vehicle_type_id: testVehicleTypeId,
        pickup_datetime_utc: new Date(Date.now() + 86400000).toISOString(),
        pickup_address: "Terminal 3, COK Airport",
        dropoff_address: "Beach Road, Fort Kochi",
        customer_name: "Test Customer A",
        customer_email: userAEmail,
        customer_phone: "+919876543210",
        total_amount_paise: 240000,
        status: "requested"
      })
      .select()
      .single();

    expect(insertErr).toBeNull();
    expect(booking).toBeDefined();
    expect(booking?.customer_id).toBe(userAId);
    expect(booking?.booking_reference).toMatch(/^LGG-/);
    bookingAId = booking!.id;

    // User A can read own booking
    const { data: myBookings, error: readErr } = await userAClient
      .from("bookings")
      .select("*")
      .eq("id", bookingAId);
    expect(readErr).toBeNull();
    expect(myBookings?.length).toBe(1);
    expect(myBookings![0]?.id).toBe(bookingAId);
  });

  it("Test 3: User B cannot view or alter User A's booking (Customer Isolation)", async () => {
    if (!isConfigured) return;

    // User B select cannot see User A's booking
    const { data: bRead, error: bReadErr } = await userBClient
      .from("bookings")
      .select("*")
      .eq("id", bookingAId);
    expect(bReadErr).toBeNull();
    expect(bRead?.length).toBe(0);

    // User B cannot update User A's booking
    const { data: bUpdate, error: _bUpdateErr } = await userBClient
      .from("bookings")
      .update({ notes: "Malicious update by User B" })
      .eq("id", bookingAId)
      .select();
    expect(bUpdate?.length || 0).toBe(0);
  });

  it("Test 4: Review with author's completed booking automatically gets verified_visit = true", async () => {
    if (!isConfigured) return;

    // Transition User A's booking along valid state machine:
    // requested -> confirmed -> driver_assigned -> in_progress -> completed
    await adminClient.from("bookings").update({ status: "confirmed" }).eq("id", bookingAId);
    await adminClient.from("bookings").update({ status: "driver_assigned" }).eq("id", bookingAId);
    await adminClient.from("bookings").update({ status: "in_progress" }).eq("id", bookingAId);
    const { error: markErr } = await adminClient
      .from("bookings")
      .update({ status: "completed" })
      .eq("id", bookingAId);
    expect(markErr).toBeNull();

    // User A submits review referencing bookingAId
    const todayStr = new Date().toISOString().slice(0, 10);
    const { data: rev, error: revErr } = await userAClient
      .from("reviews")
      .insert({
        place_id: testPlaceId!,
        user_id: userAId,
        booking_id: bookingAId,
        rating: 5,
        title: "Verified Journey and Scenic Experience",
        body: "A wonderful airport transfer followed by an authentic heritage walk in Kochi. Highly recommended!",
        visited_on: todayStr
      })
      .select()
      .single();

    expect(revErr).toBeNull();
    expect(rev).toBeDefined();
    // Rule 4a / Slice C6: verified_visit is automatically true when linked to completed booking
    expect(rev?.verified_visit).toBe(true);
    expect(rev?.booking_id).toBe(bookingAId);

    // Clean up review
    await adminClient.from("reviews").delete().eq("id", rev!.id);
  });

  it("Test 5: Review linked to incomplete booking gets verified_visit = false", async () => {
    if (!isConfigured) return;

    // Create an incomplete booking (status: requested)
    const { data: incompleteBooking, error: incErr } = await userAClient
      .from("bookings")
      .insert({
        customer_id: userAId,
        route_id: testRouteId,
        vehicle_type_id: testVehicleTypeId,
        pickup_datetime_utc: new Date(Date.now() + 172800000).toISOString(),
        pickup_address: "Terminal 3, COK Airport",
        dropoff_address: "Beach Road, Fort Kochi",
        customer_name: "Test Customer A",
        customer_email: userAEmail,
        customer_phone: "+919876543210",
        total_amount_paise: 240000,
        status: "requested"
      })
      .select()
      .single();

    expect(incErr).toBeNull();
    bookingIncompleteId = incompleteBooking!.id;

    // User A submits review linking to incomplete booking
    const todayStr = new Date().toISOString().slice(0, 10);
    const { data: rev, error: revErr } = await userAClient
      .from("reviews")
      .insert({
        place_id: testPlaceId!,
        user_id: userAId,
        booking_id: bookingIncompleteId,
        rating: 4,
        title: "Early Review",
        body: "Preview observations before transfer was officially concluded. Good advance planning.",
        visited_on: todayStr
      })
      .select()
      .single();

    expect(revErr).toBeNull();
    // Incomplete booking must NOT gain verified_visit
    expect(rev?.verified_visit).toBe(false);

    // Clean up review
    await adminClient.from("reviews").delete().eq("id", rev!.id);
  });

  it("Test 6: Review attempting to link another user's booking is rejected", async () => {
    if (!isConfigured) return;

    // User B attempts to submit review linking to User A's completed booking
    const todayStr = new Date().toISOString().slice(0, 10);
    const { error: spoofErr } = await userBClient
      .from("reviews")
      .insert({
        place_id: testPlaceId!,
        user_id: userBId,
        booking_id: bookingAId, // User A's booking!
        rating: 5,
        title: "Spoofed Booking Review",
        body: "Attempting to claim verified visit using another customer's booking identification.",
        visited_on: todayStr
      });

    // Must be rejected by database trigger
    expect(spoofErr).not.toBeNull();
    expect(spoofErr?.message).toContain("booking does not belong to user");
  });
});
