import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseMiddlewareClient } from "@letgetgo/db";

export async function middleware(request: NextRequest) {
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

  // Refresh auth session
  const {
    data: { user }
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;

  // Protect /admin, /supplier, and root dashboard routes
  const isProtectedPath =
    pathname === "/" ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/supplier");
  const isPublicAuthPath =
    pathname.startsWith("/login") ||
    pathname.startsWith("/unauthorized") ||
    pathname.startsWith("/logout");

  if (!user && isProtectedPath && !isPublicAuthPath) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = "/login";
    redirectUrl.searchParams.set("redirectedFrom", pathname);
    return NextResponse.redirect(redirectUrl);
  }

  return response;
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/supplier/:path*",
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"
  ]
};
