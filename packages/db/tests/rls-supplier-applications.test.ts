import fs from "fs";
import path from "path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../src/types/database";

function loadSupabaseEnv() {
  const possiblePaths = [
    path.resolve(process.cwd(), ".env.local"),
    path.resolve(process.cwd(), "../../.env.local"),
    path.resolve(process.cwd(), "../../apps/web/.env.local"),
    path.resolve(__dirname, "../../../.env.local"),
    path.resolve(__dirname, "../../../apps/web/.env.local")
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

describe("Live Supabase Supplier Applications RLS", () => {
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
  let applicantAClient: SupabaseClient<Database>;
  let applicantBClient: SupabaseClient<Database>;

  let adminId = "";
  let applicantAId = "";
  let applicantBId = "";

  const stamp = Date.now();
  const password = "RlsAppTest_123!Secure";
  let appAId = "";

  async function createSignedInUser(
    prefix: string,
    role?: Database["public"]["Tables"]["user_roles"]["Row"]["role"]
  ) {
    const email = `test-app-${prefix}-${stamp}@letgetgo-rls.local`;
    const { data: userRes, error: createErr } = await serviceClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true
    });
    if (createErr || !userRes.user) {
      throw new Error(`Failed to create ${prefix}: ${createErr?.message}`);
    }
    const uid = userRes.user.id;
    if (role) {
      await serviceClient.from("user_roles").insert({ user_id: uid, role });
    }
    const client = createClient<Database>(url, anonKey, {
      auth: { autoRefreshToken: false, persistSession: false }
    });
    const { error: signErr } = await client.auth.signInWithPassword({ email, password });
    if (signErr) throw new Error(`Failed sign-in for ${prefix}: ${signErr.message}`);
    return { uid, client };
  }

  beforeAll(async () => {
    if (!isConfigured) return;
    serviceClient = createClient<Database>(url, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false }
    });
    const admin = await createSignedInUser("admin", "admin");
    adminId = admin.uid;
    adminClient = admin.client;

    const a = await createSignedInUser("applicant-a");
    applicantAId = a.uid;
    applicantAClient = a.client;

    const b = await createSignedInUser("applicant-b");
    applicantBId = b.uid;
    applicantBClient = b.client;
  });

  afterAll(async () => {
    if (!isConfigured) return;
    if (appAId) await serviceClient.from("supplier_applications").delete().eq("id", appAId);
    for (const uid of [adminId, applicantAId, applicantBId]) {
      if (uid) await serviceClient.auth.admin.deleteUser(uid);
    }
  });

  it("allows applicant to insert and read only their own row, blocks other applicants and self-approval", async () => {
    if (!isConfigured) return;

    // Anon cannot read supplier_applications
    const anonClient = createClient<Database>(url, anonKey, {
      auth: { autoRefreshToken: false, persistSession: false }
    });
    const { data: anonRows } = await anonClient.from("supplier_applications").select("id");
    expect(anonRows ?? []).toEqual([]);

    // Applicant A cannot insert with status = 'approved'
    const { error: selfApproveErr } = await applicantAClient
      .from("supplier_applications")
      .insert({
        user_id: applicantAId,
        business_name: "Malabar Lodge",
        phone: "+919876543210",
        type: "hotel",
        location: "Kochi",
        status: "approved"
      });
    expect(selfApproveErr).not.toBeNull();

    // Applicant A inserts pending application
    const { data: inserted, error: insertErr } = await applicantAClient
      .from("supplier_applications")
      .insert({
        user_id: applicantAId,
        business_name: "Malabar Lodge",
        phone: "+919876543210",
        type: "hotel",
        location: "Kochi"
      })
      .select("id, status")
      .single();
    expect(insertErr).toBeNull();
    expect(inserted?.status).toBe("pending");
    appAId = inserted!.id;

    // Applicant A can read own row
    const { data: aRows } = await applicantAClient
      .from("supplier_applications")
      .select("id")
      .eq("id", appAId);
    expect(aRows?.length).toBe(1);

    // Applicant B cannot read Applicant A's row
    const { data: bRows } = await applicantBClient
      .from("supplier_applications")
      .select("id")
      .eq("id", appAId);
    expect(bRows?.length ?? 0).toBe(0);

    // Applicant A cannot update own status
    await applicantAClient
      .from("supplier_applications")
      .update({ status: "approved" })
      .eq("id", appAId);
    const { data: afterSelfUpdate } = await serviceClient
      .from("supplier_applications")
      .select("status")
      .eq("id", appAId)
      .single();
    expect(afterSelfUpdate?.status).toBe("pending");
  });

  it("allows admin to read and update all supplier_applications rows", async () => {
    if (!isConfigured) return;

    const { data: adminRead, error: readErr } = await adminClient
      .from("supplier_applications")
      .select("id, status")
      .eq("id", appAId)
      .single();
    expect(readErr).toBeNull();
    expect(adminRead?.id).toBe(appAId);

    const { error: updateErr } = await adminClient
      .from("supplier_applications")
      .update({ status: "approved" })
      .eq("id", appAId);
    expect(updateErr).toBeNull();

    const { data: updatedRow } = await serviceClient
      .from("supplier_applications")
      .select("status")
      .eq("id", appAId)
      .single();
    expect(updatedRow?.status).toBe("approved");
  });
});
