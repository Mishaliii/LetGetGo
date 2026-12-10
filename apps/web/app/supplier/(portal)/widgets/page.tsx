import { getAdminServerClient, requireSupplierPortalUser } from "../../../../lib/auth";

export const dynamic = "force-dynamic";

export default async function SupplierWidgetsPage() {
  const session = await requireSupplierPortalUser();
  const supabase = await getAdminServerClient();
  const { data } = await supabase
    .from("supplier_listings")
    .select("id, title, status")
    .eq("supplier_user_id", session.userId)
    .eq("status", "published");

  const publishedCount = (data ?? []).length;

  return (
    <div className="bg-white border border-line p-5 space-y-4">
      <h1 className="font-display text-xl sm:text-2xl font-semibold text-ink">
        Widgets
      </h1>
      <div className="border border-line bg-ground p-4 text-sm text-ink space-y-2">
        <p>
          You currently have <strong>{publishedCount}</strong> published{" "}
          {publishedCount === 1 ? "listing" : "listings"} eligible for partner directory display.
        </p>
        <p className="text-xs text-muted">
          External embed widgets are not active in the database yet. Use Manage Hotels or Manage Tours to publish your listings.
        </p>
      </div>
    </div>
  );
}
