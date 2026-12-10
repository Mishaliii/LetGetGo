import { requireAdminPortalUser } from "../../../../lib/auth";
import { getSupabaseServiceClient } from "../../../../lib/supabase-admin";
import { DestinationsClient, type DestinationRow } from "./destinations-client";

export const dynamic = "force-dynamic";

export default async function AdminDestinationsPage({
  searchParams
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const session = await requireAdminPortalUser();
  const { q = "" } = await searchParams;
  const query = q.trim();

  let destinations: DestinationRow[] = [];
  let loadError: string | null = null;

  try {
    const service = getSupabaseServiceClient();
    const [destRes, placesRes] = await Promise.all([
      service
        .from("destinations")
        .select("id, name, slug, name_ml, district, description, description_ml, lat, lng, status, published_at, updated_at")
        .order("name", { ascending: true }),
      service.from("places").select("destination_id")
    ]);

    if (destRes.error) throw new Error(destRes.error.message);
    if (placesRes.error) throw new Error(placesRes.error.message);

    const placeCountByDest = new Map<string, number>();
    for (const p of placesRes.data ?? []) {
      placeCountByDest.set(p.destination_id, (placeCountByDest.get(p.destination_id) ?? 0) + 1);
    }

    const needle = query.toLowerCase();
    destinations = (destRes.data ?? [])
      .filter((d) =>
        needle
          ? d.name.toLowerCase().includes(needle) ||
            d.slug.toLowerCase().includes(needle) ||
            d.district.toLowerCase().includes(needle) ||
            (d.name_ml ?? "").toLowerCase().includes(needle)
          : true
      )
      .map((d) => ({
        ...d,
        placeCount: placeCountByDest.get(d.id) ?? 0
      }));
  } catch (err) {
    loadError = err instanceof Error ? err.message : "Failed to load destinations.";
  }

  return (
    <DestinationsClient
      destinations={destinations}
      query={query}
      isAdmin={session.role === "admin"}
      loadError={loadError}
    />
  );
}
