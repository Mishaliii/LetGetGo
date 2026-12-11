"use server";

import { createSupabaseServiceClient } from "@letgetgo/db";
import {
  supplierApplicationSchema,
  toIndianE164,
  type SupplierApplicationInput
} from "../../../lib/validations/supplier-apply";

export interface SupplierApplyResult {
  ok: boolean;
  message: string;
}

export async function submitSupplierApplicationAction(
  input: SupplierApplicationInput
): Promise<SupplierApplyResult> {
  const parsed = supplierApplicationSchema.safeParse(input);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return { ok: false, message: firstIssue?.message || "Invalid application details." };
  }

  const { email, password, businessName, phone, type, location } = parsed.data;
  const phoneE164 = toIndianE164(phone);
  const service = createSupabaseServiceClient();

  const { data: userRes, error: createErr } = await service.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: businessName }
  });

  if (createErr || !userRes.user) {
    const msg = createErr?.message || "Could not create user account.";
    if (msg.toLowerCase().includes("already")) {
      return { ok: false, message: "An account with this email already exists." };
    }
    return { ok: false, message: msg };
  }

  const userId = userRes.user.id;

  const { error: profileErr } = await service
    .from("profiles")
    .update({
      display_name: businessName,
      phone_e164: phoneE164,
      is_disabled: false
    })
    .eq("user_id", userId);

  if (profileErr) {
    return { ok: false, message: profileErr.message };
  }

  const { error: appErr } = await service.from("supplier_applications").insert({
    user_id: userId,
    business_name: businessName,
    phone: phoneE164,
    type,
    location,
    status: "pending"
  });

  if (appErr) {
    return { ok: false, message: appErr.message };
  }

  return {
    ok: true,
    message: "Request sent. An admin will review it."
  };
}
