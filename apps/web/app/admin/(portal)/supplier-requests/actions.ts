"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServiceClient } from "@letgetgo/db";
import { requireFullAdmin } from "../../../../lib/auth";

export interface SupplierRequestActionResult {
  ok: boolean;
  message: string;
}

export async function approveSupplierApplicationAction(
  applicationId: string
): Promise<SupplierRequestActionResult> {
  await requireFullAdmin();

  if (!applicationId) {
    return { ok: false, message: "Application ID is required." };
  }

  const service = createSupabaseServiceClient();
  const { data: appRow, error: fetchErr } = await service
    .from("supplier_applications")
    .select("id, user_id, status")
    .eq("id", applicationId)
    .maybeSingle();

  if (fetchErr || !appRow) {
    return { ok: false, message: fetchErr?.message || "Application not found." };
  }

  const { error: roleErr } = await service.from("user_roles").upsert(
    { user_id: appRow.user_id, role: "supplier" },
    { onConflict: "user_id,role", ignoreDuplicates: true }
  );

  if (roleErr) {
    return { ok: false, message: roleErr.message };
  }

  const { error: updateErr } = await service
    .from("supplier_applications")
    .update({ status: "approved" })
    .eq("id", applicationId);

  if (updateErr) {
    return { ok: false, message: updateErr.message };
  }

  revalidatePath("/admin/supplier-requests");
  revalidatePath("/admin/users");
  return { ok: true, message: "Supplier request approved." };
}

export async function rejectSupplierApplicationAction(
  applicationId: string
): Promise<SupplierRequestActionResult> {
  await requireFullAdmin();

  if (!applicationId) {
    return { ok: false, message: "Application ID is required." };
  }

  const service = createSupabaseServiceClient();
  const { error: updateErr } = await service
    .from("supplier_applications")
    .update({ status: "rejected" })
    .eq("id", applicationId);

  if (updateErr) {
    return { ok: false, message: updateErr.message };
  }

  revalidatePath("/admin/supplier-requests");
  return { ok: true, message: "Supplier request rejected." };
}
