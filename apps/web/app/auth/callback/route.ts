import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@letgetgo/db";
import { sanitizeRedirectUrl } from "../../../lib/auth-utils";

type EmailOtpType = "signup" | "invite" | "magiclink" | "recovery" | "email_change" | "email";

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const tokenHash = requestUrl.searchParams.get("token_hash");
  const type = requestUrl.searchParams.get("type") as EmailOtpType | null;
  const rawNext = requestUrl.searchParams.get("next");

  // Determine default destination based on flow type
  const defaultNext = type === "recovery" ? "/reset-password" : "/account";
  const next = sanitizeRedirectUrl(rawNext, defaultNext);

  const cookiesToSet: Array<{ name: string; value: string; options?: Record<string, unknown> }> = [];
  const supabase = createSupabaseServerClient({
    getAll() {
      return request.cookies.getAll();
    },
    setAll(cookies) {
      cookies.forEach((c) => cookiesToSet.push(c));
    }
  });

  // 1. PKCE Code flow (e.g. OAuth or standard PKCE email confirm)
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const response = NextResponse.redirect(new URL(next, requestUrl.origin));
      cookiesToSet.forEach(({ name, value, options }) => {
        response.cookies.set(name, value, options);
      });
      return response;
    }
  }

  // 2. Token Hash flow (e.g. {{ .SiteURL }}/auth/callback?token_hash=...&type=signup|recovery|email)
  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type
    });

    if (!error) {
      // If verifying registration, direct to sign-in with verified confirmation
      const targetDestination = type === "recovery" ? "/reset-password" : "/sign-in?verified=true";
      const finalUrl = type === "recovery" ? next : targetDestination;

      const response = NextResponse.redirect(new URL(finalUrl, requestUrl.origin));
      cookiesToSet.forEach(({ name, value, options }) => {
        response.cookies.set(name, value, options);
      });
      return response;
    }
  }

  // Verification failed or parameters missing
  return NextResponse.redirect(new URL("/sign-in?error=auth_exchange_failed", requestUrl.origin));
}
