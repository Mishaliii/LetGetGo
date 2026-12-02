import { NextResponse } from "next/server";
import { getAdminServerClient } from "../../lib/auth";

export async function POST(request: Request) {
  const supabase = await getAdminServerClient();
  await supabase.auth.signOut();

  const redirectUrl = new URL("/login", request.url);
  return NextResponse.redirect(redirectUrl, { status: 303 });
}
