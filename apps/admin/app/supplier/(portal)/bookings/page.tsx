import Link from "next/link";
import { requireSupplierPortalUser } from "../../../../lib/auth";

export const dynamic = "force-dynamic";

export default async function SupplierBookingsPage() {
  await requireSupplierPortalUser();

  return (
    <div className="bg-white border border-line p-5 space-y-4">
      <h1 className="font-display text-xl sm:text-2xl font-semibold text-ink">
        Bookings
      </h1>
      <div className="border border-line bg-ground p-4 text-sm text-ink">
        <p>
          No supplier-assigned bookings are available yet. Bookings are currently routed through the central operations desk.
        </p>
      </div>
      <Link
        href="/supplier"
        className="inline-flex items-center border border-line bg-white px-4 py-2 text-xs font-medium text-ink hover:bg-ground"
      >
        Back to Dashboard
      </Link>
    </div>
  );
}
