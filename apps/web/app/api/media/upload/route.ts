import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { getAdminPortalUser } from "../../../../lib/auth";
import { getSupabaseServiceClient } from "../../../../lib/supabase-admin";
import { stripPhotoExifAndValidate } from "../../../../lib/media-strip";
import { photoUploadMetaSchema } from "../../../../lib/validations/c12b";
import { recordAdminAuditLog } from "../../../../lib/audit";

export async function POST(request: Request) {
  const session = await getAdminPortalUser();
  if (!session) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized: admin or editor sign-in required." },
      { status: 401 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { ok: false, error: "Please attach a jpg, png, or webp image file." },
        { status: 400 }
      );
    }

    const parsedMeta = photoUploadMetaSchema.safeParse({
      targetType: formData.get("targetType"),
      targetId: formData.get("targetId"),
      alt_text: formData.get("alt_text"),
      caption: formData.get("caption") ?? "",
      caption_ml: formData.get("caption_ml") ?? "",
      rights_confirmed: formData.get("rights_confirmed") === "true",
      is_own_photo: formData.get("is_own_photo") !== "false",
      photographer_credit: formData.get("photographer_credit") ?? "",
      source_url: formData.get("source_url") ?? "",
      licence_reference: formData.get("licence_reference") ?? ""
    });

    if (!parsedMeta.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsedMeta.error.issues[0]?.message ?? "Invalid photo metadata."
        },
        { status: 400 }
      );
    }

    const rawBytes = Buffer.from(await file.arrayBuffer());
    const sanitized = await stripPhotoExifAndValidate(rawBytes);

    const meta = parsedMeta.data;
    const storagePath = `${session.userId}/${meta.targetType}-${meta.targetId}/${randomUUID()}.${sanitized.ext}`;

    const service = getSupabaseServiceClient();

    const { error: uploadErr } = await service.storage
      .from("place-media-pending")
      .upload(storagePath, sanitized.buffer, {
        contentType: sanitized.contentType,
        upsert: false
      });

    if (uploadErr) {
      return NextResponse.json(
        { ok: false, error: `Storage upload failed: ${uploadErr.message}` },
        { status: 500 }
      );
    }

    const { data: inserted, error: insertErr } = await service
      .from("place_media")
      .insert({
        destination_id: meta.targetType === "destination" ? meta.targetId : null,
        place_id: meta.targetType === "place" ? meta.targetId : null,
        storage_path: storagePath,
        kind: "photo",
        alt_text: meta.alt_text,
        caption: meta.caption,
        caption_ml: meta.caption_ml,
        uploader_id: session.userId,
        is_editorial: true,
        is_own_photo: meta.is_own_photo,
        rights_confirmed: meta.rights_confirmed,
        exif_stripped: true,
        file_size_bytes: sanitized.sizeBytes,
        status: "pending",
        photographer_credit: meta.is_own_photo ? meta.photographer_credit : meta.photographer_credit,
        source_url: meta.is_own_photo ? meta.source_url : meta.source_url,
        licence_reference: meta.is_own_photo ? meta.licence_reference : meta.licence_reference
      })
      .select("id, status, storage_path")
      .single();

    if (insertErr || !inserted) {
      await service.storage.from("place-media-pending").remove([storagePath]);
      return NextResponse.json(
        { ok: false, error: insertErr?.message ?? "Could not save media record." },
        { status: 500 }
      );
    }

    await recordAdminAuditLog({
      actorUserId: session.userId,
      action: "media_uploaded",
      entityType: "place_media",
      entityId: inserted.id,
      details: {
        target_type: meta.targetType,
        target_id: meta.targetId,
        size_bytes: sanitized.sizeBytes,
        exif_stripped: true,
        status: "pending"
      }
    });

    revalidatePath("/admin/photos");
    revalidatePath("/admin/destinations");

    return NextResponse.json(
      {
        ok: true,
        mediaId: inserted.id,
        status: inserted.status
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Failed to process photo upload."
      },
      { status: 400 }
    );
  }
}
