import { requireFullAdmin } from "../../../../lib/auth";
import { getSupabaseServiceClient } from "../../../../lib/supabase-admin";
import { ListingsManagerClient, type ListingRowView } from "../../../../components/listings-manager-client";

export const dynamic = "force-dynamic";

export default async function AdminToursPage({
  searchParams
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  await requireFullAdmin();
  const { tab } = await searchParams;
  const isBoats = tab === "boats";
  const service = getSupabaseServiceClient();

  const [listingsRes, destsRes] = await Promise.all([
    service
      .from("supplier_listings")
      .select("id, title, listing_type, status, destination_id, created_at")
      .eq("listing_type", isBoats ? "activity" : "package")
      .order("created_at", { ascending: false }),
    service.from("destinations").select("id, name").order("name", { ascending: true })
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
      portal="admin"
      heading={isBoats ? "Boats & Cruises Management" : "Tours & Packages Management"}
      defaultListingType={isBoats ? "activity" : "package"}
      rows={rows}
      destinations={destsRes.data ?? []}
      loadError={listingsRes.error?.message ?? null}
    />
  );
}
