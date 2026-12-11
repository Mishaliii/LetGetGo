import { requireFullAdmin } from "../../../../lib/auth";
import { getSupabaseServiceClient } from "../../../../lib/supabase-admin";
import { AdminBookingsClient, type AdminBookingRowView } from "./bookings-client";

export const dynamic = "force-dynamic";

function formatIst(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Asia/Kolkata"
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default async function AdminBookingsPage() {
  await requireFullAdmin();
  const service = getSupabaseServiceClient();

  const { data, error } = await service
    .from("bookings")
    .select(
      "id, booking_reference, pickup_address, dropoff_address, status, payment_status, total_amount_paise, created_at"
    )
    .order("created_at", { ascending: false })
    .limit(50);

  const rows: AdminBookingRowView[] = (data ?? []).map((b) => ({
    id: b.id,
    bookingReference: b.booking_reference,
    routeLabel: `${b.pickup_address} → ${b.dropoff_address}`,
    status: b.status,
    paymentStatus: b.payment_status,
    totalAmountPaise: b.total_amount_paise ?? 0,
    createdAtLabel: formatIst(b.created_at)
  }));

  return (
    <div className="bg-white border border-line p-5 space-y-4">
      <div className="flex items-center justify-between gap-3 border-b border-line pb-3">
        <h1 className="font-display text-xl sm:text-2xl font-semibold text-ink">
          Bookings Management
        </h1>
        <span className="text-xs text-muted tabular-nums">{rows.length} rows</span>
      </div>

      {error ? (
        <div role="alert" className="border border-red bg-red/10 text-red p-4 text-xs">
          {error.message}
        </div>
      ) : rows.length === 0 ? (
        <p className="text-sm text-muted py-4">No bookings recorded in the database yet.</p>
      ) : (
        <AdminBookingsClient rows={rows} />
      )}
    </div>
  );
}
