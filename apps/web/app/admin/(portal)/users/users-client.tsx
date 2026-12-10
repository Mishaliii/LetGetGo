"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  ChevronLeft,
  ChevronRight,
  UserX,
  UserCheck,
  AlertTriangle,
  CheckCircle2,
  X
} from "lucide-react";
import {
  ASSIGNABLE_USER_ROLES,
  type AssignableUserRole
} from "../../../../lib/validations/users";
import {
  createSupplierAccountAction,
  resetUserPasswordAction,
  toggleUserDisabledAction,
  updateUserRoleAction
} from "./actions";

export interface AdminUserRow {
  id: string;
  email: string;
  displayName: string | null;
  role: string;
  isDisabled: boolean;
  disabledReason: string | null;
  createdAt: string;
}

export interface AuditLogViewRow {
  id: string;
  actorEmail: string;
  action: "role_changed" | "user_disabled" | "user_enabled";
  targetEmail: string;
  summary: string;
  createdAt: string;
}

interface UsersClientProps {
  users: AdminUserRow[];
  totalFiltered: number;
  totalPages: number;
  currentPage: number;
  query: string;
  currentAdminId: string;
  auditEntries: AuditLogViewRow[];
  loadError: string | null;
}

function formatKolkataTimestamp(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return isoString;
  }
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short"
  }).format(date);
}

function formatActionLabel(action: AuditLogViewRow["action"]): string {
  switch (action) {
    case "role_changed":
      return "Role changed";
    case "user_disabled":
      return "User disabled";
    case "user_enabled":
      return "User enabled";
  }
}

function isAssignableRole(role: string): role is AssignableUserRole {
  return (ASSIGNABLE_USER_ROLES as readonly string[]).includes(role);
}

export function UsersClient({
  users,
  totalFiltered,
  totalPages,
  currentPage,
  query,
  currentAdminId,
  auditEntries,
  loadError
}: UsersClientProps) {
  const router = useRouter();
  const [searchInput, setSearchInput] = useState(query);
  const [selectedRoles, setSelectedRoles] = useState<Record<string, AssignableUserRole>>({});

  function getSelectedRole(user: AdminUserRow): AssignableUserRole {
    if (selectedRoles[user.id]) {
      return selectedRoles[user.id]!;
    }
    return isAssignableRole(user.role) ? user.role : "customer";
  }

  const [disableTarget, setDisableTarget] = useState<AdminUserRow | null>(null);
  const [disableReason, setDisableReason] = useState("");
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [showCreateSupplier, setShowCreateSupplier] = useState(false);
  const [supName, setSupName] = useState("");
  const [supEmail, setSupEmail] = useState("");
  const [supMode, setSupMode] = useState<"password" | "invite">("password");
  const [supPassword, setSupPassword] = useState("");
  const [resetTarget, setResetTarget] = useState<AdminUserRow | null>(null);
  const [resetPasswordVal, setResetPasswordVal] = useState("");
  const [pendingUserId, setPendingUserId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function buildPageHref(nextPage: number, nextQuery: string) {
    const params = new URLSearchParams();
    if (nextQuery.trim()) {
      params.set("q", nextQuery.trim());
    }
    if (nextPage > 1) {
      params.set("page", String(nextPage));
    }
    const qs = params.toString();
    return qs ? `/admin/users?${qs}` : "/admin/users";
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    router.push(buildPageHref(1, searchInput));
  }

  function handleClearSearch() {
    setSearchInput("");
    router.push("/admin/users");
  }

  function handleRoleSave(user: AdminUserRow) {
    const nextRole = getSelectedRole(user);
    if (!nextRole) return;

    setFeedback(null);
    setPendingUserId(user.id);
    startTransition(async () => {
      const res = await updateUserRoleAction({
        targetUserId: user.id,
        nextRole
      });
      setPendingUserId(null);

      if (res.ok) {
        setFeedback({ type: "success", text: res.message ?? "Role updated." });
        router.refresh();
      } else {
        setFeedback({ type: "error", text: res.error ?? "Failed to update role." });
      }
    });
  }

  function handleEnableUser(user: AdminUserRow) {
    setFeedback(null);
    setPendingUserId(user.id);
    startTransition(async () => {
      const res = await toggleUserDisabledAction({
        targetUserId: user.id,
        disable: false
      });
      setPendingUserId(null);

      if (res.ok) {
        setFeedback({ type: "success", text: res.message ?? "User enabled." });
        router.refresh();
      } else {
        setFeedback({ type: "error", text: res.error ?? "Failed to enable user." });
      }
    });
  }

  function handleConfirmDisable(e: React.FormEvent) {
    e.preventDefault();
    if (!disableTarget) return;

    const target = disableTarget;
    const reasonText = disableReason;

    setFeedback(null);
    setPendingUserId(target.id);
    startTransition(async () => {
      const res = await toggleUserDisabledAction({
        targetUserId: target.id,
        disable: true,
        reason: reasonText
      });
      setPendingUserId(null);
      setDisableTarget(null);
      setDisableReason("");

      if (res.ok) {
        setFeedback({ type: "success", text: res.message ?? "User disabled." });
        router.refresh();
      } else {
        setFeedback({ type: "error", text: res.error ?? "Failed to disable user." });
      }
    });
  }

  return (
    <div className="space-y-8">
      {/* Header & Search */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl text-navy font-semibold">
            Users
          </h1>
          <p className="text-sm text-muted mt-1">
            Manage account roles and access status. Sensitive credentials and payment fields are never displayed.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <button
            type="button"
            onClick={() => setShowCreateSupplier((prev) => !prev)}
            className="rounded-full bg-blue text-white px-4 py-2 text-xs font-medium hover:bg-blue/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue shrink-0"
          >
            Create supplier
          </button>

          <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 flex-1 md:w-auto">
          <div className="relative flex-1 md:w-72">
            <label htmlFor="users-search" className="sr-only">
              Search users by email, name, or role
            </label>
            <Search
              className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="users-search"
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search email, name, or role"
              className="w-full rounded-full border border-line bg-white pl-9 pr-3 py-2 text-sm text-ink placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
            />
          </div>
          <button
            type="submit"
            className="rounded-full bg-navy text-white px-4 py-2 text-sm font-medium hover:bg-navy/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue shrink-0"
          >
            Search
          </button>
          {query && (
            <button
              type="button"
              onClick={handleClearSearch}
              aria-label="Clear search filter"
              className="rounded-full border border-line bg-white px-3 py-2 text-xs font-medium text-ink hover:bg-ground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue shrink-0"
            >
              Clear
            </button>
          )}
          </form>
        </div>
      </div>

      {showCreateSupplier ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setFeedback(null);
            startTransition(async () => {
              const res = await createSupplierAccountAction({
                name: supName,
                email: supEmail,
                mode: supMode,
                temporaryPassword: supPassword
              });
              if (res.ok) {
                setSupName("");
                setSupEmail("");
                setSupPassword("");
                setShowCreateSupplier(false);
                setFeedback({ type: "success", text: res.message ?? "Supplier created." });
                router.refresh();
              } else {
                setFeedback({ type: "error", text: res.error ?? "Failed to create supplier." });
              }
            });
          }}
          className="bg-white border border-line rounded-xl p-5 space-y-4"
        >
          <h2 className="font-display text-base font-semibold text-navy">
            Create supplier account
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label htmlFor="create-sup-name" className="block text-xs font-medium text-ink mb-1">
                Supplier Name *
              </label>
              <input
                id="create-sup-name"
                required
                value={supName}
                onChange={(e) => setSupName(e.target.value)}
                placeholder="Kerala Partner Stays"
                className="w-full rounded border border-line bg-white px-3 py-2 text-sm text-ink"
              />
            </div>
            <div>
              <label htmlFor="create-sup-email" className="block text-xs font-medium text-ink mb-1">
                Supplier Email *
              </label>
              <input
                id="create-sup-email"
                type="email"
                required
                value={supEmail}
                onChange={(e) => setSupEmail(e.target.value)}
                placeholder="partner@example.com"
                className="w-full rounded border border-line bg-white px-3 py-2 text-sm text-ink"
              />
            </div>
            <div>
              <label htmlFor="create-sup-mode" className="block text-xs font-medium text-ink mb-1">
                Onboarding Method
              </label>
              <select
                id="create-sup-mode"
                value={supMode}
                onChange={(e) => setSupMode(e.target.value as "password" | "invite")}
                className="w-full rounded border border-line bg-white px-3 py-2 text-sm text-ink"
              >
                <option value="password">Temporary password</option>
                <option value="invite">Send invite email</option>
              </select>
            </div>
            {supMode === "password" ? (
              <div>
                <label htmlFor="create-sup-pass" className="block text-xs font-medium text-ink mb-1">
                  Temporary Password *
                </label>
                <input
                  id="create-sup-pass"
                  type="password"
                  required
                  minLength={8}
                  value={supPassword}
                  onChange={(e) => setSupPassword(e.target.value)}
                  placeholder="Min 8 characters"
                  className="w-full rounded border border-line bg-white px-3 py-2 text-sm text-ink"
                />
              </div>
            ) : null}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={isPending}
              className="rounded-full bg-navy text-white px-4 py-2 text-xs font-medium hover:bg-navy/90 disabled:opacity-60"
            >
              {isPending ? "Creating..." : "Create supplier"}
            </button>
            <button
              type="button"
              onClick={() => setShowCreateSupplier(false)}
              className="rounded-full border border-line bg-white text-ink px-4 py-2 text-xs font-medium hover:bg-ground"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : null}

      {resetTarget ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setFeedback(null);
            startTransition(async () => {
              const res = await resetUserPasswordAction({
                targetUserId: resetTarget.id,
                newPassword: resetPasswordVal
              });
              if (res.ok) {
                setResetTarget(null);
                setResetPasswordVal("");
                setFeedback({ type: "success", text: res.message ?? "Password updated." });
                router.refresh();
              } else {
                setFeedback({ type: "error", text: res.error ?? "Password reset failed." });
              }
            });
          }}
          className="bg-white border border-line rounded-xl p-5 space-y-3"
        >
          <p className="text-sm font-semibold text-navy">
            Reset password for {resetTarget.email}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="password"
              required
              minLength={8}
              aria-label="New temporary password"
              placeholder="New temporary password (min 8 chars)"
              value={resetPasswordVal}
              onChange={(e) => setResetPasswordVal(e.target.value)}
              className="rounded border border-line bg-white px-3 py-2 text-sm text-ink min-w-[260px]"
            />
            <button
              type="submit"
              disabled={isPending}
              className="rounded-full bg-navy text-white px-4 py-2 text-xs font-medium"
            >
              Save password
            </button>
            <button
              type="button"
              onClick={() => {
                setResetTarget(null);
                setResetPasswordVal("");
              }}
              className="rounded-full border border-line bg-white text-ink px-4 py-2 text-xs font-medium"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : null}

      {/* Feedback & Errors */}
      {loadError && (
        <div
          role="alert"
          className="bg-red/10 border border-red text-red rounded-xl p-4 flex items-start gap-3"
        >
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-sm">
            <p className="font-semibold">Unable to load users</p>
            <p className="text-xs mt-0.5">{loadError}</p>
          </div>
        </div>
      )}

      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`rounded-xl p-4 border flex items-start justify-between gap-3 ${
            feedback.type === "error"
              ? "bg-red/10 border-red text-red"
              : "bg-monsoon/10 border-monsoon text-monsoon"
          }`}
        >
          <div className="flex items-start gap-2.5 text-sm">
            {feedback.type === "error" ? (
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <span>{feedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss status message"
            className="p-0.5 rounded hover:bg-white/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Disable Confirmation Panel */}
      {disableTarget && (
        <form
          onSubmit={handleConfirmDisable}
          aria-label="Confirm disable user"
          className="bg-white border border-red rounded-xl p-5 space-y-4"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-semibold text-navy">
                Disable account: {disableTarget.email}
              </h2>
              <p className="text-xs text-muted mt-1">
                Disabling revokes active access immediately and logs this change to the audit trail.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setDisableTarget(null);
                setDisableReason("");
              }}
              aria-label="Cancel disable user"
              className="p-1 rounded border border-line text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div>
            <label
              htmlFor="disable-reason"
              className="block text-xs font-medium text-ink mb-1"
            >
              Reason (optional, recorded in audit log)
            </label>
            <input
              id="disable-reason"
              type="text"
              maxLength={240}
              value={disableReason}
              onChange={(e) => setDisableReason(e.target.value)}
              placeholder="e.g. Role offboarded or account compromise check"
              className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="submit"
              disabled={isPending}
              className="rounded-full bg-red text-white px-4 py-2 text-xs font-medium hover:bg-red/90 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
            >
              {isPending ? "Disabling..." : "Confirm disable user"}
            </button>
            <button
              type="button"
              onClick={() => {
                setDisableTarget(null);
                setDisableReason("");
              }}
              className="rounded-full border border-line bg-white px-4 py-2 text-xs font-medium text-ink hover:bg-ground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Users Table (Desktop/Tablet) + Cards (Mobile) */}
      {!loadError && users.length === 0 ? (
        <div className="bg-white border border-line rounded-xl p-8 text-center">
          <p className="text-sm font-medium text-navy">No users found</p>
          <p className="text-xs text-muted mt-1">
            {query
              ? `No accounts matched "${query}". Try clearing the filter.`
              : "No user accounts exist in the database yet."}
          </p>
        </div>
      ) : (
        <>
          <div className="text-xs text-muted">
            Showing {users.length} of {totalFiltered} user{totalFiltered === 1 ? "" : "s"}
            {query ? ` matching "${query}"` : ""}
          </div>

          {/* Desktop Table */}
          <div className="hidden lg:block bg-white border border-line rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-line bg-ground/60 text-[11px] font-semibold uppercase tracking-wider text-muted">
                    <th className="py-3 px-4">User</th>
                    <th className="py-3 px-4">Role</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Joined (IST)</th>
                    <th className="py-3 px-4 text-right">Account access</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line text-sm">
                  {users.map((user) => {
                    const isSelf = user.id === currentAdminId;
                    const busy = isPending && pendingUserId === user.id;
                    const currentRoleValue = getSelectedRole(user);
                    const hasRoleChange =
                      isAssignableRole(user.role) && currentRoleValue !== user.role;
                    const isLegacyAdminVariant =
                      user.role === "ops_admin" || user.role === "super_admin";

                    return (
                      <tr key={user.id} data-testid={`user-row-${user.email}`}>
                        <td className="py-3.5 px-4 align-middle">
                          <div className="font-medium text-navy flex items-center gap-2">
                            <span>{user.displayName || user.email}</span>
                            {isSelf && (
                              <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-ground border border-line text-navy">
                                You
                              </span>
                            )}
                          </div>
                          {user.displayName && (
                            <div className="text-xs text-muted">{user.email}</div>
                          )}
                          {!user.displayName && (
                            <div className="text-xs text-muted">No display name</div>
                          )}
                        </td>

                        <td className="py-3.5 px-4 align-middle">
                          <div className="flex items-center gap-2">
                            <label htmlFor={`role-select-${user.id}`} className="sr-only">
                              Role for {user.email}
                            </label>
                            <select
                              id={`role-select-${user.id}`}
                              value={currentRoleValue}
                              disabled={isSelf || busy || isLegacyAdminVariant}
                              onChange={(e) =>
                                setSelectedRoles((prev) => ({
                                  ...prev,
                                  [user.id]: e.target.value as AssignableUserRole
                                }))
                              }
                              className="rounded-lg border border-line bg-white px-2.5 py-1.5 text-xs font-medium text-ink disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
                            >
                              {ASSIGNABLE_USER_ROLES.map((r) => (
                                <option key={r} value={r}>
                                  {r}
                                </option>
                              ))}
                            </select>

                            {isLegacyAdminVariant ? (
                              <span className="text-xs text-muted">({user.role})</span>
                            ) : (
                              <button
                                type="button"
                                disabled={isSelf || busy || !hasRoleChange}
                                onClick={() => handleRoleSave(user)}
                                className="rounded-full border border-line bg-white px-3 py-1 text-xs font-medium text-navy hover:bg-ground disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
                              >
                                {busy ? "Saving..." : "Save role"}
                              </button>
                            )}
                          </div>
                        </td>

                        <td className="py-3.5 px-4 align-middle">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium border ${
                              user.isDisabled
                                ? "bg-red/10 border-red/30 text-red"
                                : "bg-monsoon/10 border-monsoon/30 text-monsoon"
                            }`}
                          >
                            {user.isDisabled ? "Disabled" : "Active"}
                          </span>
                        </td>

                        <td className="py-3.5 px-4 align-middle text-xs text-muted whitespace-nowrap">
                          {formatKolkataTimestamp(user.createdAt)}
                        </td>

                        <td className="py-3.5 px-4 align-middle text-right">
                          {isSelf ? (
                            <span className="text-xs text-muted">Active session</span>
                          ) : (
                            <div className="inline-flex items-center justify-end gap-2">
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => {
                                  setResetTarget(user);
                                  setResetPasswordVal("");
                                }}
                                className="inline-flex items-center rounded-full border border-line bg-white px-3 py-1.5 text-xs font-medium text-navy hover:bg-ground disabled:opacity-50"
                              >
                                Reset password
                              </button>
                              {user.isDisabled ? (
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => handleEnableUser(user)}
                                  className="inline-flex items-center gap-1.5 rounded-full border border-monsoon bg-white px-3 py-1.5 text-xs font-medium text-monsoon hover:bg-monsoon/10 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
                                >
                                  <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                                  {busy ? "Updating..." : "Enable user"}
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => {
                                    setDisableTarget(user);
                                    setDisableReason("");
                                  }}
                                  className="inline-flex items-center gap-1.5 rounded-full border border-red bg-white px-3 py-1.5 text-xs font-medium text-red hover:bg-red/10 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
                                >
                                  <UserX className="w-3.5 h-3.5" aria-hidden="true" />
                                  Disable user
                                </button>
                              )}
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile & Tablet Cards (360px - 1023px) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 lg:hidden">
            {users.map((user) => {
              const isSelf = user.id === currentAdminId;
              const busy = isPending && pendingUserId === user.id;
              const currentRoleValue = getSelectedRole(user);
              const hasRoleChange =
                isAssignableRole(user.role) && currentRoleValue !== user.role;
              const isLegacyAdminVariant =
                user.role === "ops_admin" || user.role === "super_admin";

              return (
                <article
                  key={user.id}
                  data-testid={`user-card-${user.email}`}
                  className="bg-white border border-line rounded-xl p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-medium text-sm text-navy truncate">
                        {user.displayName || user.email}
                      </p>
                      <p className="text-xs text-muted truncate">{user.email}</p>
                    </div>
                    <span
                      className={`shrink-0 inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium border ${
                        user.isDisabled
                          ? "bg-red/10 border-red/30 text-red"
                          : "bg-monsoon/10 border-monsoon/30 text-monsoon"
                      }`}
                    >
                      {user.isDisabled ? "Disabled" : "Active"}
                    </span>
                  </div>

                  <p className="text-xs text-muted">
                    Joined: {formatKolkataTimestamp(user.createdAt)}
                  </p>

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-line/70">
                    <label htmlFor={`mobile-role-select-${user.id}`} className="sr-only">
                      Role for {user.email}
                    </label>
                    <select
                      id={`mobile-role-select-${user.id}`}
                      value={currentRoleValue}
                      disabled={isSelf || busy || isLegacyAdminVariant}
                      onChange={(e) =>
                        setSelectedRoles((prev) => ({
                          ...prev,
                          [user.id]: e.target.value as AssignableUserRole
                        }))
                      }
                      className="rounded-lg border border-line bg-white px-2.5 py-1.5 text-xs font-medium text-ink disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
                    >
                      {ASSIGNABLE_USER_ROLES.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>

                    {!isLegacyAdminVariant && (
                      <button
                        type="button"
                        disabled={isSelf || busy || !hasRoleChange}
                        onClick={() => handleRoleSave(user)}
                        className="rounded-full border border-line bg-white px-3 py-1.5 text-xs font-medium text-navy hover:bg-ground disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
                      >
                        Save role
                      </button>
                    )}

                    {!isSelf &&
                      (user.isDisabled ? (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleEnableUser(user)}
                          className="rounded-full border border-monsoon bg-white px-3 py-1.5 text-xs font-medium text-monsoon hover:bg-monsoon/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
                        >
                          Enable user
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => {
                            setDisableTarget(user);
                            setDisableReason("");
                          }}
                          className="rounded-full border border-red bg-white px-3 py-1.5 text-xs font-medium text-red hover:bg-red/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
                        >
                          Disable user
                        </button>
                      ))}
                  </div>
                </article>
              );
            })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <nav
              aria-label="Users pagination"
              className="flex items-center justify-between gap-4 pt-2"
            >
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => router.push(buildPageHref(currentPage - 1, query))}
                className="inline-flex items-center gap-1 rounded-full border border-line bg-white px-3.5 py-1.5 text-xs font-medium text-ink hover:bg-ground disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                Previous
              </button>

              <span className="text-xs text-muted tabular-nums">
                Page {currentPage} of {totalPages}
              </span>

              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => router.push(buildPageHref(currentPage + 1, query))}
                className="inline-flex items-center gap-1 rounded-full border border-line bg-white px-3.5 py-1.5 text-xs font-medium text-ink hover:bg-ground disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
              >
                Next
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </nav>
          )}
        </>
      )}

      {/* Audit Log Section */}
      <section aria-label="Admin audit log" className="space-y-3 pt-4 border-t border-line">
        <div>
          <h2 className="font-display text-lg font-semibold text-navy">
            Recent role &amp; access audit log
          </h2>
          <p className="text-xs text-muted mt-0.5">
            Immutable record of who changed what and when (shown in Asia/Kolkata).
          </p>
        </div>

        {auditEntries.length === 0 ? (
          <div className="bg-white border border-line rounded-xl p-5 text-xs text-muted">
            No role or account status changes recorded yet.
          </div>
        ) : (
          <div className="bg-white border border-line rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-line bg-ground/60 text-[11px] font-semibold uppercase tracking-wider text-muted">
                    <th className="py-2.5 px-4">When (IST)</th>
                    <th className="py-2.5 px-4">Actor</th>
                    <th className="py-2.5 px-4">Action</th>
                    <th className="py-2.5 px-4">Target</th>
                    <th className="py-2.5 px-4">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line text-xs">
                  {auditEntries.map((entry) => (
                    <tr key={entry.id}>
                      <td className="py-2.5 px-4 text-muted whitespace-nowrap">
                        {formatKolkataTimestamp(entry.createdAt)}
                      </td>
                      <td className="py-2.5 px-4 text-ink font-medium">
                        {entry.actorEmail}
                      </td>
                      <td className="py-2.5 px-4 text-navy font-medium">
                        {formatActionLabel(entry.action)}
                      </td>
                      <td className="py-2.5 px-4 text-ink">
                        {entry.targetEmail}
                      </td>
                      <td className="py-2.5 px-4 text-muted">
                        {entry.summary}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
