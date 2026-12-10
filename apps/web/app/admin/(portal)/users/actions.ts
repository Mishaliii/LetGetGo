"use server";

import { revalidatePath } from "next/cache";
import { requireFullAdmin } from "../../../../lib/auth";
import { getSupabaseServiceClient } from "../../../../lib/supabase-admin";
import {
  createSupplierSchema,
  resetUserPasswordSchema,
  toggleUserDisabledSchema,
  updateUserRoleSchema,
  type AssignableUserRole
} from "../../../../lib/validations/users";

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

export async function createSupplierAccountAction(input: {
  name: string;
  email: string;
  mode: "password" | "invite";
  temporaryPassword?: string;
}): Promise<UserMutationResult> {
  const session = await requireFullAdmin();

  const parsed = createSupplierSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid supplier details."
    };
  }

  const { name, email, mode, temporaryPassword } = parsed.data;

  try {
    const service = getSupabaseServiceClient();
    let userId: string | null = null;

    if (mode === "invite") {
      const { data, error } = await service.auth.admin.inviteUserByEmail(email, {
        data: { display_name: name }
      });
      if (error || !data.user) {
        return { ok: false, error: error?.message ?? "Failed to send supplier invite." };
      }
      userId = data.user.id;
    } else {
      const { data, error } = await service.auth.admin.createUser({
        email,
        password: temporaryPassword,
        email_confirm: true,
        user_metadata: { display_name: name }
      });
      if (error || !data.user) {
        return { ok: false, error: error?.message ?? "Failed to create supplier account." };
      }
      userId = data.user.id;
    }

    const { error: profileErr } = await service.from("profiles").upsert(
      { user_id: userId, display_name: name, is_disabled: false },
      { onConflict: "user_id" }
    );
    if (profileErr) {
      return { ok: false, error: profileErr.message };
    }

    const { error: roleErr } = await service
      .from("user_roles")
      .upsert({ user_id: userId, role: "supplier" });
    if (roleErr) {
      return { ok: false, error: roleErr.message };
    }

    await service.from("admin_audit_logs").insert({
      actor_user_id: session.userId,
      action: "role_changed",
      target_user_id: userId,
      details: { previous_role: "none", next_role: "supplier", created_supplier: true }
    });

    revalidatePath("/admin/users");
    revalidatePath("/admin");

    return {
      ok: true,
      message:
        mode === "invite"
          ? `Invited supplier ${email}.`
          : `Created supplier account for ${email}.`
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to create supplier."
    };
  }
}

export async function resetUserPasswordAction(input: {
  targetUserId: string;
  newPassword: string;
}): Promise<UserMutationResult> {
  const session = await requireFullAdmin();

  const parsed = resetUserPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid password reset input."
    };
  }

  try {
    const service = getSupabaseServiceClient();
    const { error } = await service.auth.admin.updateUserById(parsed.data.targetUserId, {
      password: parsed.data.newPassword
    });
    if (error) {
      return { ok: false, error: error.message };
    }

    await service.from("admin_audit_logs").insert({
      actor_user_id: session.userId,
      action: "role_changed",
      target_user_id: parsed.data.targetUserId,
      details: { password_reset: true }
    });

    revalidatePath("/admin/users");
    return { ok: true, message: "Password updated for user." };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to reset password."
    };
  }
}
