import { AlertTriangle, Building2 } from "lucide-react";
import { getAdminServerClient, requireSupplierPortalUser } from "../../../lib/auth";

export const dynamic = "force-dynamic";

interface SupplierListingItem {
  id: string;
  title: string;
  listing_type: "stay" | "transfer" | "package" | "activity";
  status: string;
  created_at: string;
}

function formatIstDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      dateStyle: "medium",
      timeZone: "Asia/Kolkata"
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default async function SupplierDashboardPage() {
  const session = await requireSupplierPortalUser();
  const supabase = await getAdminServerClient();

  const { data, error } = await supabase
    .from("supplier_listings")
    .select("id, title, listing_type, status, created_at")
    .eq("supplier_user_id", session.userId)
    .order("created_at", { ascending: false });

  const listings: SupplierListingItem[] = (data ?? []) as SupplierListingItem[];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <h1 className="font-display text-xl sm:text-2xl font-semibold text-navy">
          Dashboard
        </h1>
        <p className="text-xs text-muted">
          Signed in as <span className="font-medium text-ink">{session.email}</span>
        </p>
      </div>

      {/* Legacy 2-card supplier overview */}
      <section aria-label="Supplier overview" className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 bg-white border border-line p-6 flex flex-col justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-ink">Hi Supplier!</h2>
            <p className="text-sm text-muted mt-2 leading-relaxed">
              Manage your partner inventory assigned to this account. Database row-level security restricts this view strictly to your own listings.
            </p>
          </div>

          <div className="pt-3 border-t border-line flex items-center justify-between gap-3 text-xs">
            <span className="text-muted">Your active and draft listings</span>
            <span
              data-testid="supplier-listing-count"
              className="font-display text-lg font-semibold text-navy tabular-nums"
            >
              {error ? "—" : listings.length}
            </span>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white border border-line p-6 flex flex-col justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-ink">Management Tools</h2>
            <p className="text-xs text-muted mt-2 leading-relaxed">
              Manage your assigned hotels, tours, and Kerala destinations directly from your partner workspace.
            </p>
          </div>

          <ul className="space-y-2 text-xs border-t border-line pt-3">
            <li>
              <a href="/supplier/hotels" className="text-blue hover:underline font-medium">
                Manage Hotels
              </a>
            </li>
            <li>
              <a href="/supplier/tours" className="text-blue hover:underline font-medium">
                Manage Tours
              </a>
            </li>
            <li>
              <a href="/supplier/locations" className="text-blue hover:underline font-medium">
                Locations directory
              </a>
            </li>
          </ul>
        </div>
      </section>

      {error ? (
        <div
          role="alert"
          className="bg-red/10 border border-red text-red p-5 flex items-start gap-3"
        >
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold">Unable to load your supplier listings</p>
            <p className="text-xs mt-1">{error.message}</p>
          </div>
        </div>
      ) : null}

      {!error ? (
        <section
          aria-label="Your listings"
          data-testid="supplier-listings-section"
          className="bg-white border border-line p-6"
        >
          <div className="flex items-center justify-between gap-3 border-b border-line pb-4 mb-4">
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-navy" aria-hidden="true" />
              <h2 className="font-display text-base font-semibold text-ink">
                Your Listings
              </h2>
            </div>
            <span className="text-xs text-muted tabular-nums">
              {listings.length} {listings.length === 1 ? "row" : "rows"}
            </span>
          </div>

          {listings.length === 0 ? (
            <p className="text-sm text-muted py-4">
              No listings are linked to your supplier account yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-line text-xs uppercase tracking-wide text-muted">
                    <th className="py-2.5 pr-4 font-semibold">Title</th>
                    <th className="py-2.5 pr-4 font-semibold">Type</th>
                    <th className="py-2.5 pr-4 font-semibold">Status</th>
                    <th className="py-2.5 font-semibold">Created</th>
                  </tr>
                </thead>
                <tbody>
                  {listings.map((item) => (
                    <tr
                      key={item.id}
                      data-testid={`supplier-listing-row-${item.id}`}
                      className="border-b border-line/70 last:border-b-0"
                    >
                      <td className="py-3 pr-4 font-medium text-ink">{item.title}</td>
                      <td className="py-3 pr-4 text-xs uppercase text-muted">
                        {item.listing_type}
                      </td>
                      <td className="py-3 pr-4 text-xs font-medium text-navy">
                        {item.status}
                      </td>
                      <td className="py-3 text-xs text-muted whitespace-nowrap">
                        {formatIstDate(item.created_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ) : null}
    </div>
  );
}
