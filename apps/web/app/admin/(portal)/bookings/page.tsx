import { requireFullAdmin } from "../../../../lib/auth";
import { getSupabaseServiceClient } from "../../../../lib/supabase-admin";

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

  const rows = data ?? [];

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
        <div className="overflow-x-auto border border-line">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-ground border-b border-line text-xs uppercase tracking-wide text-muted">
                <th className="py-2.5 px-3 font-semibold">Reference</th>
                <th className="py-2.5 px-3 font-semibold">Route</th>
                <th className="py-2.5 px-3 font-semibold">Status</th>
                <th className="py-2.5 px-3 font-semibold">Total (INR)</th>
                <th className="py-2.5 px-3 font-semibold">Created (IST)</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((b) => (
                <tr key={b.id} className="border-b border-line last:border-b-0">
                  <td className="py-2.5 px-3 font-mono text-xs text-navy font-semibold">
                    {b.booking_reference}
                  </td>
                  <td className="py-2.5 px-3 text-xs text-muted">
                    {b.pickup_address} &rarr; {b.dropoff_address}
                  </td>
                  <td className="py-2.5 px-3 text-xs font-medium text-ink">
                    {b.status} ({b.payment_status})
                  </td>
                  <td className="py-2.5 px-3 text-xs font-semibold tabular-nums">
                    ₹ {Math.round((b.total_amount_paise ?? 0) / 100).toLocaleString("en-IN")}
                  </td>
                  <td className="py-2.5 px-3 text-xs text-muted whitespace-nowrap">
                    {formatIst(b.created_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
