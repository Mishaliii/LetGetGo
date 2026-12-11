import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseMiddlewareClient } from "@letgetgo/db";

const PUBLIC_ROUTES_SKIP_REFRESH = [
  "/sign-in",
  "/sign-up",
  "/forgot-password",
  "/reset-password",
  "/auth/confirmed",
  "/account",
  "/admin/login",
  "/supplier/login",
  "/supplier/apply"
];

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const isAdminPath = pathname === "/admin" || pathname.startsWith("/admin/");
  const isSupplierPath = pathname === "/supplier" || pathname.startsWith("/supplier/");
  const isPortalPublicAuthPath =
    pathname === "/admin/login" ||
    pathname.startsWith("/admin/login/") ||
    pathname === "/supplier/login" ||
    pathname.startsWith("/supplier/login/") ||
    pathname === "/supplier/apply" ||
    pathname.startsWith("/supplier/apply/");

  const isPrefetch =
    request.headers.get("next-router-prefetch") === "1" ||
    request.headers.get("next-router-segment-prefetch") !== null ||
    request.headers.get("purpose") === "prefetch";

  // Skip Supabase calls on static auth pages, router prefetches, and /account
  // (app/account/page.tsx runs authoritative getUser() + skeleton/redirect cleanly with zero double round trip).
  if (
    isPrefetch ||
    PUBLIC_ROUTES_SKIP_REFRESH.some(
      (route) => pathname === route || pathname.startsWith(`${route}/`)
    )
  ) {
    const requestHeaders = new Headers(request.headers);
    if (isPrefetch) {
      requestHeaders.set("x-lgg-prefetch", "1");
    }
    return NextResponse.next({
      request: {
        headers: requestHeaders
      }
    });
  }

  let response = NextResponse.next({
    request: {
      headers: request.headers
    }
  });

  const supabase = createSupabaseMiddlewareClient(
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        set(name, value) {
          request.cookies.set(name, value);
        }
      }
    },
    {
      cookies: {
        set(name, value, options) {
          response.cookies.set(name, value, options);
        }
      }
    }
  );

  if ((isAdminPath || isSupplierPath) && !isPortalPublicAuthPath) {
    // Verify session locally from JWT claims (zero Auth server or DB role queries in middleware)
    const { data: claimsData, error: claimsErr } = await supabase.auth.getClaims();

    if (claimsErr || !claimsData?.claims?.sub) {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = isSupplierPath ? "/supplier/login" : "/admin/login";
      redirectUrl.searchParams.set("redirectedFrom", pathname);
      return NextResponse.redirect(redirectUrl);
    }

    return response;
  }

  await supabase.auth.getSession();

  return response;
}

export const config = {
  matcher: [
    "/auth/callback",
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"
  ]
};
