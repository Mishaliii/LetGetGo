import type { SupabaseConfig } from "@letgetgo/db";

/**
 * Isolated cookie settings for apps/admin so signing into admin or supplier
 * portals never shares session cookies with the public site (apps/web).
 */
export function getAdminCookieOptions(): NonNullable<SupabaseConfig["cookieOptions"]> {
  const name =
    process.env["NEXT_PUBLIC_SUPABASE_COOKIE_NAME"]?.trim() || "sb-letgetgo-admin-auth";
  const domain = process.env["NEXT_PUBLIC_COOKIE_DOMAIN"]?.trim();

  return {
    name,
    ...(domain ? { domain } : {}),
    path: "/",
    sameSite: "lax"
  };
}
