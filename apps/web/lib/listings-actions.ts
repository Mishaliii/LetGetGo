"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getAdminServerClient, requireFullAdmin, requireSupplierPortalUser } from "./auth";
import { getSupabaseServiceClient } from "./supabase-admin";

const CreateListingSchema = z.object({
  title: z.string().trim().min(2, "Title must be at least 2 characters").max(160),
  listingType: z.enum(["stay", "transfer", "package", "activity"]),
  destinationId: z.string().uuid().optional().or(z.literal("")),
  status: z.enum(["draft", "published"]).default("draft"),
  supplierUserId: z.string().uuid().optional().or(z.literal(""))
});

export async function createPortalListingAction(
  portal: "admin" | "supplier",
  input: z.infer<typeof CreateListingSchema>
): Promise<{ ok: boolean; error?: string }> {
  const parsed = CreateListingSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || "Invalid listing input." };
  }

  if (portal === "supplier") {
    const session = await requireSupplierPortalUser();
    const supabase = await getAdminServerClient();
    const { error } = await supabase.from("supplier_listings").insert({
      supplier_user_id: session.userId,
      listing_type: parsed.data.listingType,
      title: parsed.data.title,
      status: parsed.data.status,
      destination_id: parsed.data.destinationId || null
    });

    if (error) return { ok: false, error: error.message };
    revalidatePath("/supplier");
    revalidatePath("/supplier/hotels");
    revalidatePath("/supplier/tours");
    return { ok: true };
  }

  const admin = await requireFullAdmin();
  const service = getSupabaseServiceClient();
  const { error } = await service.from("supplier_listings").insert({
    supplier_user_id: parsed.data.supplierUserId || admin.userId,
    listing_type: parsed.data.listingType,
    title: parsed.data.title,
    status: parsed.data.status,
    destination_id: parsed.data.destinationId || null
  });

  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin/hotels");
  revalidatePath("/admin/tours");
  return { ok: true };
}

export async function togglePortalListingStatusAction(
  portal: "admin" | "supplier",
  id: string,
  nextStatus: "draft" | "published"
): Promise<{ ok: boolean; error?: string }> {
  if (!z.string().uuid().safeParse(id).success) {
    return { ok: false, error: "Invalid listing ID." };
  }

  if (portal === "supplier") {
    const session = await requireSupplierPortalUser();
    const supabase = await getAdminServerClient();
    const { error } = await supabase
      .from("supplier_listings")
      .update({ status: nextStatus })
      .eq("id", id)
      .eq("supplier_user_id", session.userId);

    if (error) return { ok: false, error: error.message };
    revalidatePath("/supplier");
    revalidatePath("/supplier/hotels");
    revalidatePath("/supplier/tours");
    return { ok: true };
  }

  await requireFullAdmin();
  const service = getSupabaseServiceClient();
  const { error } = await service
    .from("supplier_listings")
    .update({ status: nextStatus })
    .eq("id", id);

  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin/hotels");
  revalidatePath("/admin/tours");
  return { ok: true };
}

export async function deletePortalListingsAction(
  portal: "admin" | "supplier",
  ids: string[]
): Promise<{ ok: boolean; error?: string }> {
  const validIds = ids.filter((id) => z.string().uuid().safeParse(id).success);
  if (validIds.length === 0) {
    return { ok: false, error: "No listings selected." };
  }

  if (portal === "supplier") {
    const session = await requireSupplierPortalUser();
    const supabase = await getAdminServerClient();
    const { error } = await supabase
      .from("supplier_listings")
      .delete()
      .in("id", validIds)
      .eq("supplier_user_id", session.userId);

    if (error) return { ok: false, error: error.message };
    revalidatePath("/supplier");
    revalidatePath("/supplier/hotels");
    revalidatePath("/supplier/tours");
    return { ok: true };
  }

  await requireFullAdmin();
  const service = getSupabaseServiceClient();
  const { error } = await service
    .from("supplier_listings")
    .delete()
    .in("id", validIds);

  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin/hotels");
  revalidatePath("/admin/tours");
  return { ok: true };
}

const UpdateListingSchema = z.object({
  title: z.string().trim().min(2, "Title must be at least 2 characters").max(160),
  destinationId: z.string().uuid().optional().or(z.literal(""))
});

export async function updatePortalListingAction(
  portal: "admin" | "supplier",
  id: string,
  input: z.infer<typeof UpdateListingSchema>
): Promise<{ ok: boolean; error?: string }> {
  if (!z.string().uuid().safeParse(id).success) {
    return { ok: false, error: "Invalid listing ID." };
  }
  const parsed = UpdateListingSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || "Invalid listing input." };
  }

  if (portal === "supplier") {
    const session = await requireSupplierPortalUser();
    const supabase = await getAdminServerClient();
    const { error } = await supabase
      .from("supplier_listings")
      .update({
        title: parsed.data.title,
        destination_id: parsed.data.destinationId || null
      })
      .eq("id", id)
      .eq("supplier_user_id", session.userId);

    if (error) return { ok: false, error: error.message };
    revalidatePath("/supplier");
    revalidatePath("/supplier/hotels");
    revalidatePath("/supplier/tours");
    return { ok: true };
  }

  await requireFullAdmin();
  const service = getSupabaseServiceClient();
  const { error } = await service
    .from("supplier_listings")
    .update({
      title: parsed.data.title,
      destination_id: parsed.data.destinationId || null
    })
    .eq("id", id);

  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin/hotels");
  revalidatePath("/admin/tours");
  return { ok: true };
}
