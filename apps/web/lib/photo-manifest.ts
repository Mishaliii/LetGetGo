import manifestJson from "../public/photos/manifest.json";

/**
 * Photo Manifest and Governance Helper
 * AGENTS.md §0c & §3b:
 * - Real data & verified licenses only.
 * - Only verified Unsplash License assets with recorded page_url, author, and EXIF-stripped local files are included.
 * - Unknown-provenance files are excluded.
 */

export interface PhotoManifestEntry {
  slot: string;
  file: string | null;
  path: string | null;
  alt: string | null;
  credit: string | null;
  source_url: string | null;
  licence: string | null;
  verified_place?: string | null;
  is_approved: boolean;
  status?: string;
  reason?: string;
  caption?: string | null;
  dimensions?: { width: number; height: number };
}

export const PHOTO_MANIFEST: PhotoManifestEntry[] =
  manifestJson.photos as PhotoManifestEntry[];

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
