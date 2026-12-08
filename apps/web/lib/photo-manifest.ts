import manifestJson from "../public/photos/manifest.json";

export interface GalleryPhotoItem {
  id: string;
  src: string;
  alt: string;
  title?: string | null;
  caption?: string | null;
  credit?: string | null;
  licence?: string | null;
  licenceUrl?: string | null;
  sourceUrl?: string | null;
  isDestinationFallback?: boolean;
}

export const GALLERY_HERO_SIZES =
  "(max-width: 767px) 360px, (max-width: 1023px) 640px, 720px";

export function formatGalleryCredit(
  photo: Pick<GalleryPhotoItem, "credit" | "licence">
): string | null {
  const credit = (photo.credit || "").trim();
  const licence = (photo.licence || "").trim();
  if (credit && licence) return `Photo: ${credit} • ${licence}`;
  if (credit) return `Photo: ${credit}`;
  if (licence) return licence;
  return null;
}

/**
 * Photo Manifest and Governance Helper
 * AGENTS.md §0c & §3b:
 * - Real data & verified licenses only.
 * - Verified Unsplash License, Pexels, and Wikimedia Commons (CC0 / Public Domain / CC BY / CC BY-SA) assets.
 * - Zero unknown-provenance files.
 */

export interface PhotoManifestEntry {
  slot: string;
  file: string | null;
  path: string | null;
  title?: string | null;
  alt: string | null;
  credit: string | null;
  source_url: string | null;
  licence: string | null;
  licence_url?: string | null;
  date_checked?: string | null;
  destination_slug?: string | null;
  place_slug?: string | null;
  verified_place?: string | null;
  is_approved: boolean;
  status?: string;
  reason?: string;
  caption?: string | null;
  dimensions?: { width: number; height: number };
}

export const PHOTO_MANIFEST: PhotoManifestEntry[] =
  manifestJson.photos as PhotoManifestEntry[];

/**
 * 2x2 PNG in --color-ground (rgb(232, 237, 243)) used as Next/Image blur placeholder
 * without raw hex literals in source files.
 */
export const PHOTO_BLUR_DATA_URL =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAE0lEQVR4nGN88fYzAwMDEwMYAAAhfwLMSPDREwAAAABJRU5ErkJggg==";

export function normalizePhotoDestinationSlug(slug: string): string {
  const lower = slug.trim().toLowerCase();
  if (lower === "fort-kochi" || lower === "cochin") return "kochi";
  if (lower === "alleppey") return "alappuzha";
  return lower;
}

export function getApprovedPhoto(slotName: string): PhotoManifestEntry | null {
  const entry = PHOTO_MANIFEST.find((p) => p.slot === slotName);
  if (!entry || !entry.is_approved || !entry.path) {
    return null;
  }
  return entry;
}

export function getApprovedPhotoByPath(
  photoPath: string | null | undefined
): PhotoManifestEntry | null {
  if (!photoPath) return null;
  const entry = PHOTO_MANIFEST.find((p) => p.path === photoPath && p.is_approved);
  return entry ?? null;
}

/**
 * Returns formatted attribution when a manifest photo carries a Creative Commons
 * Attribution license (e.g. CC BY-SA 3.0, CC BY-SA 4.0, CC BY 4.0).
 */
export function getPhotoAttribution(
  entry: Pick<PhotoManifestEntry, "credit" | "licence"> | null | undefined
): string | null {
  if (!entry || !entry.credit) return null;
  const licence = (entry.licence || "").trim();
  if (/^cc\s*by/i.test(licence)) {
    return `${entry.credit} (${licence})`;
  }
  return null;
}

export function manifestEntryToGalleryItem(
  entry: PhotoManifestEntry,
  options?: { isDestinationFallback?: boolean }
): GalleryPhotoItem {
  return {
    id: `manifest-${entry.slot}`,
    src: entry.path || "",
    alt: entry.alt || entry.title || entry.caption || "Kerala travel photograph",
    title: entry.title || entry.caption || null,
    caption: entry.caption || entry.verified_place || null,
    credit: entry.credit,
    licence: entry.licence,
    licenceUrl: entry.licence_url || null,
    sourceUrl: entry.source_url,
    isDestinationFallback: Boolean(options?.isDestinationFallback)
  };
}

/**
 * Returns approved manifest photos for a destination (destination-level shots first).
 */
export function getDestinationManifestPhotos(
  destinationSlug: string
): PhotoManifestEntry[] {
  const normalized = normalizePhotoDestinationSlug(destinationSlug);
  return PHOTO_MANIFEST.filter(
    (entry) =>
      entry.is_approved &&
      Boolean(entry.path) &&
      entry.destination_slug === normalized &&
      !(entry.file || "").startsWith("place-")
  );
}

/**
 * Returns approved manifest photos specifically tagged for a published place.
 */
export function getPlaceManifestPhotos(placeSlug: string): PhotoManifestEntry[] {
  const lower = placeSlug.trim().toLowerCase();
  return PHOTO_MANIFEST.filter(
    (entry) =>
      entry.is_approved &&
      Boolean(entry.path) &&
      entry.place_slug === lower
  );
}

interface DbMediaInput {
  id: string;
  storage_path: string | null;
  alt_text?: string | null;
  caption?: string | null;
  photographer_credit?: string | null;
  licence_reference?: string | null;
  source_note?: string | null;
  kind?: string | null;
  place_id?: string | null;
}

function isUsableMediaPath(storagePath: string | null | undefined): storagePath is string {
  if (!storagePath) return false;
  if (storagePath.startsWith("/images/destinations/")) return false;
  return true;
}

/**
 * Builds the deduplicated photo gallery for a destination hero and Photos tab/grid.
 */
export function buildDestinationGalleryPhotos(params: {
  destinationSlug: string;
  destinationName: string;
  dbMedia?: DbMediaInput[];
}): GalleryPhotoItem[] {
  const items: GalleryPhotoItem[] = [];
  const seenSrc = new Set<string>();

  for (const m of params.dbMedia || []) {
    if (m.kind && m.kind !== "photo") continue;
    if (!isUsableMediaPath(m.storage_path)) continue;
    if (seenSrc.has(m.storage_path)) continue;
    seenSrc.add(m.storage_path);
    const matched = getApprovedPhotoByPath(m.storage_path);
    items.push({
      id: m.id,
      src: m.storage_path,
      alt: m.alt_text || m.caption || matched?.alt || `${params.destinationName} photograph`,
      title: matched?.title || m.caption || params.destinationName,
      caption: m.caption || matched?.caption || params.destinationName,
      credit: m.photographer_credit || matched?.credit || null,
      licence: m.licence_reference || matched?.licence || null,
      licenceUrl: matched?.licence_url || null,
      sourceUrl: matched?.source_url || null,
      isDestinationFallback: false
    });
  }

  for (const entry of getDestinationManifestPhotos(params.destinationSlug)) {
    if (!entry.path || seenSrc.has(entry.path)) continue;
    seenSrc.add(entry.path);
    items.push(manifestEntryToGalleryItem(entry));
  }

  return items;
}

/**
 * Builds the photo gallery for a place page: uses real place photos if available,
 * otherwise falls back to the destination's verified photo explicitly labelled
 * with isDestinationFallback = true ("Destination photo").
 */
export function buildPlaceGalleryPhotos(params: {
  destinationSlug: string;
  destinationName: string;
  placeSlug: string;
  placeName: string;
  dbMedia?: DbMediaInput[];
}): GalleryPhotoItem[] {
  const items: GalleryPhotoItem[] = [];
  const seenSrc = new Set<string>();

  for (const m of params.dbMedia || []) {
    if (m.kind && m.kind !== "photo") continue;
    if (!isUsableMediaPath(m.storage_path)) continue;
    if (seenSrc.has(m.storage_path)) continue;
    seenSrc.add(m.storage_path);
    const matched = getApprovedPhotoByPath(m.storage_path);
    items.push({
      id: m.id,
      src: m.storage_path,
      alt: m.alt_text || m.caption || matched?.alt || params.placeName,
      title: matched?.title || m.caption || params.placeName,
      caption: m.caption || params.placeName,
      credit: m.photographer_credit || matched?.credit || null,
      licence: m.licence_reference || matched?.licence || null,
      licenceUrl: matched?.licence_url || null,
      sourceUrl: matched?.source_url || null,
      isDestinationFallback: false
    });
  }

  for (const entry of getPlaceManifestPhotos(params.placeSlug)) {
    if (!entry.path || seenSrc.has(entry.path)) continue;
    seenSrc.add(entry.path);
    items.push(manifestEntryToGalleryItem(entry, { isDestinationFallback: false }));
  }

  if (items.length > 0) {
    return items;
  }

  // Fallback to destination's primary approved photo, explicitly marked as Destination photo
  const destPhotos = getDestinationManifestPhotos(params.destinationSlug);
  const firstDest =
    getApprovedPhoto(`${normalizePhotoDestinationSlug(params.destinationSlug)}-hero`) ||
    getApprovedPhoto(`${normalizePhotoDestinationSlug(params.destinationSlug)}-card`) ||
    destPhotos[0];

  if (firstDest && firstDest.path) {
    return [manifestEntryToGalleryItem(firstDest, { isDestinationFallback: true })];
  }

  return [];
}
