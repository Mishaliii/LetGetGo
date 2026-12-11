import { getAdminServerClient, requireSupplierPortalUser } from "../../../../lib/auth";
import {
  SupplierRoomsClient,
  type SupplierListingOption,
  type SupplierRoomRowView
} from "./rooms-client";

export const dynamic = "force-dynamic";

export default async function SupplierRoomsPage({
  searchParams
}: {
  searchParams: Promise<{ add?: string }>;
}) {
  const session = await requireSupplierPortalUser();
  const params = await searchParams;
  const supabase = await getAdminServerClient();

  const [listingsRes, roomsRes] = await Promise.all([
    supabase
      .from("supplier_listings")
      .select("id, title")
      .eq("supplier_user_id", session.userId)
      .eq("listing_type", "stay")
      .order("created_at", { ascending: false }),
    supabase
      .from("supplier_rooms")
      .select("id, listing_id, name, price_paise, capacity, count")
      .order("created_at", { ascending: false })
  ]);

  const listings: SupplierListingOption[] = (listingsRes.data ?? []).map((l) => ({
    id: l.id,
    title: l.title
  }));
  const titleById = new Map(listings.map((l) => [l.id, l.title]));

  const rooms: SupplierRoomRowView[] = (roomsRes.data ?? []).map((r) => ({
    id: r.id,
    listingId: r.listing_id,
    listingTitle: titleById.get(r.listing_id) ?? "Hotel Listing",
    name: r.name,
    pricePaise: r.price_paise,
    capacity: r.capacity,
    count: r.count
  }));

  const loadError = listingsRes.error?.message || roomsRes.error?.message || null;

  return (
    <SupplierRoomsClient
      rooms={rooms}
      listings={listings}
      initialShowAdd={params.add === "1"}
      loadError={loadError}
    />
  );
}
