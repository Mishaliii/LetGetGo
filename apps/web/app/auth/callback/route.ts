import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@letgetgo/db";

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const next = requestUrl.searchParams.get("next") || "/account";

  if (code) {
    const cookiesToSet: Array<{ name: string; value: string; options?: Record<string, unknown> }> = [];
    const supabase = createSupabaseServerClient({
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookies) {
        cookies.forEach((c) => cookiesToSet.push(c));
      }
    });

    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const response = NextResponse.redirect(new URL(next, requestUrl.origin));
      cookiesToSet.forEach(({ name, value, options }) => {
        response.cookies.set(name, value, options);
      });
      return response;
    }
  }

  // Return user to sign-in with error param if code exchange failed
  return NextResponse.redirect(new URL("/sign-in?error=auth_exchange_failed", requestUrl.origin));
}
