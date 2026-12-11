import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createSupabaseServerClient, createSupabaseServiceClient } from "@letgetgo/db";

export interface AdminAuthResult {
  authorized: boolean;
  userId: string | null;
  email: string | null;
  role: string | null;
}

export const getAdminServerClient = cache(async () => {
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
});

const getCachedAuthUser = cache(async () => {
  const supabase = await getAdminServerClient();
  const {
    data: { user },
    error
  } = await supabase.auth.getUser();
  return error ? null : user;
});

const getCachedAuthAndAdminRole = cache(async () => {
  const supabase = await getAdminServerClient();
  const [user, roleRes] = await Promise.all([
    getCachedAuthUser(),
    supabase.rpc("get_my_admin_role")
  ]);
  return {
    user,
    portalRole: roleRes?.error ? null : (roleRes?.data ?? null)
  };
});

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
export const getAdminPortalUser = cache(async (): Promise<AdminPortalUser | null> => {
  const { user, portalRole } = await getCachedAuthAndAdminRole();
  if (!user || (portalRole !== "admin" && portalRole !== "editor")) {
    return null;
  }

  return {
    userId: user.id,
    email: user.email ?? "",
    role: portalRole
  };
});

/**
 * Requires either an active 'admin' or 'editor' portal role.
 * Redirects unauthenticated users to /admin/login and wrong-role users to /admin/login?error=wrong_role.
 */
export const requireAdminPortalUser = cache(async (): Promise<AdminPortalUser> => {
  const { user, portalRole } = await getCachedAuthAndAdminRole();

  if (!user) {
    redirect("/admin/login");
  }

  if (portalRole !== "admin" && portalRole !== "editor") {
    redirect("/admin/login?error=wrong_role");
  }

  return {
    userId: user.id,
    email: user.email ?? "",
    role: portalRole
  };
});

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
export const getSupplierPortalUser = cache(async (): Promise<SupplierPortalUser | null> => {
  const user = await getCachedAuthUser();
  if (!user) {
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
});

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
export const requireSupplierPortalUser = cache(async (): Promise<SupplierPortalUser> => {
  const user = await getCachedAuthUser();

  if (!user) {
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
});
