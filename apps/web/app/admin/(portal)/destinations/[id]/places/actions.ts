"use server";

import { revalidatePath } from "next/cache";
import { requireAdminPortalUser, requireFullAdmin } from "../../../../../../lib/auth";
import { getSupabaseServiceClient } from "../../../../../../lib/supabase-admin";
import { parseSignatureDishes, placeFormSchema } from "../../../../../../lib/validations/c12b";
import { recordAdminAuditLog } from "../../../../../../lib/audit";
import type { ActionFeedback } from "../../actions";

export async function savePlaceAction(input: {
  id?: string;
  destination_id: string;
  place_type: "attraction" | "food_spot";
  name: string;
  slug: string;
  name_ml?: string | null;
  area?: string | null;
  description?: string | null;
  description_ml?: string | null;
  lat: string | number;
  lng: string | number;
  source_note?: string | null;
  cuisine?: string | null;
  signature_dishes_text?: string | null;
  price_band?: string | null;
  opening_hours?: string | null;
  opening_hours_verified_at?: string | null;
  editors_pick?: boolean;
  status: "draft" | "published";
}): Promise<ActionFeedback> {
  const session = await requireAdminPortalUser();

  const parsed = placeFormSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid place fields."
    };
  }

  const data = parsed.data;
  const service = getSupabaseServiceClient();
  const isFood = data.place_type === "food_spot";
  const verifiedAtIso = data.opening_hours_verified_at
    ? new Date(data.opening_hours_verified_at).toISOString()
    : null;

  try {
    const payload = {
      destination_id: data.destination_id,
      place_type: data.place_type,
      category: isFood ? "food" : "attraction",
      name: data.name,
      slug: data.slug,
      name_ml: data.name_ml,
      area: data.area,
      description: data.description,
      description_ml: data.description_ml,
      lat: data.lat,
      lng: data.lng,
      source_note: data.source_note,
      cuisine: isFood ? data.cuisine : null,
      signature_dishes: isFood ? parseSignatureDishes(data.signature_dishes_text) : null,
      price_band: isFood ? data.price_band : null,
      opening_hours: data.opening_hours,
      opening_hours_verified: Boolean(data.opening_hours && verifiedAtIso),
      opening_hours_verified_at: data.opening_hours ? verifiedAtIso : null,
      editors_pick: data.editors_pick,
      status: data.status
    };

    if (data.id) {
      const { error } = await service.from("places").update(payload).eq("id", data.id);
      if (error) {
        return { ok: false, error: error.message };
      }

      await recordAdminAuditLog({
        actorUserId: session.userId,
        action: "place_updated",
        entityType: "place",
        entityId: data.id,
        details: { slug: data.slug, place_type: data.place_type, status: data.status }
      });

      revalidatePath(`/admin/destinations/${data.destination_id}/places`);
      revalidatePath("/admin/destinations");
      return { ok: true, message: `Updated place "${data.name}".` };
    }

    const { data: inserted, error } = await service
      .from("places")
      .insert(payload)
      .select("id")
      .single();

    if (error || !inserted) {
      return { ok: false, error: error?.message ?? "Failed to create place." };
    }

    await recordAdminAuditLog({
      actorUserId: session.userId,
      action: "place_created",
      entityType: "place",
      entityId: inserted.id,
      details: {
        destination_id: data.destination_id,
        slug: data.slug,
        place_type: data.place_type,
        status: data.status
      }
    });

    revalidatePath(`/admin/destinations/${data.destination_id}/places`);
    revalidatePath("/admin/destinations");
    return { ok: true, message: `Created place "${data.name}".` };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to save place."
    };
  }
}

export async function togglePlacePublishAction(
  id: string,
  destinationId: string,
  publish: boolean
): Promise<ActionFeedback> {
  const session = await requireAdminPortalUser();
  const nextStatus = publish ? "published" : "draft";

  try {
    const service = getSupabaseServiceClient();
    const { error } = await service
      .from("places")
      .update({ status: nextStatus })
      .eq("id", id);

    if (error) {
      return { ok: false, error: error.message };
    }

    await recordAdminAuditLog({
      actorUserId: session.userId,
      action: publish ? "place_published" : "place_unpublished",
      entityType: "place",
      entityId: id,
      details: { destination_id: destinationId, status: nextStatus }
    });

    revalidatePath(`/admin/destinations/${destinationId}/places`);
    return { ok: true, message: publish ? "Place published." : "Place moved to draft." };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to update place status."
    };
  }
}

export async function deletePlaceAction(
  id: string,
  destinationId: string
): Promise<ActionFeedback> {
  const session = await requireFullAdmin();

  try {
    const service = getSupabaseServiceClient();
    const { data: existing } = await service
      .from("places")
      .select("slug, name")
      .eq("id", id)
      .maybeSingle();

    const { error } = await service.from("places").delete().eq("id", id);
    if (error) {
      return { ok: false, error: error.message };
    }

    await recordAdminAuditLog({
      actorUserId: session.userId,
      action: "place_deleted",
      entityType: "place",
      entityId: id,
      details: {
        destination_id: destinationId,
        slug: existing?.slug ?? id,
        name: existing?.name ?? null
      }
    });

    revalidatePath(`/admin/destinations/${destinationId}/places`);
    revalidatePath("/admin/destinations");
    return { ok: true, message: "Place deleted." };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to delete place."
    };
  }
}
