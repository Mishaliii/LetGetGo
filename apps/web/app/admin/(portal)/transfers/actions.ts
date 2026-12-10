"use server";

import { revalidatePath } from "next/cache";
import { getAdminServerClient, requireOpsAdmin } from "../../../../lib/auth";
import type { Database } from "@letgetgo/db";
import { routeSchema, transferPriceSchema } from "../../../../lib/validations/transfers";

type RouteInsert = Database["public"]["Tables"]["transfer_routes"]["Insert"];
type PriceInsert = Database["public"]["Tables"]["transfer_prices"]["Insert"];

export async function createRouteAction(_prevState: unknown, formData: FormData) {
  try {
    await requireOpsAdmin();
    const rawData = {
      slug: formData.get("slug"),
      origin_name: formData.get("origin_name"),
      destination_name: formData.get("destination_name"),
      origin_lat: formData.get("origin_lat"),
      origin_lng: formData.get("origin_lng"),
      dest_lat: formData.get("dest_lat"),
      dest_lng: formData.get("dest_lng"),
      distance_km: formData.get("distance_km"),
      typical_duration_minutes: formData.get("typical_duration_minutes"),
      published: formData.get("published") === "on",
      status: formData.get("status") || "draft"
    };

    const parsed = routeSchema.parse(rawData);
    const supabase = await getAdminServerClient();

    const insertPayload: RouteInsert = {
      slug: parsed.slug,
      origin_name: parsed.origin_name,
      destination_name: parsed.destination_name,
      origin_lat: parsed.origin_lat,
      origin_lng: parsed.origin_lng,
      dest_lat: parsed.dest_lat,
      dest_lng: parsed.dest_lng,
      distance_km: parsed.distance_km,
      typical_duration_minutes: parsed.typical_duration_minutes,
      published: parsed.published,
      status: parsed.status
    };

    const { error } = await supabase.from("transfer_routes").insert(insertPayload);

    if (error) {
      return { success: false, error: error.message };
    }

    revalidatePath("/admin/transfers");
    return { success: true, error: null };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to create route"
    };
  }
}

export async function toggleRoutePublishAction(id: string, published: boolean) {
  try {
    await requireOpsAdmin();
    const supabase = await getAdminServerClient();

    const { error } = await supabase
      .from("transfer_routes")
      .update({
        published,
        status: published ? "published" : "draft"
      })
      .eq("id", id);

    if (error) {
      return { success: false, error: error.message };
    }

    revalidatePath("/admin/transfers");
    return { success: true, error: null };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to toggle route status"
    };
  }
}

/**
 * Creates a new version of a transfer price.
 * Deactivates and sets valid_until = NOW() on any existing active price for (route_id, vehicle_type_id).
 * Strictly guarantees that existing bookings.quoted_total_paise and bookings.price_snapshot remain immutable.
 */
export async function saveTransferPriceVersionAction(_prevState: unknown, formData: FormData) {
  try {
    await requireOpsAdmin();
    
    // Parse included/excluded items from comma-separated or newline strings
    const includedRaw = formData.get("included_items")?.toString() || "Fuel, Driver allowance, Toll charges";
    const excludedRaw = formData.get("excluded_items")?.toString() || "";

    const rawData = {
      route_id: formData.get("route_id"),
      vehicle_type_id: formData.get("vehicle_type_id"),
      base_fare_paise: formData.get("base_fare_paise"),
      night_surcharge_paise: formData.get("night_surcharge_paise") || 0,
      toll_included: formData.get("toll_included") === "on",
      included_items: includedRaw.split(",").map((s) => s.trim()).filter(Boolean),
      excluded_items: excludedRaw.split(",").map((s) => s.trim()).filter(Boolean),
      cancellation_terms: formData.get("cancellation_terms") || "Free cancellation up to 24 hours before pickup."
    };

    const parsed = transferPriceSchema.parse(rawData);
    const supabase = await getAdminServerClient();
    const nowIso = new Date().toISOString();

    // 1. Deactivate existing active prices for this route and vehicle type
    const { error: deactivateError } = await supabase
      .from("transfer_prices")
      .update({
        is_active: false,
        valid_until: nowIso
      })
      .eq("route_id", parsed.route_id)
      .eq("vehicle_type_id", parsed.vehicle_type_id)
      .eq("is_active", true);

    if (deactivateError) {
      return { success: false, error: deactivateError.message };
    }

    // 2. Insert new price version
    const insertPayload: PriceInsert = {
      route_id: parsed.route_id,
      vehicle_type_id: parsed.vehicle_type_id,
      base_fare_paise: parsed.base_fare_paise,
      night_surcharge_paise: parsed.night_surcharge_paise,
      toll_included: parsed.toll_included,
      is_active: true,
      valid_from: nowIso,
      valid_until: null,
      included_items: parsed.included_items,
      excluded_items: parsed.excluded_items,
      cancellation_terms: parsed.cancellation_terms
    };

    const { error: insertError } = await supabase.from("transfer_prices").insert(insertPayload);

    if (insertError) {
      return { success: false, error: insertError.message };
    }

    revalidatePath("/admin/transfers");
    return { success: true, error: null };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to version transfer price"
    };
  }
}
