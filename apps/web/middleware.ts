import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseMiddlewareClient, createSupabaseServiceClient } from "@letgetgo/db";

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
    const {
      data: { user },
      error: userErr
    } = await supabase.auth.getUser();

    if (userErr || !user) {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = isSupplierPath ? "/supplier/login" : "/admin/login";
      redirectUrl.searchParams.set("redirectedFrom", pathname);
      return NextResponse.redirect(redirectUrl);
    }

    if (isAdminPath) {
      const { data: portalRole, error: roleError } = await supabase.rpc("get_my_admin_role");
      const hasAdminAccess =
        !roleError && (portalRole === "admin" || portalRole === "editor");
      const editorRestricted =
        portalRole === "editor" && pathname.startsWith("/admin/users");

      if (!hasAdminAccess || editorRestricted) {
        const redirectUrl = request.nextUrl.clone();
        redirectUrl.pathname = "/admin/login";
        redirectUrl.searchParams.set("error", "wrong_role");
        return NextResponse.redirect(redirectUrl);
      }
    }

    if (isSupplierPath) {
      const service = createSupabaseServiceClient();
      const [profileRes, roleRes] = await Promise.all([
        service
          .from("profiles")
          .select("is_disabled")
          .eq("user_id", user.id)
          .maybeSingle(),
        service
          .from("user_roles")
          .select("role")
          .eq("user_id", user.id)
          .eq("role", "supplier")
          .maybeSingle()
      ]);

      const isSupplier =
        !profileRes.error &&
        !roleRes.error &&
        profileRes.data?.is_disabled !== true &&
        roleRes.data?.role === "supplier";

      if (!isSupplier) {
        const { data: appRow } = await service
          .from("supplier_applications")
          .select("status")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle();

        const redirectUrl = request.nextUrl.clone();
        redirectUrl.pathname = "/supplier/login";
        redirectUrl.searchParams.set(
          "error",
          appRow?.status === "pending" ? "pending" : "wrong_role"
        );
        return NextResponse.redirect(redirectUrl);
      }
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
