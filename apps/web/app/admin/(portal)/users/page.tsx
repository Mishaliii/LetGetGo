import { requireFullAdmin } from "../../../../lib/auth";
import { getSupabaseServiceClient } from "../../../../lib/supabase-admin";
import { usersQuerySchema } from "../../../../lib/validations/users";
import {
  UsersClient,
  type AdminUserRow,
  type AuditLogViewRow
} from "./users-client";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 20;

interface AuthUserSummary {
  id: string;
  email: string;
  createdAt: string;
  bannedUntil: string | null;
}

async function listAllAuthUserSummaries(): Promise<AuthUserSummary[]> {
  const service = getSupabaseServiceClient();
  const collected: AuthUserSummary[] = [];
  let page = 1;
  const maxPages = 10;

  while (page <= maxPages) {
    const { data, error } = await service.auth.admin.listUsers({
      page,
      perPage: 200
    });

    if (error) {
      throw new Error(error.message);
    }

    for (const u of data.users) {
      const bannedUntil =
        typeof (u as { banned_until?: unknown }).banned_until === "string"
          ? (u as { banned_until: string }).banned_until
          : null;

      collected.push({
        id: u.id,
        email: u.email ?? "(no email)",
        createdAt: u.created_at,
        bannedUntil
      });
    }

    if (data.users.length < 200) {
      break;
    }
    page += 1;
  }

  return collected;
}

function summarizeAuditDetails(
  action: "role_changed" | "user_disabled" | "user_enabled",
  details: unknown
): string {
  if (!details || typeof details !== "object" || Array.isArray(details)) {
    return "—";
  }
  const record = details as Record<string, unknown>;
  if (action === "role_changed") {
    const prev = typeof record["previous_role"] === "string" ? record["previous_role"] : "unknown";
    const next = typeof record["next_role"] === "string" ? record["next_role"] : "unknown";
    return `${prev} -> ${next}`;
  }
  const reason = typeof record["reason"] === "string" ? record["reason"] : "";
  return reason || "—";
}

async function loadUsersDirectoryData(query: string, requestedPage: number) {
  const service = getSupabaseServiceClient();
  const nowMs = Date.now();

  const [authUsers, rolesRes, profilesRes, auditRes] = await Promise.all([
    listAllAuthUserSummaries(),
    service.from("user_roles").select("user_id, role"),
    service.from("profiles").select("user_id, display_name, is_disabled, disabled_reason"),
    service
      .from("admin_audit_logs")
      .select("id, actor_user_id, action, target_user_id, details, created_at")
      .in("action", ["role_changed", "user_disabled", "user_enabled"])
      .order("created_at", { ascending: false })
      .limit(15)
  ]);

  if (rolesRes.error) throw new Error(rolesRes.error.message);
  if (profilesRes.error) throw new Error(profilesRes.error.message);
  if (auditRes.error) throw new Error(auditRes.error.message);

  const roleByUser = new Map<string, string>();
  for (const r of rolesRes.data ?? []) {
    roleByUser.set(r.user_id, r.role);
  }

  const profileByUser = new Map<
    string,
    { displayName: string | null; isDisabled: boolean; disabledReason: string | null }
  >();
  for (const p of profilesRes.data ?? []) {
    profileByUser.set(p.user_id, {
      displayName: p.display_name,
      isDisabled: Boolean(p.is_disabled),
      disabledReason: p.disabled_reason
    });
  }

  const emailById = new Map<string, string>();
  const merged: AdminUserRow[] = authUsers.map((u) => {
    emailById.set(u.id, u.email);
    const prof = profileByUser.get(u.id);
    const activeBan =
      Boolean(u.bannedUntil) && new Date(u.bannedUntil as string).getTime() > nowMs;

    return {
      id: u.id,
      email: u.email,
      displayName: prof?.displayName ?? null,
      role: roleByUser.get(u.id) ?? "customer",
      isDisabled: Boolean(prof?.isDisabled || activeBan),
      disabledReason: prof?.disabledReason ?? null,
      createdAt: u.createdAt
    };
  });

  merged.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const needle = query.trim().toLowerCase();
  const filtered = needle
    ? merged.filter(
        (u) =>
          u.email.toLowerCase().includes(needle) ||
          (u.displayName ?? "").toLowerCase().includes(needle) ||
          u.role.toLowerCase().includes(needle)
      )
    : merged;

  const totalFiltered = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / PAGE_SIZE));
  const safePage = Math.min(Math.max(1, requestedPage), totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;

  const auditEntries: AuditLogViewRow[] = (auditRes.data ?? []).flatMap((row) => {
    if (
      row.action !== "role_changed" &&
      row.action !== "user_disabled" &&
      row.action !== "user_enabled"
    ) {
      return [];
    }
    const targetId = row.target_user_id;
    return [
      {
        id: row.id,
        actorEmail: emailById.get(row.actor_user_id) ?? row.actor_user_id,
        action: row.action,
        targetEmail: targetId ? (emailById.get(targetId) ?? targetId) : "—",
        summary: summarizeAuditDetails(row.action, row.details),
        createdAt: row.created_at
      }
    ];
  });

  return {
    pagedUsers: filtered.slice(startIdx, startIdx + PAGE_SIZE),
    totalFiltered,
    totalPages,
    safePage,
    auditEntries
  };
}

export default async function AdminUsersPage({
  searchParams
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const session = await requireFullAdmin();
  const rawParams = await searchParams;
  const parsedParams = usersQuerySchema.safeParse(rawParams);
  const query = parsedParams.success ? parsedParams.data.q : "";
  const requestedPage = parsedParams.success ? parsedParams.data.page : 1;

  let loadError: string | null = null;
  let pagedUsers: AdminUserRow[] = [];
  let totalFiltered = 0;
  let totalPages = 1;
  let safePage = 1;
  let auditEntries: AuditLogViewRow[] = [];

  try {
    const data = await loadUsersDirectoryData(query, requestedPage);
    pagedUsers = data.pagedUsers;
    totalFiltered = data.totalFiltered;
    totalPages = data.totalPages;
    safePage = data.safePage;
    auditEntries = data.auditEntries;
  } catch (err) {
    loadError = err instanceof Error ? err.message : "Could not load users from Supabase.";
  }

  return (
    <UsersClient
      users={pagedUsers}
      totalFiltered={totalFiltered}
      totalPages={totalPages}
      currentPage={safePage}
      query={query}
      currentAdminId={session.userId}
      auditEntries={auditEntries}
      loadError={loadError}
    />
  );
}
