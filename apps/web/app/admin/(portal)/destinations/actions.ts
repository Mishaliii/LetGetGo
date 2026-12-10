"use server";

import { revalidatePath } from "next/cache";
import { requireAdminPortalUser, requireFullAdmin } from "../../../../lib/auth";
import { getSupabaseServiceClient } from "../../../../lib/supabase-admin";
import { destinationFormSchema } from "../../../../lib/validations/c12b";
import { recordAdminAuditLog } from "../../../../lib/audit";

export interface ActionFeedback {
  ok: boolean;
  message?: string;
  error?: string;
}

export async function saveDestinationAction(input: {
  id?: string;
  name: string;
  slug: string;
  name_ml?: string | null;
  district: string;
  description?: string | null;
  description_ml?: string | null;
  lat?: string | number | null;
  lng?: string | number | null;
  status: "draft" | "published";
}): Promise<ActionFeedback> {
  const session = await requireAdminPortalUser();

  const parsed = destinationFormSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid destination fields."
    };
  }

  const data = parsed.data;
  const service = getSupabaseServiceClient();

  try {
    if (data.id) {
      const { error } = await service
        .from("destinations")
        .update({
          name: data.name,
          slug: data.slug,
          name_ml: data.name_ml,
          district: data.district,
          description: data.description,
          description_ml: data.description_ml,
          lat: data.lat,
          lng: data.lng,
          status: data.status,
          published_at: data.status === "published" ? new Date().toISOString() : null
        })
        .eq("id", data.id);

      if (error) {
        return { ok: false, error: error.message };
      }

      await recordAdminAuditLog({
        actorUserId: session.userId,
        action: "destination_updated",
        entityType: "destination",
        entityId: data.id,
        details: { slug: data.slug, status: data.status }
      });

      revalidatePath("/admin/destinations");
      revalidatePath("/admin");
      return { ok: true, message: `Updated destination "${data.name}".` };
    }

    const { data: inserted, error } = await service
      .from("destinations")
      .insert({
        name: data.name,
        slug: data.slug,
        name_ml: data.name_ml,
        district: data.district,
        description: data.description,
        description_ml: data.description_ml,
        lat: data.lat,
        lng: data.lng,
        status: data.status,
        published_at: data.status === "published" ? new Date().toISOString() : null
      })
      .select("id")
      .single();

    if (error || !inserted) {
      return { ok: false, error: error?.message ?? "Failed to create destination." };
    }

    await recordAdminAuditLog({
      actorUserId: session.userId,
      action: "destination_created",
      entityType: "destination",
      entityId: inserted.id,
      details: { slug: data.slug, status: data.status }
    });

    revalidatePath("/admin/destinations");
    revalidatePath("/admin");
    return { ok: true, message: `Created destination "${data.name}".` };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to save destination."
    };
  }
}

export async function toggleDestinationPublishAction(
  id: string,
  publish: boolean
): Promise<ActionFeedback> {
  const session = await requireAdminPortalUser();
  const nextStatus = publish ? "published" : "draft";

  try {
    const service = getSupabaseServiceClient();
    const { error } = await service
      .from("destinations")
      .update({
        status: nextStatus,
        published_at: publish ? new Date().toISOString() : null
      })
      .eq("id", id);

    if (error) {
      return { ok: false, error: error.message };
    }

    await recordAdminAuditLog({
      actorUserId: session.userId,
      action: publish ? "destination_published" : "destination_unpublished",
      entityType: "destination",
      entityId: id,
      details: { status: nextStatus }
    });

    revalidatePath("/admin/destinations");
    revalidatePath("/admin");
    return {
      ok: true,
      message: publish ? "Destination published." : "Destination moved to draft."
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to update destination status."
    };
  }
}

export async function deleteDestinationAction(id: string): Promise<ActionFeedback> {
  const session = await requireFullAdmin();

  try {
    const service = getSupabaseServiceClient();
    const { data: existing } = await service
      .from("destinations")
      .select("slug, name")
      .eq("id", id)
      .maybeSingle();

    const { error } = await service.from("destinations").delete().eq("id", id);
    if (error) {
      return { ok: false, error: error.message };
    }

    await recordAdminAuditLog({
      actorUserId: session.userId,
      action: "destination_deleted",
      entityType: "destination",
      entityId: id,
      details: { slug: existing?.slug ?? id, name: existing?.name ?? null }
    });

    revalidatePath("/admin/destinations");
    revalidatePath("/admin");
    return { ok: true, message: "Destination deleted." };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to delete destination."
    };
  }
}
