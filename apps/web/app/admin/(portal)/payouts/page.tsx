import { requireFullAdmin } from "../../../../lib/auth";
import { getSupabaseServiceClient } from "../../../../lib/supabase-admin";

export const dynamic = "force-dynamic";

export default async function AdminPayoutsPage({
  searchParams
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  await requireFullAdmin();
  const { type } = await searchParams;
  const service = getSupabaseServiceClient();

  const { data, error } = await service
    .from("payment_transactions")
    .select("id, booking_id, razorpay_order_id, amount_paise, currency, status, created_at")
    .order("created_at", { ascending: false })
    .limit(50);

  const rows = data ?? [];
  const heading = type === "tours" ? "Payouts — Tours" : "Payouts — Hotel";

  return (
    <div className="bg-white border border-line p-5 space-y-4">
      <div className="flex items-center justify-between gap-3 border-b border-line pb-3">
        <h1 className="font-display text-xl sm:text-2xl font-semibold text-ink">{heading}</h1>
        <span className="text-xs text-muted tabular-nums">{rows.length} transactions</span>
      </div>

      {error ? (
        <div role="alert" className="border border-red bg-red/10 text-red p-4 text-xs">
          {error.message}
        </div>
      ) : rows.length === 0 ? (
        <p className="text-sm text-muted py-4">
          No payment transactions or supplier payouts recorded in the database yet.
        </p>
      ) : (
        <div className="overflow-x-auto border border-line">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-ground border-b border-line text-xs uppercase tracking-wide text-muted">
                <th className="py-2.5 px-3 font-semibold">Order ID</th>
                <th className="py-2.5 px-3 font-semibold">Booking ID</th>
                <th className="py-2.5 px-3 font-semibold">Status</th>
                <th className="py-2.5 px-3 font-semibold">Amount (INR)</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((tx) => (
                <tr key={tx.id} className="border-b border-line last:border-b-0">
                  <td className="py-2.5 px-3 font-mono text-xs text-ink">
                    {tx.razorpay_order_id || "—"}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-xs text-muted">{tx.booking_id}</td>
                  <td className="py-2.5 px-3 text-xs font-semibold text-navy">{tx.status}</td>
                  <td className="py-2.5 px-3 text-xs font-semibold tabular-nums">
                    ₹ {Math.round((tx.amount_paise ?? 0) / 100).toLocaleString("en-IN")}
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
