import { requireAdminPortalUser } from "../../../../lib/auth";
import { getSupabaseServiceClient } from "../../../../lib/supabase-admin";
import {
  PhotosClient,
  type PhotoTargetOption,
  type PhotoViewRow
} from "./photos-client";

export const dynamic = "force-dynamic";

const ALLOWED_STATUSES = ["all", "pending", "published", "taken_down", "rejected"] as const;
type PhotoStatusFilter = (typeof ALLOWED_STATUSES)[number];

export default async function AdminPhotosPage({
  searchParams
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const session = await requireAdminPortalUser();
  const { status: rawStatus = "all" } = await searchParams;
  const activeFilter: PhotoStatusFilter = (ALLOWED_STATUSES as readonly string[]).includes(rawStatus)
    ? (rawStatus as PhotoStatusFilter)
    : "all";

  let photos: PhotoViewRow[] = [];
  let destinations: PhotoTargetOption[] = [];
  let places: PhotoTargetOption[] = [];
  let loadError: string | null = null;

  try {
    const service = getSupabaseServiceClient();
    const supabaseUrl = process.env["NEXT_PUBLIC_SUPABASE_URL"] ?? "";

    const [mediaRes, destRes, placeRes] = await Promise.all([
      service
        .from("place_media")
        .select(
          "id, destination_id, place_id, storage_path, alt_text, caption, is_own_photo, rights_confirmed, exif_stripped, file_size_bytes, status, rejection_reason, photographer_credit, source_url, licence_reference, created_at"
        )
        .order("created_at", { ascending: false }),
      service.from("destinations").select("id, name").order("name", { ascending: true }),
      service.from("places").select("id, name, destination_id").order("name", { ascending: true })
    ]);

    if (mediaRes.error) throw new Error(mediaRes.error.message);
    if (destRes.error) throw new Error(destRes.error.message);
    if (placeRes.error) throw new Error(placeRes.error.message);

    destinations = destRes.data ?? [];
    places = placeRes.data ?? [];

    const destMap = new Map(destinations.map((d) => [d.id, d.name]));
    const placeMap = new Map(places.map((p) => [p.id, p.name]));

    const filteredRows = (mediaRes.data ?? []).filter((m) =>
      activeFilter === "all" ? true : m.status === activeFilter
    );

    photos = await Promise.all(
      filteredRows.map(async (m) => {
        let previewUrl: string | null = null;
        if (m.storage_path.startsWith("/") || m.storage_path.startsWith("http")) {
          previewUrl = m.storage_path;
        } else if (m.status === "published" && supabaseUrl) {
          previewUrl = `${supabaseUrl}/storage/v1/object/public/place-media/${m.storage_path}`;
        } else {
          const { data: signed } = await service.storage
            .from("place-media-pending")
            .createSignedUrl(m.storage_path, 3600);
          previewUrl = signed?.signedUrl ?? null;
        }

        const targetLabel = m.place_id
          ? `Place: ${placeMap.get(m.place_id) ?? m.place_id}`
          : m.destination_id
            ? `Destination: ${destMap.get(m.destination_id) ?? m.destination_id}`
            : "Unlinked";

        return {
          id: m.id,
          targetLabel,
          storagePath: m.storage_path,
          previewUrl,
          altText: m.alt_text ?? "",
          caption: m.caption,
          isOwnPhoto: m.is_own_photo,
          rightsConfirmed: m.rights_confirmed,
          exifStripped: m.exif_stripped,
          fileSizeBytes: m.file_size_bytes,
          status: m.status,
          rejectionReason: m.rejection_reason,
          photographerCredit: m.photographer_credit,
          sourceUrl: m.source_url,
          licenceReference: m.licence_reference,
          createdAt: m.created_at
        };
      })
    );
  } catch (err) {
    loadError = err instanceof Error ? err.message : "Failed to load photos.";
  }

  return (
    <PhotosClient
      photos={photos}
      destinations={destinations}
      places={places}
      activeFilter={activeFilter}
      isAdmin={session.role === "admin"}
      loadError={loadError}
    />
  );
}
