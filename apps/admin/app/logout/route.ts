import { NextResponse } from "next/server";
import { getAdminServerClient } from "../../lib/auth";

export async function POST(request: Request) {
  const supabase = await getAdminServerClient();
  await supabase.auth.signOut();

  const referer = request.headers.get("referer") || "";
  const isSupplierPortal = referer.includes("/supplier");
  const redirectUrl = new URL(isSupplierPortal ? "/supplier/login" : "/login", request.url);
  return NextResponse.redirect(redirectUrl, { status: 303 });
}
