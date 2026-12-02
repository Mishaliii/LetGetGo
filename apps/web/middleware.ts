import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseMiddlewareClient } from "@letgetgo/db";

const PUBLIC_ROUTES_SKIP_REFRESH = [
  "/sign-in",
  "/sign-up",
  "/forgot-password",
  "/reset-password",
  "/auth/confirmed",
  "/account"
];

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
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

  await supabase.auth.getSession();

  return response;
}

export const config = {
  matcher: [
    "/auth/callback",
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"
  ]
};
