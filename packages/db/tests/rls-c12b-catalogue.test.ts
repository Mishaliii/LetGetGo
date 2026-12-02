import fs from "fs";
import path from "path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../src/types/database";

function loadSupabaseEnv() {
  const possiblePaths = [
    path.resolve(process.cwd(), ".env.local"),
    path.resolve(process.cwd(), "../../.env.local"),
    path.resolve(process.cwd(), "../../apps/admin/.env.local"),
    path.resolve(__dirname, "../../../.env.local"),
    path.resolve(__dirname, "../../../apps/admin/.env.local")
  ];

  const env: Record<string, string> = { ...(process.env as Record<string, string>) };

  for (const envPath of possiblePaths) {
    if (fs.existsSync(envPath)) {
      const content = fs.readFileSync(envPath, "utf8");
      for (const line of content.split("\n")) {
        const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
        if (match && match[1]) {
          let val = match[2] || "";
          if (
            (val.startsWith('"') && val.endsWith('"')) ||
            (val.startsWith("'") && val.endsWith("'"))
          ) {
            val = val.slice(1, -1);
          }
          env[match[1]] = val.trim();
        }
      }
      break;
    }
  }

  return {
    url: env["NEXT_PUBLIC_SUPABASE_URL"] || "",
    anonKey:
      env["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"] || env["NEXT_PUBLIC_SUPABASE_ANON_KEY"] || "",
    serviceRoleKey: env["SUPABASE_SERVICE_ROLE_KEY"] || ""
  };
}

describe("Live Supabase C12b Catalogue, Storage, Review Moderation & Audit RLS", () => {
  const { url, anonKey, serviceRoleKey } = loadSupabaseEnv();
  const isConfigured = Boolean(
    url &&
      !url.includes("placeholder") &&
      anonKey &&
      !anonKey.includes("placeholder") &&
      serviceRoleKey &&
      !serviceRoleKey.includes("placeholder")
  );

  let serviceClient: SupabaseClient<Database>;
  let anonClient: SupabaseClient<Database>;
  let adminClient: SupabaseClient<Database>;
  let editorClient: SupabaseClient<Database>;
  let normalAClient: SupabaseClient<Database>;
  let normalBClient: SupabaseClient<Database>;

  let adminId = "";
  let editorId = "";
  let normalAId = "";
  let normalBId = "";

  const stamp = Date.now();
  const password = "C12bRlsTest_123!Secure";
  const createdDestIds: string[] = [];
  const createdPlaceIds: string[] = [];
  const createdMediaIds: string[] = [];
  const createdReviewIds: string[] = [];
  const createdPendingPaths: string[] = [];

  async function createSignedInUser(
    prefix: string,
    role: Database["public"]["Tables"]["user_roles"]["Row"]["role"]
  ) {
    const email = `test-${prefix}-${stamp}@letgetgo-rls.local`;
    const { data: userRes, error: createErr } = await serviceClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true
    });
    if (createErr || !userRes.user) {
      throw new Error(`Failed to create ${prefix}: ${createErr?.message}`);
    }
    const userId = userRes.user.id;

    const { error: roleErr } = await serviceClient.from("user_roles").upsert({ user_id: userId, role });
    if (roleErr) {
      throw new Error(`Failed to assign role ${role}: ${roleErr.message}`);
    }

    const client = createClient<Database>(url, anonKey, {
      auth: { autoRefreshToken: false, persistSession: false }
    });
    const { error: signInErr } = await client.auth.signInWithPassword({ email, password });
    if (signInErr) {
      throw new Error(`Failed to sign in ${prefix}: ${signInErr.message}`);
    }

    return { userId, client };
  }

  beforeAll(async () => {
    if (!isConfigured) {
      console.warn("[RLS C12b] Supabase credentials missing; skipping live suite.");
      return;
    }

    serviceClient = createClient<Database>(url, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false }
    });
    anonClient = createClient<Database>(url, anonKey, {
      auth: { autoRefreshToken: false, persistSession: false }
    });

    const a = await createSignedInUser("c12b-admin", "admin");
    adminId = a.userId;
    adminClient = a.client;

    const e = await createSignedInUser("c12b-editor", "editor");
    editorId = e.userId;
    editorClient = e.client;

    const na = await createSignedInUser("c12b-usera", "customer");
    normalAId = na.userId;
    normalAClient = na.client;

    const nb = await createSignedInUser("c12b-userb", "customer");
    normalBId = nb.userId;
    normalBClient = nb.client;
  }, 30000);

  afterAll(async () => {
    if (!isConfigured || !serviceClient) return;

    for (const id of createdReviewIds) {
      await serviceClient.from("reviews").delete().eq("id", id);
    }
    for (const id of createdMediaIds) {
      await serviceClient.from("place_media").delete().eq("id", id);
    }
    for (const id of createdPlaceIds) {
      await serviceClient.from("places").delete().eq("id", id);
    }
    for (const id of createdDestIds) {
      await serviceClient.from("destinations").delete().eq("id", id);
    }
    if (createdPendingPaths.length > 0) {
      await serviceClient.storage.from("place-media-pending").remove(createdPendingPaths);
      await serviceClient.storage.from("place-media").remove(createdPendingPaths);
    }

    const userIds = [adminId, editorId, normalAId, normalBId].filter(Boolean);
    if (userIds.length > 0) {
      await serviceClient.from("admin_audit_logs").delete().in("actor_user_id", userIds);
    }
    for (const uid of userIds) {
      await serviceClient.auth.admin.deleteUser(uid);
    }
  }, 30000);

  it("enforces editor content writes, blocks editor deletes & user_roles reads, and keeps drafts hidden", async () => {
    if (!isConfigured) return;

    // 1. Editor creates a draft destination
    const destSlug = `rls-dest-${stamp}`;
    const { data: createdDest, error: destCreateErr } = await editorClient
      .from("destinations")
      .insert({
        name: "RLS Test Cove",
        slug: destSlug,
        name_ml: "കോവ്",
        district: "Alappuzha",
        description: "Quiet backwater jetty for RLS verification.",
        description_ml: "പരീക്ഷണ വിവരണം",
        lat: 9.4981,
        lng: 76.3388,
        status: "draft"
      })
      .select("id, status")
      .single();

    expect(destCreateErr).toBeNull();
    expect(createdDest?.id).toBeTruthy();
    createdDestIds.push(createdDest!.id);

    // Normal user cannot see draft destination
    const { data: hiddenDest } = await normalAClient
      .from("destinations")
      .select("id")
      .eq("id", createdDest!.id);
    expect(hiddenDest).toEqual([]);

    // Editor cannot read user_roles
    const { data: editorRoleRead } = await editorClient.from("user_roles").select("user_id, role");
    expect(editorRoleRead ?? []).toEqual([]);

    // Editor cannot delete the destination
    const { data: editorDeletedDest } = await editorClient
      .from("destinations")
      .delete()
      .eq("id", createdDest!.id)
      .select("id");
    expect(editorDeletedDest ?? []).toEqual([]);

    // DB check: opening_hours without opening_hours_verified_at is rejected
    const { error: badHoursErr } = await editorClient.from("places").insert({
      destination_id: createdDest!.id,
      slug: `bad-hours-${stamp}`,
      name: "Unverified Hours Cafe",
      category: "Food Spot",
      place_type: "food_spot",
      lat: 9.5,
      lng: 76.34,
      opening_hours: "09:00 - 21:00",
      opening_hours_verified_at: null,
      status: "published"
    });
    expect(badHoursErr).toBeTruthy();

    // Editor creates a published place (with valid verified opening hours date)
    const { data: createdPlace, error: placeErr } = await editorClient
      .from("places")
      .insert({
        destination_id: createdDest!.id,
        slug: `rls-place-${stamp}`,
        name: "Backwater Spoon",
        category: "Food Spot",
        place_type: "food_spot",
        lat: 9.5,
        lng: 76.34,
        cuisine: "Kerala seafood",
        price_band: "INR 300 - 600",
        opening_hours: "11:00 - 22:00",
        opening_hours_verified: true,
        opening_hours_verified_at: "2026-12-01",
        status: "published"
      })
      .select("id")
      .single();

    expect(placeErr).toBeNull();
    expect(createdPlace?.id).toBeTruthy();
    createdPlaceIds.push(createdPlace!.id);

    // Editor logs content action in admin_audit_logs
    const { error: auditErr } = await editorClient.from("admin_audit_logs").insert({
      actor_user_id: editorId,
      action: "place_created",
      entity_type: "place",
      entity_id: createdPlace!.id,
      details: { source: "rls-test" }
    });
    expect(auditErr).toBeNull();

    // Editor publishes destination -> now visible to normal user
    const { error: pubErr } = await editorClient
      .from("destinations")
      .update({ status: "published" })
      .eq("id", createdDest!.id);
    expect(pubErr).toBeNull();

    const { data: visibleDest } = await normalAClient
      .from("destinations")
      .select("id, name")
      .eq("id", createdDest!.id)
      .single();
    expect(visibleDest?.name).toBe("RLS Test Cove");
  });

  it("keeps pending user photos & storage objects private until moderated and blocks staff edits to review text", async () => {
    if (!isConfigured) return;

    expect(createdDestIds.length).toBeGreaterThan(0);
    expect(createdPlaceIds.length).toBeGreaterThan(0);
    const destId = createdDestIds[0]!;
    const placeId = createdPlaceIds[0]!;

    // 1. Normal user uploads object into place-media-pending/<ownUserId>/...
    const pendingPath = `${normalAId}/dest-${destId}-rls-photo-${stamp}.png`;
    createdPendingPaths.push(pendingPath);
    const tinyPng = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
      "base64"
    );

    const { error: storageUpErr } = await normalAClient.storage
      .from("place-media-pending")
      .upload(pendingPath, tinyPng, { contentType: "image/png" });
    expect(storageUpErr).toBeNull();

    // Another normal user CANNOT download from place-media-pending
    const { data: otherDl } = await normalBClient.storage
      .from("place-media-pending")
      .download(pendingPath);
    expect(otherDl).toBeNull();

    // Anonymous client CANNOT download from place-media-pending
    const { data: anonDl } = await anonClient.storage
      .from("place-media-pending")
      .download(pendingPath);
    expect(anonDl).toBeNull();

    // Normal user CANNOT insert place_media already marked 'published'
    const { error: spoofPublishErr } = await normalAClient.from("place_media").insert({
      destination_id: destId,
      storage_path: pendingPath,
      alt_text: "Spoofed public photo",
      is_editorial: false,
      rights_confirmed: true,
      is_own_photo: true,
      exif_stripped: true,
      uploader_id: normalAId,
      status: "published"
    });
    expect(spoofPublishErr).toBeTruthy();

    // Normal user inserts a pending place_media row
    const { data: pendingMedia, error: mediaErr } = await normalAClient
      .from("place_media")
      .insert({
        destination_id: destId,
        storage_path: pendingPath,
        alt_text: "Pending jetty photo",
        is_editorial: false,
        rights_confirmed: true,
        is_own_photo: true,
        exif_stripped: true,
        uploader_id: normalAId,
        status: "pending"
      })
      .select("id, status")
      .single();
    expect(mediaErr).toBeNull();
    expect(pendingMedia?.status).toBe("pending");
    createdMediaIds.push(pendingMedia!.id);

    // Other normal user and anon cannot select that pending place_media row
    const { data: otherReadMedia } = await normalBClient
      .from("place_media")
      .select("id")
      .eq("id", pendingMedia!.id);
    expect(otherReadMedia ?? []).toEqual([]);

    const { data: anonReadMedia } = await anonClient
      .from("place_media")
      .select("id")
      .eq("id", pendingMedia!.id);
    expect(anonReadMedia ?? []).toEqual([]);

    // 2. Normal user submits a review (pending by default)
    const { data: reviewRow, error: revErr } = await normalAClient
      .from("reviews")
      .insert({
        place_id: placeId,
        user_id: normalAId,
        rating: 4,
        title: "Authentic appam",
        body: "Clean dining area and clear menu prices.",
        visited_on: "2026-11-28"
      })
      .select("id, status, body")
      .single();
    expect(revErr).toBeNull();
    expect(reviewRow?.status).toBe("pending");
    createdReviewIds.push(reviewRow!.id);

    // Other user cannot see unmoderated review
    const { data: hiddenReview } = await normalBClient
      .from("reviews")
      .select("id")
      .eq("id", reviewRow!.id);
    expect(hiddenReview ?? []).toEqual([]);

    // Editor CANNOT modify the author's rating, title, or body (enforced by trigger)
    const { error: tamperErr } = await editorClient
      .from("reviews")
      .update({ body: "Tampered by editor", rating: 1 })
      .eq("id", reviewRow!.id);
    expect(tamperErr).toBeTruthy();

    // Editor CAN reject with reason without modifying body/rating
    const { error: rejectErr } = await editorClient
      .from("reviews")
      .update({
        status: "rejected",
        moderated_by: editorId,
        moderated_at: new Date().toISOString(),
        rejection_reason: "Duplicate submission in test."
      })
      .eq("id", reviewRow!.id);
    expect(rejectErr).toBeNull();

    // Editor CANNOT delete reviews or media
    const { data: editorDelRev } = await editorClient
      .from("reviews")
      .delete()
      .eq("id", reviewRow!.id)
      .select("id");
    expect(editorDelRev ?? []).toEqual([]);

    const { data: editorDelMedia } = await editorClient
      .from("place_media")
      .delete()
      .eq("id", pendingMedia!.id)
      .select("id");
    expect(editorDelMedia ?? []).toEqual([]);

    // Admin CAN permanently delete test rows
    const { error: adminDelRevErr } = await adminClient
      .from("reviews")
      .delete()
      .eq("id", reviewRow!.id);
    expect(adminDelRevErr).toBeNull();

    const { error: adminDelMediaErr } = await adminClient
      .from("place_media")
      .delete()
      .eq("id", pendingMedia!.id);
    expect(adminDelMediaErr).toBeNull();
  });
});
