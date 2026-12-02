import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@letgetgo/db";
import { sanitizeRedirectUrl, getSiteUrl } from "../../../lib/auth-utils";

type EmailOtpType = "signup" | "invite" | "magiclink" | "recovery" | "email_change" | "email";

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const tokenHash = requestUrl.searchParams.get("token_hash");
  const type = requestUrl.searchParams.get("type") as EmailOtpType | null;
  const rawNext = requestUrl.searchParams.get("next");
  const emailHint = requestUrl.searchParams.get("email") || "";
  const urlError =
    requestUrl.searchParams.get("error_description") ||
    requestUrl.searchParams.get("error") ||
    "";

  const baseUrl = getSiteUrl() || requestUrl.origin;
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

  if (urlError) {
    if (type === "recovery" || next === "/reset-password") {
      return NextResponse.redirect(
        new URL(`/reset-password?error=access_denied&error_description=${encodeURIComponent(urlError)}`, baseUrl)
      );
    }
    const failUrl = new URL("/auth/confirmed", baseUrl);
    failUrl.searchParams.set("status", "error");
    failUrl.searchParams.set("reason", urlError);
    if (emailHint) failUrl.searchParams.set("email", emailHint);
    return NextResponse.redirect(failUrl);
  }

  // 1. PKCE Code flow
  if (code) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      if (type === "recovery" || next === "/reset-password") {
        const response = NextResponse.redirect(new URL("/reset-password", baseUrl));
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
        return response;
      }

      const confirmedUrl = new URL("/auth/confirmed", baseUrl);
      confirmedUrl.searchParams.set("status", "verified");
      const userEmail = data?.user?.email || emailHint;
      if (userEmail) confirmedUrl.searchParams.set("email", userEmail);
      if (next !== "/account") confirmedUrl.searchParams.set("next", next);

      const response = NextResponse.redirect(confirmedUrl);
      cookiesToSet.forEach(({ name, value, options }) => {
        response.cookies.set(name, value, options);
      });
      return response;
    }
    console.error("[Auth Callback PKCE Exchange Error]:", error.message, error);
  }

  // 2. Token Hash flow (e.g. {{ .SiteURL }}/auth/callback?token_hash=...&type=signup|recovery|email)
  if (tokenHash && type) {
    const { data, error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type
    });

    if (!error) {
      if (type === "recovery") {
        const response = NextResponse.redirect(new URL(next, baseUrl));
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
        return response;
      }

      const confirmedUrl = new URL("/auth/confirmed", baseUrl);
      confirmedUrl.searchParams.set("status", "verified");
      const userEmail = data?.user?.email || emailHint;
      if (userEmail) confirmedUrl.searchParams.set("email", userEmail);

      const response = NextResponse.redirect(confirmedUrl);
      cookiesToSet.forEach(({ name, value, options }) => {
        response.cookies.set(name, value, options);
      });
      return response;
    }
    console.error("[Auth Callback Verify OTP Error]:", error.message, error);
  }

  // Verification failed or parameters missing
  if (type === "recovery") {
    return NextResponse.redirect(
      new URL(
        `/reset-password?error=access_denied&error_description=${encodeURIComponent("Reset link is invalid or has expired.")}`,
        baseUrl
      )
    );
  }

  const errorLanding = new URL("/auth/confirmed", baseUrl);
  errorLanding.searchParams.set("status", "error");
  errorLanding.searchParams.set(
    "reason",
    "This email confirmation link is invalid, has expired, or has already been used."
  );
  if (emailHint) errorLanding.searchParams.set("email", emailHint);
  return NextResponse.redirect(errorLanding);
}
