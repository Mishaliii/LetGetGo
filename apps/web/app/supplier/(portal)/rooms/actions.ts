"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getAdminServerClient, requireSupplierPortalUser } from "../../../../lib/auth";

const RoomSchema = z.object({
  listingId: z.string().uuid("Select a hotel listing."),
  name: z.string().trim().min(2, "Room name must be at least 2 characters.").max(120),
  priceInr: z.number().int().min(0, "Price must be 0 or greater.").max(1000000),
  capacity: z.number().int().min(1, "Capacity must be at least 1.").max(20),
  count: z.number().int().min(1, "Room count must be at least 1.").max(500)
});

export async function createSupplierRoomAction(
  input: z.infer<typeof RoomSchema>
): Promise<{ ok: boolean; error?: string }> {
  await requireSupplierPortalUser();

  const parsed = RoomSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || "Invalid room input." };
  }

  const supabase = await getAdminServerClient();
  const { error } = await supabase.from("supplier_rooms").insert({
    listing_id: parsed.data.listingId,
    name: parsed.data.name,
    price_paise: parsed.data.priceInr * 100,
    capacity: parsed.data.capacity,
    count: parsed.data.count
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/supplier/rooms");
  return { ok: true };
}

export async function updateSupplierRoomAction(
  roomId: string,
  input: z.infer<typeof RoomSchema>
): Promise<{ ok: boolean; error?: string }> {
  await requireSupplierPortalUser();

  if (!z.string().uuid().safeParse(roomId).success) {
    return { ok: false, error: "Invalid room ID." };
  }

  const parsed = RoomSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || "Invalid room input." };
  }

  const supabase = await getAdminServerClient();
  const { error } = await supabase
    .from("supplier_rooms")
    .update({
      listing_id: parsed.data.listingId,
      name: parsed.data.name,
      price_paise: parsed.data.priceInr * 100,
      capacity: parsed.data.capacity,
      count: parsed.data.count
    })
    .eq("id", roomId);

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/supplier/rooms");
  return { ok: true };
}

export async function deleteSupplierRoomAction(
  roomId: string
): Promise<{ ok: boolean; error?: string }> {
  await requireSupplierPortalUser();

  if (!z.string().uuid().safeParse(roomId).success) {
    return { ok: false, error: "Invalid room ID." };
  }

  const supabase = await getAdminServerClient();
  const { error } = await supabase.from("supplier_rooms").delete().eq("id", roomId);

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/supplier/rooms");
  return { ok: true };
}
