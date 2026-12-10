import { notFound } from "next/navigation";
import { requireAdminPortalUser } from "../../../../../../lib/auth";
import { getSupabaseServiceClient } from "../../../../../../lib/supabase-admin";
import { PlacesClient, type PlaceRow } from "./places-client";

export const dynamic = "force-dynamic";

export default async function DestinationPlacesPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireAdminPortalUser();
  const { id } = await params;

  const service = getSupabaseServiceClient();
  const { data: destination, error: destErr } = await service
    .from("destinations")
    .select("id, name, district")
    .eq("id", id)
    .maybeSingle();

  if (destErr || !destination) {
    notFound();
  }

  let places: PlaceRow[] = [];
  let loadError: string | null = null;

  try {
    const [placesRes, ratingsRes] = await Promise.all([
      service
        .from("places")
        .select(
          "id, destination_id, place_type, name, slug, name_ml, area, description, description_ml, lat, lng, source_note, cuisine, signature_dishes, price_band, opening_hours, opening_hours_verified_at, editors_pick, status"
        )
        .eq("destination_id", id)
        .order("name", { ascending: true }),
      service.from("place_ratings").select("place_id, published_review_count")
    ]);

    if (placesRes.error) throw new Error(placesRes.error.message);

    const reviewCountMap = new Map<string, number>();
    for (const r of ratingsRes.data ?? []) {
      reviewCountMap.set(r.place_id, r.published_review_count ?? 0);
    }

    places = (placesRes.data ?? []).map((p) => ({
      ...p,
      publishedReviewCount: reviewCountMap.get(p.id) ?? 0
    }));
  } catch (err) {
    loadError = err instanceof Error ? err.message : "Failed to load places.";
  }

  return (
    <PlacesClient
      destination={destination}
      places={places}
      isAdmin={session.role === "admin"}
      loadError={loadError}
    />
  );
}
