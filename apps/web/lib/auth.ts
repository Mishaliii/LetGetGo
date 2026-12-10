import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createSupabaseServerClient, createSupabaseServiceClient } from "@letgetgo/db";

export interface AdminAuthResult {
  authorized: boolean;
  userId: string | null;
  email: string | null;
  role: string | null;
}

export async function getAdminServerClient() {
  const cookieStore = await cookies();
  return createSupabaseServerClient(
    {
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
    }
  );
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
    redirect("/admin/login");
  }

  const { data: portalRole, error: roleError } = await supabase.rpc("get_my_admin_role");
  if (roleError || (portalRole !== "admin" && portalRole !== "editor")) {
    redirect("/admin/login?error=wrong_role");
  }

  return {
    userId: user.id,
    email: user.email ?? "",
    role: portalRole
  };
}

/**
 * Strictly requires a full administrator role ('admin', 'ops_admin', or 'super_admin').
 * Editors attempting to reach admin-only routes (such as /admin/users) are redirected to /admin/login with a clear message.
 */
export async function requireFullAdmin(): Promise<AdminPortalUser> {
  const session = await requireAdminPortalUser();
  if (session.role !== "admin") {
    redirect("/admin/login?error=wrong_role");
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

export interface SupplierPortalUser {
  userId: string;
  email: string;
  role: "supplier";
}

async function hasActiveSupplierRole(userId: string): Promise<boolean> {
  try {
    const service = createSupabaseServiceClient();
    const [profileRes, roleRes] = await Promise.all([
      service
        .from("profiles")
        .select("is_disabled")
        .eq("user_id", userId)
        .maybeSingle(),
      service
        .from("user_roles")
        .select("role")
        .eq("user_id", userId)
        .eq("role", "supplier")
        .maybeSingle()
    ]);

    if (profileRes.error || roleRes.error) {
      return false;
    }

    if (profileRes.data?.is_disabled === true) {
      return false;
    }

    return roleRes.data?.role === "supplier";
  } catch {
    return false;
  }
}

/**
 * Returns the signed-in portal user if they hold an active 'supplier' role.
 * Admins, editors, and customers return null here so supplier and admin portals stay isolated.
 */
export async function getSupplierPortalUser(): Promise<SupplierPortalUser | null> {
  const supabase = await getAdminServerClient();
  const {
    data: { user },
    error: authError
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return null;
  }

  const isSupplier = await hasActiveSupplierRole(user.id);
  if (!isSupplier) {
    return null;
  }

  return {
    userId: user.id,
    email: user.email ?? "",
    role: "supplier"
  };
}

async function getLatestSupplierApplicationStatus(
  userId: string
): Promise<"pending" | "approved" | "rejected" | null> {
  try {
    const service = createSupabaseServiceClient();
    const { data, error } = await service
      .from("supplier_applications")
      .select("status")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error || !data) return null;
    return data.status;
  } catch {
    return null;
  }
}

/**
 * Requires an active 'supplier' portal role.
 * Redirects unauthenticated users to /supplier/login, pending applicants with error=pending,
 * and other wrong-role users with error=wrong_role.
 */
export async function requireSupplierPortalUser(): Promise<SupplierPortalUser> {
  const supabase = await getAdminServerClient();
  const {
    data: { user },
    error: authError
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/supplier/login");
  }

  const isSupplier = await hasActiveSupplierRole(user.id);
  if (!isSupplier) {
    const appStatus = await getLatestSupplierApplicationStatus(user.id);
    if (appStatus === "pending") {
      redirect("/supplier/login?error=pending");
    }
    redirect("/supplier/login?error=wrong_role");
  }

  return {
    userId: user.id,
    email: user.email ?? "",
    role: "supplier"
  };
}
