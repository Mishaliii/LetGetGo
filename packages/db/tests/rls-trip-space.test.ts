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

describe("Slice C9: Shared Group Trip Space Live RLS Verification", () => {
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
  const userAEmail = `test-c9-usera-${Date.now()}@letgetgo-live-test.local`;
  const userBEmail = `test-c9-userb-${Date.now()}@letgetgo-live-test.local`;
  const testPassword = "TestPassword_123!Secure";

  let createdTripId: string | null = null;
  let createdBookingId: string | null = null;
  let testRouteId: string | null = null;
  let testVehicleTypeId: string | null = null;

  beforeAll(async () => {
    if (!isConfigured) return;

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
      user_metadata: { full_name: "Trip Space User A" }
    });
    if (errA || !uA.user) throw new Error(`Failed to create User A: ${errA?.message}`);
    userAId = uA.user.id;

    // Create User B
    const { data: uB, error: errB } = await adminClient.auth.admin.createUser({
      email: userBEmail,
      password: testPassword,
      email_confirm: true,
      user_metadata: { full_name: "Trip Space User B" }
    });
    if (errB || !uB.user) throw new Error(`Failed to create User B: ${errB?.message}`);
    userBId = uB.user.id;

    // Sign in User A client
    userAClient = createClient<Database>(url, anonKey, {
      auth: { autoRefreshToken: false, persistSession: false }
    });
    const { error: signInErrA } = await userAClient.auth.signInWithPassword({
      email: userAEmail,
      password: testPassword
    });
    if (signInErrA) throw new Error(`User A sign in failed: ${signInErrA.message}`);

    // Sign in User B client
    userBClient = createClient<Database>(url, anonKey, {
      auth: { autoRefreshToken: false, persistSession: false }
    });
    const { error: signInErrB } = await userBClient.auth.signInWithPassword({
      email: userBEmail,
      password: testPassword
    });
    if (signInErrB) throw new Error(`User B sign in failed: ${signInErrB.message}`);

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
        slug: `c9-route-${Date.now()}`,
        origin_name: "Cochin Airport (COK)",
        destination_name: "Munnar Tea Hills",
        origin_lat: 10.1518,
        origin_lng: 76.3930,
        dest_lat: 10.0889,
        dest_lng: 77.0595,
        distance_km: 125.0,
        typical_duration_minutes: 240,
        status: "published",
        published: true
      })
      .select()
      .single();
    testRouteId = rt!.id;

    // Create a sample booking owned by User A to test attachment
    const { data: bookingData, error: bErr } = await adminClient
      .from("bookings")
      .insert({
        customer_id: userAId,
        route_id: testRouteId,
        vehicle_type_id: testVehicleTypeId,
        booking_reference: `LGG-TEST-${Date.now().toString().slice(-6)}`,
        pickup_datetime_utc: new Date(Date.now() + 86400000).toISOString(),
        pickup_address: "Terminal 3, Cochin International Airport (COK)",
        dropoff_address: "Tea County, Munnar",
        customer_name: "Trip Space User A",
        customer_email: userAEmail,
        customer_phone: "+919400000000",
        status: "confirmed",
        total_amount_paise: 385000
      })
      .select("id")
      .single();

    if (bErr || !bookingData) throw new Error(`Failed to create test booking: ${bErr?.message}`);
    createdBookingId = bookingData.id;
  });

  afterAll(async () => {
    if (!isConfigured) return;

    if (createdTripId) {
      await adminClient.from("trip_spaces").delete().eq("id", createdTripId);
    }
    if (createdBookingId) {
      await adminClient.from("bookings").delete().eq("id", createdBookingId);
    }
    if (testRouteId) {
      await adminClient.from("transfer_routes").delete().eq("id", testRouteId);
    }
    if (userAId) {
      await adminClient.auth.admin.deleteUser(userAId);
    }
    if (userBId) {
      await adminClient.auth.admin.deleteUser(userBId);
    }
  });

  it("Test 1: Public/Anon cannot read or insert into private trip spaces", async () => {
    if (!isConfigured) return;

    const { data: anonRead } = await anonClient.from("trip_spaces").select("*");
    expect(anonRead || []).toHaveLength(0);

    const { error: anonInsertErr } = await anonClient
      .from("trip_spaces")
      .insert({
        slug: `anon-trip-${Date.now()}`,
        title: "Anon Illegal Trip",
        owner_id: "00000000-0000-0000-0000-000000000000"
      });
    expect(anonInsertErr).toBeTruthy();
  });

  it("Test 2: User A creates a trip space and automatically receives admin membership via trigger", async () => {
    if (!isConfigured) return;

    const tripSlug = `kerala-grand-tour-${Date.now()}`;
    const { data: tripData, error: tripErr } = await userAClient
      .from("trip_spaces")
      .insert({
        slug: tripSlug,
        title: "Kerala Grand Group Tour",
        description: "5 days across Kochi, Munnar, and Alappuzha backwaters",
        destination_corridor: "Central Kerala Corridor (Kochi - Munnar - Alappuzha)",
        duration_days: 5,
        group_size: 4,
        target_budget_inr: 45000,
        owner_id: userAId
      })
      .select("*")
      .single();

    expect(tripErr).toBeNull();
    expect(tripData).toBeTruthy();
    expect(tripData?.owner_id).toBe(userAId);
    createdTripId = tripData!.id;

    // Verify automatic admin membership trigger
    const { data: memberData, error: memberErr } = await userAClient
      .from("trip_members")
      .select("*")
      .eq("trip_id", createdTripId)
      .eq("user_id", userAId)
      .single();

    expect(memberErr).toBeNull();
    expect(memberData).toBeTruthy();
    expect(memberData?.role).toBe("owner");
  });

  it("Test 3: Customer Isolation - User B (non-member) cannot select, update, or delete User A's trip space", async () => {
    if (!isConfigured || !createdTripId) return;

    // User B cannot select
    const { data: userBRead } = await userBClient
      .from("trip_spaces")
      .select("*")
      .eq("id", createdTripId);
    expect(userBRead || []).toHaveLength(0);

    // User B cannot update
    await userBClient
      .from("trip_spaces")
      .update({ title: "Hacked by User B" })
      .eq("id", createdTripId);
    // Under RLS, update on zero matching rows returns 0 updated or RLS error
    const { data: verifyTitle } = await userAClient
      .from("trip_spaces")
      .select("title")
      .eq("id", createdTripId)
      .single();
    expect(verifyTitle?.title).toBe("Kerala Grand Group Tour");

    // User B cannot delete
    await userBClient
      .from("trip_spaces")
      .delete()
      .eq("id", createdTripId);
    const { data: verifyExist } = await userAClient
      .from("trip_spaces")
      .select("id")
      .eq("id", createdTripId)
      .single();
    expect(verifyExist?.id).toBe(createdTripId);
  });

  it("Test 4: Member Collaboration - When User B is added to trip_members, User B can view trip, create notes, and vote on polls", async () => {
    if (!isConfigured || !createdTripId) return;

    // Owner (User A) adds User B as editor member
    const { error: addMemberErr } = await userAClient
      .from("trip_members")
      .insert({
        trip_id: createdTripId,
        user_id: userBId,
        role: "editor"
      });
    expect(addMemberErr).toBeNull();

    // Now User B CAN read the trip space
    const { data: userBRead, error: readErr } = await userBClient
      .from("trip_spaces")
      .select("*")
      .eq("id", createdTripId)
      .single();
    expect(readErr).toBeNull();
    expect(userBRead?.id).toBe(createdTripId);

    // User B can create a collaborative trip note
    const { data: noteData, error: noteErr } = await userBClient
      .from("trip_notes")
      .insert({
        trip_id: createdTripId,
        author_id: userBId,
        title: "Packing Essentials",
        content: "Don't forget light cottons and mosquito repellent for backwaters."
      })
      .select("*")
      .single();
    expect(noteErr).toBeNull();
    expect(noteData?.title).toBe("Packing Essentials");

    // User A creates a poll
    const { data: pollData, error: pollErr } = await userAClient
      .from("trip_polls")
      .insert({
        trip_id: createdTripId,
        question: "Which houseboat experience do you prefer?",
        created_by: userAId
      })
      .select("*")
      .single();
    expect(pollErr).toBeNull();

    // Add options
    const { data: optData } = await userAClient
      .from("trip_poll_options")
      .insert([
        { poll_id: pollData!.id, label: "Day Canal Canoe Cruise" },
        { poll_id: pollData!.id, label: "Overnight Kettuvallam" }
      ])
      .select("*");
    expect(optData).toHaveLength(2);
    const firstOpt = optData?.[0];
    expect(firstOpt).toBeDefined();

    // User B votes on Option 1
    const { error: voteErr } = await userBClient
      .from("trip_poll_votes")
      .insert({
        poll_id: pollData!.id,
        option_id: firstOpt!.id,
        user_id: userBId
      });
    expect(voteErr).toBeNull();
  });

  it("Test 5: Privilege Boundaries - Member User B cannot delete User A's trip space; only Owner can delete", async () => {
    if (!isConfigured || !createdTripId) return;

    // User B attempts to delete trip space -> denied / fails
    await userBClient
      .from("trip_spaces")
      .delete()
      .eq("id", createdTripId);

    // Verify trip space still exists
    const { data: stillThere } = await userAClient
      .from("trip_spaces")
      .select("id")
      .eq("id", createdTripId)
      .single();
    expect(stillThere?.id).toBe(createdTripId);
  });

  it("Test 6: Member can attach booking to itinerary stop", async () => {
    if (!isConfigured || !createdTripId || !createdBookingId) return;

    // User A adds itinerary item linked to booking
    const { data: itemData, error: itemErr } = await userAClient
      .from("trip_itinerary_items")
      .insert({
        trip_id: createdTripId,
        day_number: 1,
        title: "Arrival Airport Transfer (COK to Munnar)",
        description: "Verified AC Sedan transfer via Ghat road",
        location_name: "Cochin International Airport",
        destination_slug: "munnar",
        activity_type: "transit",
        estimated_cost_inr: 3850,
        booking_id: createdBookingId
      })
      .select("*")
      .single();

    expect(itemErr).toBeNull();
    expect(itemData).toBeTruthy();
    expect(itemData?.booking_id).toBe(createdBookingId);
  });
});
