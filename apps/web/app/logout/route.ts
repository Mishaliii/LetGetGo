import { NextResponse } from "next/server";
import { getAdminServerClient } from "../../lib/auth";

export async function POST(request: Request) {
  const supabase = await getAdminServerClient();
  await supabase.auth.signOut();

  const referer = request.headers.get("referer") || "";
  let refererPath = "";
  try {
    refererPath = referer ? new URL(referer).pathname : "";
  } catch {
    refererPath = "";
  }
  const targetPath = refererPath.startsWith("/admin")
    ? "/admin/login"
    : refererPath.startsWith("/supplier")
      ? "/supplier/login"
      : "/sign-in?signedOut=1";
  const redirectUrl = new URL(targetPath, request.url);
  return NextResponse.redirect(redirectUrl, { status: 303 });
}
