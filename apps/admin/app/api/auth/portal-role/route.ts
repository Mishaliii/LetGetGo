import { NextResponse } from "next/server";
import { getAdminServerClient, getSupplierPortalUser } from "../../../../lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = await getAdminServerClient();
  const {
    data: { user },
    error: authError
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ role: null }, { status: 401 });
  }

  const { data: adminRole, error: adminErr } = await supabase.rpc("get_my_admin_role");
  if (!adminErr && (adminRole === "admin" || adminRole === "editor")) {
    return NextResponse.json({ role: adminRole });
  }

  const supplier = await getSupplierPortalUser();
  if (supplier) {
    return NextResponse.json({ role: "supplier" });
  }

  return NextResponse.json({ role: null });
}
