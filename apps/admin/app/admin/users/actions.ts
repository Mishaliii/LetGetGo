"use server";

import { revalidatePath } from "next/cache";
import { requireFullAdmin } from "../../../lib/auth";
import { getSupabaseServiceClient } from "../../../lib/supabase-admin";
import {
  toggleUserDisabledSchema,
  updateUserRoleSchema,
  type AssignableUserRole
} from "../../../lib/validations/users";

export interface UserMutationResult {
  ok: boolean;
  message?: string;
  error?: string;
}

export async function updateUserRoleAction(input: {
  targetUserId: string;
  nextRole: AssignableUserRole;
}): Promise<UserMutationResult> {
  const session = await requireFullAdmin();

  const parsed = updateUserRoleSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid role update request."
    };
  }

  const { targetUserId, nextRole } = parsed.data;

  if (targetUserId === session.userId && nextRole !== "admin") {
    return {
      ok: false,
      error: "You cannot remove your own admin role."
    };
  }

  try {
    const service = getSupabaseServiceClient();

    const { data: existingRows, error: fetchRoleErr } = await service
      .from("user_roles")
      .select("role")
      .eq("user_id", targetUserId);

    if (fetchRoleErr) {
      return { ok: false, error: fetchRoleErr.message };
    }

    const previousRole = existingRows?.[0]?.role ?? "customer";
    if (existingRows && existingRows.length === 1 && previousRole === nextRole) {
      return {
        ok: true,
        message: `Role is already set to ${nextRole}.`
      };
    }

    if (!existingRows || existingRows.length === 0) {
      const { error: insertErr } = await service.from("user_roles").insert({
        user_id: targetUserId,
        role: nextRole
      });
      if (insertErr) {
        return { ok: false, error: insertErr.message };
      }
    } else {
      const { error: updateErr } = await service
        .from("user_roles")
        .update({ role: nextRole })
        .eq("user_id", targetUserId)
        .eq("role", existingRows[0]!.role);
      if (updateErr) {
        return { ok: false, error: updateErr.message };
      }

      if (existingRows.length > 1) {
        await service
          .from("user_roles")
          .delete()
          .eq("user_id", targetUserId)
          .neq("role", nextRole);
      }
    }

    const { error: auditErr } = await service.from("admin_audit_logs").insert({
      actor_user_id: session.userId,
      action: "role_changed",
      target_user_id: targetUserId,
      details: {
        previous_role: previousRole,
        next_role: nextRole
      }
    });

    if (auditErr) {
      return {
        ok: false,
        error: `Role updated, but failed to write audit log: ${auditErr.message}`
      };
    }

    revalidatePath("/admin/users");
    revalidatePath("/admin");

    return {
      ok: true,
      message: `Updated role from ${previousRole} to ${nextRole}.`
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to update user role."
    };
  }
}

export async function toggleUserDisabledAction(input: {
  targetUserId: string;
  disable: boolean;
  reason?: string;
}): Promise<UserMutationResult> {
  const session = await requireFullAdmin();

  const parsed = toggleUserDisabledSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid account status request."
    };
  }

  const { targetUserId, disable, reason } = parsed.data;

  if (targetUserId === session.userId) {
    return {
      ok: false,
      error: "You cannot disable your own active administrator account."
    };
  }

  try {
    const service = getSupabaseServiceClient();
    const trimmedReason = reason?.trim() || null;

    const { error: banErr } = await service.auth.admin.updateUserById(targetUserId, {
      ban_duration: disable ? "876000h" : "none"
    });

    if (banErr) {
      return { ok: false, error: `Auth update failed: ${banErr.message}` };
    }

    const { error: profileErr } = await service.from("profiles").upsert(
      {
        user_id: targetUserId,
        is_disabled: disable,
        disabled_at: disable ? new Date().toISOString() : null,
        disabled_by: disable ? session.userId : null,
        disabled_reason: disable ? trimmedReason : null
      },
      { onConflict: "user_id" }
    );

    if (profileErr) {
      return { ok: false, error: profileErr.message };
    }

    const { error: auditErr } = await service.from("admin_audit_logs").insert({
      actor_user_id: session.userId,
      action: disable ? "user_disabled" : "user_enabled",
      target_user_id: targetUserId,
      details: trimmedReason ? { reason: trimmedReason } : {}
    });

    if (auditErr) {
      return {
        ok: false,
        error: `Account status changed, but failed to write audit log: ${auditErr.message}`
      };
    }

    revalidatePath("/admin/users");
    revalidatePath("/admin");

    return {
      ok: true,
      message: disable ? "User account disabled." : "User account enabled."
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to update user status."
    };
  }
}
