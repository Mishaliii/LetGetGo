import { NextResponse } from "next/server";
import { createSupabaseServiceClient } from "@letgetgo/db";
import { getAdminServerClient, getSupplierPortalUser } from "../../../../lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = await getAdminServerClient();
  const {
    data: { user },
    error: authError
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ role: null, pendingApplication: false }, { status: 401 });
  }

  const { data: adminRole, error: adminErr } = await supabase.rpc("get_my_admin_role");
  if (!adminErr && (adminRole === "admin" || adminRole === "editor")) {
    return NextResponse.json({ role: adminRole, pendingApplication: false });
  }

  const supplier = await getSupplierPortalUser();
  if (supplier) {
    return NextResponse.json({ role: "supplier", pendingApplication: false });
  }

  let pendingApplication = false;
  try {
    const service = createSupabaseServiceClient();
    const { data: appRow } = await service
      .from("supplier_applications")
      .select("status")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    pendingApplication = appRow?.status === "pending";
  } catch {
    pendingApplication = false;
  }

  return NextResponse.json({ role: null, pendingApplication });
}
