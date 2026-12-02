import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@letgetgo/db";

export interface AdminAuthResult {
  authorized: boolean;
  userId: string | null;
  email: string | null;
  role: string | null;
}

export async function getAdminServerClient() {
  const cookieStore = await cookies();
  return createSupabaseServerClient({
    getAll() {
      return cookieStore.getAll();
    },
    setAll(cookiesToSet) {
      try {
        for (const { name, value, options } of cookiesToSet) {
          cookieStore.set(name, value, options);
        }
      } catch {
        // Can fail if called inside a Server Component instead of Server Action
      }
    }
  });
}

export type AdminPortalRole = "admin" | "editor";

export interface AdminPortalUser {
  userId: string;
  email: string;
  role: AdminPortalRole;
}

/**
 * Returns the signed-in portal user if they hold an active admin or editor role
 * and their account has not been disabled. Returns null otherwise.
 */
export async function getAdminPortalUser(): Promise<AdminPortalUser | null> {
  const supabase = await getAdminServerClient();
  const {
    data: { user },
    error: authError
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return null;
  }

  const { data: portalRole, error: roleError } = await supabase.rpc("get_my_admin_role");
  if (roleError || (portalRole !== "admin" && portalRole !== "editor")) {
    return null;
  }

  return {
    userId: user.id,
    email: user.email ?? "",
    role: portalRole
  };
}

/**
 * Requires either an active 'admin' or 'editor' portal role.
 * Redirects unauthenticated users to /login and non-admin/non-editor or disabled users to /unauthorized.
 */
export async function requireAdminPortalUser(): Promise<AdminPortalUser> {
  const supabase = await getAdminServerClient();
  const {
    data: { user },
    error: authError
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { data: portalRole, error: roleError } = await supabase.rpc("get_my_admin_role");
  if (roleError || (portalRole !== "admin" && portalRole !== "editor")) {
    redirect("/unauthorized");
  }

  return {
    userId: user.id,
    email: user.email ?? "",
    role: portalRole
  };
}

/**
 * Strictly requires a full administrator role ('admin', 'ops_admin', or 'super_admin').
 * Editors attempting to reach admin-only routes (such as /admin/users) are redirected to /unauthorized.
 */
export async function requireFullAdmin(): Promise<AdminPortalUser> {
  const session = await requireAdminPortalUser();
  if (session.role !== "admin") {
    redirect("/unauthorized");
  }
  return session;
}

/**
 * Server-side Ops Admin verification (retained for operational routes).
 */
export async function requireOpsAdmin(): Promise<{ userId: string; email: string; role: string }> {
  const session = await requireFullAdmin();
  return {
    userId: session.userId,
    email: session.email,
    role: session.role
  };
}

/**
 * Non-redirecting check for authorization status.
 */
export async function checkOpsAdmin(userId: string): Promise<boolean> {
  const supabase = await getAdminServerClient();
  const { data } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .in("role", ["ops_admin", "admin", "super_admin"])
    .maybeSingle();

  return !!data;
}
