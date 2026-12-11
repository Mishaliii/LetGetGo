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
      for (const line of content.split(/\r?\n/)) {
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

describe("Live Supabase Supplier Rooms RLS", () => {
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
  let supplierAClient: SupabaseClient<Database>;
  let supplierBClient: SupabaseClient<Database>;

  let supplierAId = "";
  let supplierBId = "";
  let listingAId = "";
  let listingBId = "";
  let roomAId = "";

  const stamp = Date.now();
  const password = "RlsRoomsTest_123!Secure";

  async function createSupplier(prefix: string) {
    const email = `test-room-${prefix}-${stamp}@letgetgo-rls.local`;
    const { data: userRes, error: createErr } = await serviceClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true
    });
    if (createErr || !userRes.user) {
      throw new Error(`Failed to create ${prefix}: ${createErr?.message}`);
    }
    const uid = userRes.user.id;
    await serviceClient.from("user_roles").insert({ user_id: uid, role: "supplier" });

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

    const a = await createSupplier("sup-a");
    supplierAId = a.uid;
    supplierAClient = a.client;

    const b = await createSupplier("sup-b");
    supplierBId = b.uid;
    supplierBClient = b.client;

    const { data: la } = await serviceClient
      .from("supplier_listings")
      .insert({ supplier_user_id: supplierAId, listing_type: "stay", title: "Room RLS Stay A", status: "draft" })
      .select("id")
      .single();
    listingAId = la!.id;

    const { data: lb } = await serviceClient
      .from("supplier_listings")
      .insert({ supplier_user_id: supplierBId, listing_type: "stay", title: "Room RLS Stay B", status: "draft" })
      .select("id")
      .single();
    listingBId = lb!.id;
  });

  afterAll(async () => {
    if (!isConfigured) return;
    if (roomAId) await serviceClient.from("supplier_rooms").delete().eq("id", roomAId);
    if (listingAId) await serviceClient.from("supplier_listings").delete().eq("id", listingAId);
    if (listingBId) await serviceClient.from("supplier_listings").delete().eq("id", listingBId);
    for (const uid of [supplierAId, supplierBId]) {
      if (uid) await serviceClient.auth.admin.deleteUser(uid);
    }
  });

  it("limits supplier to rooms of their own listings and blocks other suppliers", async () => {
    if (!isConfigured) return;

    // Supplier A can insert a room on listingA
    const { data: created, error: createErr } = await supplierAClient
      .from("supplier_rooms")
      .insert({
        listing_id: listingAId,
        name: "Tea Garden Suite",
        price_paise: 450000,
        capacity: 2,
        count: 3
      })
      .select("id, name")
      .single();
    expect(createErr).toBeNull();
    expect(created?.name).toBe("Tea Garden Suite");
    roomAId = created!.id;

    // Supplier B cannot insert a room on Supplier A's listing
    const { error: crossInsertErr } = await supplierBClient
      .from("supplier_rooms")
      .insert({
        listing_id: listingAId,
        name: "Unauthorized Room",
        price_paise: 100000,
        capacity: 2,
        count: 1
      });
    expect(crossInsertErr).not.toBeNull();

    // Supplier B cannot read Supplier A's room
    const { data: bRead } = await supplierBClient
      .from("supplier_rooms")
      .select("id")
      .eq("id", roomAId);
    expect(bRead?.length ?? 0).toBe(0);

    // Supplier B cannot update Supplier A's room
    await supplierBClient
      .from("supplier_rooms")
      .update({ name: "Hijacked Suite" })
      .eq("id", roomAId);
    const { data: afterCrossUpdate } = await serviceClient
      .from("supplier_rooms")
      .select("name")
      .eq("id", roomAId)
      .single();
    expect(afterCrossUpdate?.name).toBe("Tea Garden Suite");
  });
});
