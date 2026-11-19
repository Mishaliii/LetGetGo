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

/**
 * Server-side Ops Admin verification.
 * Strictly verifies that the authenticated user possesses the 'ops_admin' role
 * (or 'admin' / 'super_admin') in user_roles table.
 */
export async function requireOpsAdmin(): Promise<{ userId: string; email: string; role: string }> {
  const supabase = await getAdminServerClient();
  const {
    data: { user },
    error: authError
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  // Query user_roles for ops_admin or super_admin / admin
  const { data, error: roleError } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .in("role", ["ops_admin", "admin", "super_admin"])
    .maybeSingle();

  const roleRow = data as { role: string } | null;

  if (roleError || !roleRow) {
    redirect("/unauthorized");
  }

  return {
    userId: user.id,
    email: user.email ?? "",
    role: roleRow.role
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
