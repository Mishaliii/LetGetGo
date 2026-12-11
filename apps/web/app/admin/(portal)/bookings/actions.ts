"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { BookingStatus } from "@letgetgo/db";
import { requireFullAdmin } from "../../../../lib/auth";
import { getSupabaseServiceClient } from "../../../../lib/supabase-admin";

const BookingStatusSchema = z.object({
  bookingId: z.string().uuid("Invalid booking ID."),
  status: z.enum(["pending", "confirmed", "cancelled"]),
  note: z.string().trim().min(2, "Enter a short note for this status change.").max(400)
});

function toDbBookingStatus(status: "pending" | "confirmed" | "cancelled"): BookingStatus {
  return status === "pending" ? "requested" : status;
}

export async function updateAdminBookingStatusAction(
  input: z.infer<typeof BookingStatusSchema>
): Promise<{ ok: boolean; error?: string }> {
  const admin = await requireFullAdmin();

  const parsed = BookingStatusSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || "Invalid booking status update." };
  }

  const service = getSupabaseServiceClient();
  const { data: currentRow, error: fetchErr } = await service
    .from("bookings")
    .select("status")
    .eq("id", parsed.data.bookingId)
    .maybeSingle();

  if (fetchErr || !currentRow) {
    return { ok: false, error: fetchErr?.message || "Booking not found." };
  }

  const nextDbStatus = toDbBookingStatus(parsed.data.status);
  const { error: updateErr } = await service
    .from("bookings")
    .update({ status: nextDbStatus })
    .eq("id", parsed.data.bookingId);

  if (updateErr) {
    return { ok: false, error: updateErr.message };
  }

  const { error: eventErr } = await service.from("booking_events").insert({
    booking_id: parsed.data.bookingId,
    from_status: currentRow.status,
    to_status: nextDbStatus,
    notes: parsed.data.note,
    triggered_by: admin.userId
  });

  if (eventErr) {
    return { ok: false, error: `Status updated, but booking event failed: ${eventErr.message}` };
  }

  revalidatePath("/admin/bookings");
  return { ok: true };
}
