"use server";

import { z } from "zod";
import { getWebSupabaseClient } from "./catalogue";

const updateProfileSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, "Display name must be at least 2 characters.")
    .max(60, "Display name cannot exceed 60 characters."),
  phoneE164: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || /^\+[1-9][0-9]{7,14}$/.test(val),
      "Enter a valid E.164 phone number starting with + and country code, or leave empty."
    ),
  locale: z.enum(["en", "ml"])
});

export interface UpdateProfileResult {
  success: boolean;
  error?: string;
}

/**
 * Updates the authenticated user's own profile in `profiles` (RLS enforced) and Auth metadata.
 */
export async function updateAccountProfileAction(input: {
  displayName: string;
  phoneE164: string;
  locale: string;
}): Promise<UpdateProfileResult> {
  const parsed = updateProfileSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Please check your profile details."
    };
  }

  try {
    const supabase = await getWebSupabaseClient();
    const {
      data: { user },
      error: authError
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: "Please sign in to save your profile." };
    }

    const { error: upsertError } = await supabase.from("profiles").upsert(
      {
        user_id: user.id,
        display_name: parsed.data.displayName,
        phone_e164: parsed.data.phoneE164 || null,
        locale: parsed.data.locale
      },
      { onConflict: "user_id" }
    );

    if (upsertError) {
      return { success: false, error: upsertError.message };
    }

    await supabase.auth.updateUser({
      data: { display_name: parsed.data.displayName }
    });

    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Could not save profile preferences."
    };
  }
}
