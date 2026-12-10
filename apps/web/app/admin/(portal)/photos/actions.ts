"use server";

import { revalidatePath } from "next/cache";
import { requireAdminPortalUser, requireFullAdmin } from "../../../../lib/auth";
import { getSupabaseServiceClient } from "../../../../lib/supabase-admin";
import { mediaModerationSchema } from "../../../../lib/validations/c12b";
import { recordAdminAuditLog } from "../../../../lib/audit";
import type { ActionFeedback } from "../destinations/actions";

async function moveStorageObject(
  fromBucket: "place-media-pending" | "place-media",
  toBucket: "place-media-pending" | "place-media",
  storagePath: string
): Promise<void> {
  const service = getSupabaseServiceClient();
  const { data: downloaded, error: dlErr } = await service.storage
    .from(fromBucket)
    .download(storagePath);

  if (dlErr || !downloaded) {
    // Object might already reside in target bucket (e.g., seeded legacy rows)
    const { data: alreadyInTarget } = await service.storage
      .from(toBucket)
      .createSignedUrl(storagePath, 60);
    if (alreadyInTarget) {
      return;
    }
    throw new Error(dlErr?.message ?? `Source file not found in ${fromBucket}.`);
  }

  const bytes = Buffer.from(await downloaded.arrayBuffer());
  const contentType = downloaded.type || "image/jpeg";

  const { error: upErr } = await service.storage
    .from(toBucket)
    .upload(storagePath, bytes, { contentType, upsert: true });

  if (upErr) {
    throw new Error(`Failed copying photo to ${toBucket}: ${upErr.message}`);
  }

  await service.storage.from(fromBucket).remove([storagePath]);
}

export async function moderatePhotoAction(input: {
  mediaId: string;
  decision: "published" | "rejected" | "taken_down";
  reason?: string | null;
}): Promise<ActionFeedback> {
  const session = await requireAdminPortalUser();

  const parsed = mediaModerationSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid moderation input."
    };
  }

  const { mediaId, decision, reason } = parsed.data;
  const service = getSupabaseServiceClient();

  try {
    const { data: row, error: fetchErr } = await service
      .from("place_media")
      .select("id, storage_path, status")
      .eq("id", mediaId)
      .maybeSingle();

    if (fetchErr || !row) {
      return { ok: false, error: fetchErr?.message ?? "Photo record not found." };
    }

    if (decision === "published") {
      await moveStorageObject("place-media-pending", "place-media", row.storage_path);
    } else {
      // Unpublish / takedown at once: move any public copy back to pending and remove public object
      await moveStorageObject("place-media", "place-media-pending", row.storage_path).catch(
        async () => {
          await service.storage.from("place-media").remove([row.storage_path]);
        }
      );
    }

    const { error: updateErr } = await service
      .from("place_media")
      .update({
        status: decision,
        moderated_by: session.userId,
        moderated_at: new Date().toISOString(),
        rejection_reason: decision === "published" ? null : reason
      })
      .eq("id", mediaId);

    if (updateErr) {
      return { ok: false, error: updateErr.message };
    }

    const auditAction =
      decision === "published"
        ? "media_published"
        : decision === "taken_down"
          ? "media_taken_down"
          : "media_rejected";

    await recordAdminAuditLog({
      actorUserId: session.userId,
      action: auditAction,
      entityType: "place_media",
      entityId: mediaId,
      details: {
        previous_status: row.status,
        next_status: decision,
        reason: reason ?? null
      }
    });

    revalidatePath("/admin/photos");
    revalidatePath("/admin/destinations");
    return {
      ok: true,
      message:
        decision === "published"
          ? "Photo published."
          : decision === "taken_down"
            ? "Photo taken down and unpublished immediately."
            : "Photo rejected."
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Photo moderation failed."
    };
  }
}

export async function deletePhotoAction(mediaId: string): Promise<ActionFeedback> {
  const session = await requireFullAdmin();

  try {
    const service = getSupabaseServiceClient();
    const { data: row } = await service
      .from("place_media")
      .select("id, storage_path")
      .eq("id", mediaId)
      .maybeSingle();

    if (!row) {
      return { ok: false, error: "Photo record not found." };
    }

    await Promise.all([
      service.storage.from("place-media").remove([row.storage_path]),
      service.storage.from("place-media-pending").remove([row.storage_path])
    ]);

    const { error } = await service.from("place_media").delete().eq("id", mediaId);
    if (error) {
      return { ok: false, error: error.message };
    }

    await recordAdminAuditLog({
      actorUserId: session.userId,
      action: "media_deleted",
      entityType: "place_media",
      entityId: mediaId,
      details: { storage_path: row.storage_path }
    });

    revalidatePath("/admin/photos");
    return { ok: true, message: "Photo deleted." };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to delete photo."
    };
  }
}
