/**
 * Photo Manifest and Governance Helper
 * AGENTS.md §0c & §3b:
 * - Real data & verified licenses only.
 * - Unknown provenance slots retain labelled placeholders.
 * - Demo/sample assets must carry an "Illustrative photo" caption and zero fake place claims.
 */

export interface PhotoManifestEntry {
  slot: string;
  file: string | null;
  path: string | null;
  alt: string | null;
  credit: string | null;
  source_url: string | null;
  licence: string | null;
  is_approved: boolean;
  status?: string;
  reason?: string;
  caption?: string | null;
  dimensions?: { width: number; height: number };
}

export const PHOTO_MANIFEST: PhotoManifestEntry[] = [
  {
    slot: "sample-stay-image",
    file: "stay-twin-room.jpg",
    path: "/photos/stay-twin-room.jpg",
    alt: "Modern hotel room with twin beds, crisp white linens, contemporary headboards, and bedside lighting",
    credit: "Morgan Lane",
    source_url: "https://unsplash.com/photos/iMnSqmT2RGE",
    licence: "Unsplash License",
    is_approved: true,
    caption: "Illustrative photo",
    dimensions: { width: 2400, height: 1600 }
  },
  {
    slot: "munnar-hero",
    file: null,
    path: null,
    alt: null,
    credit: null,
    source_url: null,
    licence: null,
    is_approved: false,
    status: "placeholder",
    reason: "Provenance unknown in photo-log.csv (AGENTS.md §0c)"
  },
  {
    slot: "munnar-card",
    file: null,
    path: null,
    alt: null,
    credit: null,
    source_url: null,
    licence: null,
    is_approved: false,
    status: "placeholder",
    reason: "Provenance unknown in photo-log.csv (AGENTS.md §0c)"
  },
  {
    slot: "alappuzha-card",
    file: null,
    path: null,
    alt: null,
    credit: null,
    source_url: null,
    licence: null,
    is_approved: false,
    status: "placeholder",
    reason: "Provenance unknown in photo-log.csv (AGENTS.md §0c)"
  },
  {
    slot: "kovalam-card",
    file: null,
    path: null,
    alt: null,
    credit: null,
    source_url: null,
    licence: null,
    is_approved: false,
    status: "placeholder",
    reason: "Provenance unknown in photo-log.csv (AGENTS.md §0c)"
  },
  {
    slot: "varkala-card",
    file: null,
    path: null,
    alt: null,
    credit: null,
    source_url: null,
    licence: null,
    is_approved: false,
    status: "placeholder",
    reason: "Provenance unknown in photo-log.csv (AGENTS.md §0c)"
  },
  {
    slot: "kumarakom-card",
    file: null,
    path: null,
    alt: null,
    credit: null,
    source_url: null,
    licence: null,
    is_approved: false,
    status: "placeholder",
    reason: "Provenance unknown in photo-log.csv (AGENTS.md §0c)"
  },
  {
    slot: "fort-kochi-card",
    file: null,
    path: null,
    alt: null,
    credit: null,
    source_url: null,
    licence: null,
    is_approved: false,
    status: "placeholder",
    reason: "Provenance unknown in photo-log.csv (AGENTS.md §0c)"
  },
  {
    slot: "houseboat-package",
    file: null,
    path: null,
    alt: null,
    credit: null,
    source_url: null,
    licence: null,
    is_approved: false,
    status: "placeholder",
    reason: "Provenance unknown in photo-log.csv (AGENTS.md §0c)"
  },
  {
    slot: "home-showcase-1",
    file: null,
    path: null,
    alt: null,
    credit: null,
    source_url: null,
    licence: null,
    is_approved: false,
    status: "placeholder",
    reason: "Provenance unknown in photo-log.csv (AGENTS.md §0c)"
  },
  {
    slot: "home-showcase-2",
    file: null,
    path: null,
    alt: null,
    credit: null,
    source_url: null,
    licence: null,
    is_approved: false,
    status: "placeholder",
    reason: "Provenance unknown in photo-log.csv (AGENTS.md §0c)"
  },
  {
    slot: "transfers-road",
    file: null,
    path: null,
    alt: null,
    credit: null,
    source_url: null,
    licence: null,
    is_approved: false,
    status: "placeholder",
    reason: "Provenance unknown in photo-log.csv (AGENTS.md §0c)"
  },
  {
    slot: "wayanad-card",
    file: null,
    path: null,
    alt: null,
    credit: null,
    source_url: null,
    licence: null,
    is_approved: false,
    status: "placeholder",
    reason: "No photo in source bundle"
  },
  {
    slot: "stay-second-room",
    file: null,
    path: null,
    alt: null,
    credit: null,
    source_url: null,
    licence: null,
    is_approved: false,
    status: "placeholder",
    reason: "No photo in source bundle"
  },
  {
    slot: "plain-vehicle",
    file: null,
    path: null,
    alt: null,
    credit: null,
    source_url: null,
    licence: null,
    is_approved: false,
    status: "placeholder",
    reason: "No photo in source bundle"
  }
];

export function getApprovedPhoto(slot: string): PhotoManifestEntry | null {
  const item = PHOTO_MANIFEST.find((p) => p.slot === slot && p.is_approved && p.path);
  return item || null;
}
