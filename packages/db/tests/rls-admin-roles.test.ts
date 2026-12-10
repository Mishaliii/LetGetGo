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
  const anonKey =
    env["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"] || env["NEXT_PUBLIC_SUPABASE_ANON_KEY"] || "";
  const serviceRoleKey = env["SUPABASE_SERVICE_ROLE_KEY"] || "";

  return { url, anonKey, serviceRoleKey };
}

describe("Live Supabase Admin, Editor, Supplier & User Roles RLS", () => {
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
  let adminClient: SupabaseClient<Database>;
  let editorClient: SupabaseClient<Database>;
  let supplierAClient: SupabaseClient<Database>;
  let supplierBClient: SupabaseClient<Database>;
  let normalClient: SupabaseClient<Database>;

  let adminId = "";
  let editorId = "";
  let supplierAId = "";
  let supplierBId = "";
  let normalUserId = "";

  const stamp = Date.now();
  const password = "RlsRoleTest_123!Secure";
  const createdDestIds: string[] = [];
  const createdListingIds: string[] = [];

  async function createSignedInUser(prefix: string, role: Database["public"]["Tables"]["user_roles"]["Row"]["role"]) {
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
      throw new Error(`Failed to assign role ${role} to ${prefix}: ${roleErr.message}`);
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
      console.warn("[RLS Admin Roles] Supabase credentials missing; skipping live role RLS suite.");
      return;
    }

    serviceClient = createClient<Database>(url, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false }
    });

    const a = await createSignedInUser("c12a-admin", "admin");
    adminId = a.userId;
    adminClient = a.client;

    const e = await createSignedInUser("c12a-editor", "editor");
    editorId = e.userId;
    editorClient = e.client;

    const sa = await createSignedInUser("c12a-supa", "supplier");
    supplierAId = sa.userId;
    supplierAClient = sa.client;

    const sb = await createSignedInUser("c12a-supb", "supplier");
    supplierBId = sb.userId;
    supplierBClient = sb.client;

    const n = await createSignedInUser("c12a-user", "customer");
    normalUserId = n.userId;
    normalClient = n.client;
  }, 45000);

  afterAll(async () => {
    if (!isConfigured || !serviceClient) return;

    if (createdListingIds.length > 0) {
      await serviceClient.from("supplier_listings").delete().in("id", createdListingIds);
    }
    if (createdDestIds.length > 0) {
      await serviceClient.from("destinations").delete().in("id", createdDestIds);
    }
    const testUserIds = [adminId, editorId, supplierAId, supplierBId, normalUserId].filter(Boolean);
    if (testUserIds.length > 0) {
      await serviceClient.from("admin_audit_logs").delete().in("target_user_id", testUserIds);
      await serviceClient.from("admin_audit_logs").delete().in("actor_user_id", testUserIds);
      await serviceClient.from("user_roles").delete().in("user_id", testUserIds);
    }
    for (const uid of testUserIds) {
      await serviceClient.auth.admin.deleteUser(uid);
    }
  }, 30000);

  it("normal user cannot read or mutate user_roles, admin_audit_logs, or profiles.is_disabled", async () => {
    if (!isConfigured) return;

    const { data: myAdminRole } = await normalClient.rpc("get_my_admin_role");
    expect(myAdminRole).toBeNull();

    const { data: roleRows } = await normalClient.from("user_roles").select("user_id, role");
    expect(roleRows).toEqual([]);

    const { error: insertRoleErr } = await normalClient
      .from("user_roles")
      .insert({ user_id: normalUserId, role: "admin" });
    expect(insertRoleErr).not.toBeNull();

    const { data: escalatedRows } = await normalClient
      .from("user_roles")
      .update({ role: "admin" })
      .eq("user_id", normalUserId)
      .select("user_id");
    expect(escalatedRows ?? []).toEqual([]);

    const { data: verifiedRole } = await serviceClient
      .from("user_roles")
      .select("role")
      .eq("user_id", normalUserId)
      .single();
    expect(verifiedRole?.role).toBe("customer");

    const { data: auditRows } = await normalClient.from("admin_audit_logs").select("id");
    expect(auditRows).toEqual([]);

    const { error: insertDisabledErr } = await normalClient
      .from("profiles")
      .insert({ user_id: normalUserId, is_disabled: true });
    expect(insertDisabledErr).not.toBeNull();

    // Ensure profile exists with is_disabled = false, then confirm user cannot flip it to true
    await serviceClient.from("profiles").upsert({ user_id: normalUserId, is_disabled: false });
    const { error: disableSelfErr } = await normalClient
      .from("profiles")
      .update({ is_disabled: true })
      .eq("user_id", normalUserId);
    expect(disableSelfErr).not.toBeNull();
  });

  it("editor can manage destinations content, but cannot read/change user_roles, audit logs, or transfer routes", async () => {
    if (!isConfigured) return;

    const { data: roleRes, error: roleRpcErr } = await editorClient.rpc("get_my_admin_role");
    expect(roleRpcErr).toBeNull();
    expect(roleRes).toBe("editor");

    const draftSlug = `rls-editor-dest-${stamp}`;
    const { data: insertedDest, error: insertErr } = await editorClient
      .from("destinations")
      .insert({
        slug: draftSlug,
        name: "Editor Draft Spot",
        district: "Idukki",
        tagline: "Temp test destination",
        status: "draft"
      })
      .select("id, slug, status")
      .single();

    expect(insertErr).toBeNull();
    expect(insertedDest).toBeDefined();
    if (insertedDest) createdDestIds.push(insertedDest.id);

    const { data: readDraft } = await editorClient
      .from("destinations")
      .select("id")
      .eq("id", insertedDest!.id);
    expect(readDraft).toHaveLength(1);

    const { data: roleRows } = await editorClient.from("user_roles").select("user_id, role");
    expect(roleRows).toEqual([]);

    const { error: roleMutErr } = await editorClient
      .from("user_roles")
      .upsert({ user_id: editorId, role: "admin" });
    expect(roleMutErr).not.toBeNull();

    const { data: auditRows } = await editorClient.from("admin_audit_logs").select("id");
    expect(auditRows).toEqual([]);

    const { error: routeErr } = await editorClient.from("transfer_routes").insert({
      slug: `rls-editor-route-${stamp}`,
      origin_name: "Kochi",
      destination_name: "Munnar",
      origin_lat: 9.9312,
      origin_lng: 76.2673,
      dest_lat: 10.0889,
      dest_lng: 77.0595,
      distance_km: 130,
      typical_duration_minutes: 240,
      published: false
    });
    expect(routeErr).not.toBeNull();
  });

  it("supplier can read/write own draft listings only and cannot access another supplier's draft listings", async () => {
    if (!isConfigured) return;

    const { data: supRole } = await supplierAClient.rpc("get_my_admin_role");
    expect(supRole).toBeNull();

    const { data: ownListing, error: insertOwnErr } = await supplierAClient
      .from("supplier_listings")
      .insert({
        supplier_user_id: supplierAId,
        listing_type: "stay",
        title: "Supplier A Private Draft Stay",
        status: "draft"
      })
      .select("id, title, supplier_user_id")
      .single();

    expect(insertOwnErr).toBeNull();
    expect(ownListing?.supplier_user_id).toBe(supplierAId);
    if (ownListing) createdListingIds.push(ownListing.id);

    const { error: spoofErr } = await supplierAClient.from("supplier_listings").insert({
      supplier_user_id: supplierBId,
      listing_type: "stay",
      title: "Spoofed Supplier B Listing",
      status: "draft"
    });
    expect(spoofErr).not.toBeNull();

    const { data: bDraftVisibleToA } = await supplierBClient
      .from("supplier_listings")
      .select("id")
      .eq("id", ownListing!.id);
    expect(bDraftVisibleToA).toEqual([]);

    const { data: bUpdated } = await supplierBClient
      .from("supplier_listings")
      .update({ title: "Hijacked" })
      .eq("id", ownListing!.id)
      .select("id");
    expect(bUpdated).toEqual([]);

    const { data: bDeleted } = await supplierBClient
      .from("supplier_listings")
      .delete()
      .eq("id", ownListing!.id)
      .select("id");
    expect(bDeleted).toEqual([]);

    // Supplier A can update & delete own listing cleanly
    const { data: aUpdated, error: aUpdErr } = await supplierAClient
      .from("supplier_listings")
      .update({ title: "Supplier A Updated Stay" })
      .eq("id", ownListing!.id)
      .select("title")
      .single();
    expect(aUpdErr).toBeNull();
    expect(aUpdated?.title).toBe("Supplier A Updated Stay");
  });

  it("admin can read/update user_roles, disable users, write immutable audit logs, and loses access when disabled", async () => {
    if (!isConfigured) return;

    const { data: adminRole } = await adminClient.rpc("get_my_admin_role");
    expect(adminRole).toBe("admin");

    const { data: rolesList, error: listErr } = await adminClient
      .from("user_roles")
      .select("user_id, role")
      .in("user_id", [normalUserId, editorId]);
    expect(listErr).toBeNull();
    expect(rolesList).toHaveLength(2);

    const { error: roleUpdateErr } = await adminClient
      .from("user_roles")
      .update({ role: "supplier" })
      .eq("user_id", normalUserId);
    expect(roleUpdateErr).toBeNull();

    const { error: disableErr } = await adminClient
      .from("profiles")
      .upsert(
        {
          user_id: normalUserId,
          is_disabled: true,
          disabled_at: new Date().toISOString(),
          disabled_by: adminId,
          disabled_reason: "RLS test verification"
        },
        { onConflict: "user_id" }
      );
    expect(disableErr).toBeNull();

    const { data: disabledProfile } = await serviceClient
      .from("profiles")
      .select("is_disabled")
      .eq("user_id", normalUserId)
      .single();
    expect(disabledProfile?.is_disabled).toBe(true);

    const { data: auditInserted, error: auditInsertErr } = await adminClient
      .from("admin_audit_logs")
      .insert({
        actor_user_id: adminId,
        action: "user_disabled",
        target_user_id: normalUserId,
        details: { reason: "RLS test verification" }
      })
      .select("id, action")
      .single();
    expect(auditInsertErr).toBeNull();
    expect(auditInserted?.action).toBe("user_disabled");

    // Verify audit log immutability (no update or delete allowed)
    const { data: updatedAudit, error: updateAuditErr } = await adminClient
      .from("admin_audit_logs")
      .update({ action: "role_changed" })
      .eq("id", auditInserted!.id)
      .select("id");
    expect(updateAuditErr).not.toBeNull();
    expect(updatedAudit ?? []).toEqual([]);

    const { data: deletedAudit, error: deleteAuditErr } = await adminClient
      .from("admin_audit_logs")
      .delete()
      .eq("id", auditInserted!.id)
      .select("id");
    expect(deleteAuditErr).not.toBeNull();
    expect(deletedAudit ?? []).toEqual([]);

    // Disabling an admin immediately revokes portal role via get_my_admin_role() & user_roles RLS
    await serviceClient
      .from("profiles")
      .upsert({ user_id: adminId, is_disabled: true }, { onConflict: "user_id" });
    const { data: disabledAdminRole } = await adminClient.rpc("get_my_admin_role");
    expect(disabledAdminRole).toBeNull();
    const { data: disabledAdminRolesRead } = await adminClient.from("user_roles").select("user_id");
    expect(disabledAdminRolesRead).toEqual([]);

    // Re-enable admin cleanly
    await serviceClient
      .from("profiles")
      .upsert({ user_id: adminId, is_disabled: false }, { onConflict: "user_id" });
  });
});
