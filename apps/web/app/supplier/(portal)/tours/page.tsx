import { getAdminServerClient, requireSupplierPortalUser } from "../../../../lib/auth";
import { ListingsManagerClient, type ListingRowView } from "../../../../components/listings-manager-client";

export const dynamic = "force-dynamic";

export default async function SupplierToursPage() {
  const session = await requireSupplierPortalUser();
  const supabase = await getAdminServerClient();

  const [listingsRes, destsRes] = await Promise.all([
    supabase
      .from("supplier_listings")
      .select("id, title, listing_type, status, destination_id, created_at")
      .eq("supplier_user_id", session.userId)
      .eq("listing_type", "package")
      .order("created_at", { ascending: false }),
    supabase
      .from("destinations")
      .select("id, name")
      .eq("status", "published")
      .order("name", { ascending: true })
  ]);

  const destMap = new Map((destsRes.data ?? []).map((d) => [d.id, d.name]));
  const rows: ListingRowView[] = (listingsRes.data ?? []).map((row) => ({
    id: row.id,
    title: row.title,
    listingType: row.listing_type,
    status: row.status,
    destinationName: row.destination_id ? (destMap.get(row.destination_id) ?? null) : null,
    createdAt: row.created_at
  }));

  return (
    <ListingsManagerClient
      portal="supplier"
      heading="Manage Tours"
      defaultListingType="package"
      rows={rows}
      destinations={destsRes.data ?? []}
      loadError={listingsRes.error?.message ?? null}
    />
  );
}
