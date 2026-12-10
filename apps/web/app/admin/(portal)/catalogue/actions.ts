"use server";

import { revalidatePath } from "next/cache";
import { getAdminServerClient, requireOpsAdmin } from "../../../../lib/auth";
import type { Database } from "@letgetgo/db";
import {
  destinationSchema,
  destinationStatusSchema,
  placeSchema,
  placeStatusSchema,
  placeMediaSchema
} from "../../../../lib/validations/catalogue";

type DestinationInsert = Database["public"]["Tables"]["destinations"]["Insert"];
type PlaceInsert = Database["public"]["Tables"]["places"]["Insert"];
type PlaceMediaInsert = Database["public"]["Tables"]["place_media"]["Insert"];

export async function createDestinationAction(_prevState: unknown, formData: FormData) {
  try {
    await requireOpsAdmin();
    const rawData = {
      name: formData.get("name"),
      slug: formData.get("slug"),
      district: formData.get("district"),
      tagline: formData.get("tagline") || null,
      description: formData.get("description") || null,
      hero_image_url: formData.get("hero_image_url") || null,
      status: formData.get("status") || "draft"
    };

    const parsed = destinationSchema.parse(rawData);
    const supabase = await getAdminServerClient();

    const insertPayload: DestinationInsert = {
      name: parsed.name,
      slug: parsed.slug,
      district: parsed.district,
      tagline: parsed.tagline,
      description: parsed.description,
      hero_image_url: parsed.hero_image_url,
      status: parsed.status,
      published_at: parsed.status === "published" ? new Date().toISOString() : null
    };

    const { error } = await supabase.from("destinations").insert(insertPayload);

    if (error) {
      return { success: false, error: error.message };
    }

    revalidatePath("/admin/catalogue");
    return { success: true, error: null };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to create destination"
    };
  }
}

export async function updateDestinationStatusAction(id: string, status: "draft" | "published" | "archived") {
  try {
    await requireOpsAdmin();
    const parsed = destinationStatusSchema.parse({ id, status });
    const supabase = await getAdminServerClient();

    const { error } = await supabase
      .from("destinations")
      .update({
        status: parsed.status,
        published_at: parsed.status === "published" ? new Date().toISOString() : null
      })
      .eq("id", parsed.id);

    if (error) {
      return { success: false, error: error.message };
    }

    revalidatePath("/admin/catalogue");
    return { success: true, error: null };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to update destination status"
    };
  }
}

export async function createPlaceAction(_prevState: unknown, formData: FormData) {
  try {
    await requireOpsAdmin();
    const rawData = {
      destination_id: formData.get("destination_id"),
      name: formData.get("name"),
      slug: formData.get("slug"),
      category: formData.get("category"),
      lat: formData.get("lat"),
      lng: formData.get("lng"),
      address: formData.get("address") || null,
      description: formData.get("description") || null,
      status: formData.get("status") || "draft",
      source_reference: formData.get("source_reference"),
      fact_checked_at: formData.get("fact_checked") === "on" ? new Date().toISOString() : null
    };

    const parsed = placeSchema.parse(rawData);
    const supabase = await getAdminServerClient();

    const insertPayload: PlaceInsert = {
      destination_id: parsed.destination_id,
      name: parsed.name,
      slug: parsed.slug,
      category: parsed.category,
      lat: parsed.lat,
      lng: parsed.lng,
      address: parsed.address,
      description: parsed.description,
      status: parsed.status,
      source_reference: parsed.source_reference,
      fact_checked_at: parsed.fact_checked_at
    };

    const { error } = await supabase.from("places").insert(insertPayload);

    if (error) {
      return { success: false, error: error.message };
    }

    revalidatePath("/admin/catalogue");
    return { success: true, error: null };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to create place"
    };
  }
}

export async function updatePlaceStatusAction(id: string, status: "draft" | "published" | "archived") {
  try {
    await requireOpsAdmin();
    const parsed = placeStatusSchema.parse({ id, status });
    const supabase = await getAdminServerClient();

    const { error } = await supabase
      .from("places")
      .update({ status: parsed.status })
      .eq("id", parsed.id);

    if (error) {
      return { success: false, error: error.message };
    }

    revalidatePath("/admin/catalogue");
    return { success: true, error: null };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to update place status"
    };
  }
}

export async function addPlaceMediaAction(_prevState: unknown, formData: FormData) {
  try {
    await requireOpsAdmin();
    const rawData = {
      place_id: formData.get("place_id"),
      storage_path: formData.get("storage_path"),
      caption: formData.get("caption") || null,
      is_primary: formData.get("is_primary") === "on",
      sort_order: formData.get("sort_order") || 0,
      photographer_credit: formData.get("photographer_credit"),
      licence_reference: formData.get("licence_reference")
    };

    const parsed = placeMediaSchema.parse(rawData);
    const supabase = await getAdminServerClient();

    const insertPayload: PlaceMediaInsert = {
      place_id: parsed.place_id,
      storage_path: parsed.storage_path,
      caption: parsed.caption,
      is_primary: parsed.is_primary,
      sort_order: parsed.sort_order,
      photographer_credit: parsed.photographer_credit,
      licence_reference: parsed.licence_reference
    };

    const { error } = await supabase.from("place_media").insert(insertPayload);

    if (error) {
      return { success: false, error: error.message };
    }

    revalidatePath("/admin/catalogue");
    return { success: true, error: null };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to add place media"
    };
  }
}
