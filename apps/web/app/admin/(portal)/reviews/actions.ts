"use server";

import { revalidatePath } from "next/cache";
import { requireAdminPortalUser, requireFullAdmin } from "../../../../lib/auth";
import { getSupabaseServiceClient } from "../../../../lib/supabase-admin";
import { reviewModerationSchema } from "../../../../lib/validations/c12b";
import { recordAdminAuditLog } from "../../../../lib/audit";
import type { ActionFeedback } from "../destinations/actions";

export async function moderateReviewAction(input: {
  reviewId: string;
  decision: "published" | "rejected";
  reason?: string | null;
}): Promise<ActionFeedback> {
  const session = await requireAdminPortalUser();

  const parsed = reviewModerationSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid review moderation input."
    };
  }

  const { reviewId, decision, reason } = parsed.data;
  const service = getSupabaseServiceClient();

  try {
    const { data: existing, error: fetchErr } = await service
      .from("reviews")
      .select("id, place_id, status")
      .eq("id", reviewId)
      .maybeSingle();

    if (fetchErr || !existing) {
      return { ok: false, error: fetchErr?.message ?? "Review not found." };
    }

    // Staff may never edit rating, title, body, or visited_on (also enforced by DB trigger)
    const { error: updateErr } = await service
      .from("reviews")
      .update({
        status: decision,
        moderated_by: session.userId,
        moderated_at: new Date().toISOString(),
        rejection_reason: decision === "rejected" ? reason ?? null : null
      })
      .eq("id", reviewId);

    if (updateErr) {
      return { ok: false, error: updateErr.message };
    }

    await recordAdminAuditLog({
      actorUserId: session.userId,
      action: decision === "published" ? "review_published" : "review_rejected",
      entityType: "review",
      entityId: reviewId,
      details: {
        previousStatus: existing.status,
        newStatus: decision,
        placeId: existing.place_id,
        reason: decision === "rejected" ? reason ?? null : null
      }
    });

    revalidatePath("/admin/reviews");
    return {
      ok: true,
      message: decision === "published" ? "Review published." : "Review rejected."
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to moderate review."
    };
  }
}

export async function deleteReviewAction(reviewId: string): Promise<ActionFeedback> {
  const session = await requireFullAdmin();

  if (!reviewId) {
    return { ok: false, error: "Review ID is required." };
  }

  const service = getSupabaseServiceClient();

  try {
    const { data: existing, error: fetchErr } = await service
      .from("reviews")
      .select("id, place_id, status")
      .eq("id", reviewId)
      .maybeSingle();

    if (fetchErr || !existing) {
      return { ok: false, error: fetchErr?.message ?? "Review not found." };
    }

    const { error: deleteErr } = await service.from("reviews").delete().eq("id", reviewId);
    if (deleteErr) {
      return { ok: false, error: deleteErr.message };
    }

    await recordAdminAuditLog({
      actorUserId: session.userId,
      action: "review_deleted",
      entityType: "review",
      entityId: reviewId,
      details: {
        placeId: existing.place_id,
        previousStatus: existing.status
      }
    });

    revalidatePath("/admin/reviews");
    return { ok: true, message: "Review deleted permanently." };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to delete review."
    };
  }
}
