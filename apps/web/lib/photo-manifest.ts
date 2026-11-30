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
    slot: "munnar-card",
    file: "munnar-tea-stream.jpg",
    path: "/photos/munnar-tea-stream.jpg",
    alt: "Lush green rolling tea plantation hills with a gentle mountain stream flowing in Munnar, Kerala",
    credit: "Gigin Krishnan",
    source_url: "https://unsplash.com/photos/qHj0sGMZJF0",
    licence: "Unsplash License",
    is_approved: true,
    caption: "Illustrative photo",
    dimensions: { width: 2400, height: 1467 }
  },
  {
    slot: "kovalam-card",
    file: "kovalam-lighthouse-bay.jpg",
    path: "/photos/kovalam-lighthouse-bay.jpg",
    alt: "Coastal shoreline and lighthouse bay with turquoise Arabian sea waters in Kovalam, Kerala",
    credit: "Dream Holidays",
    source_url: "https://unsplash.com/photos/C8Mz8FP_Zvc",
    licence: "Unsplash License",
    is_approved: true,
    caption: "Illustrative photo",
    dimensions: { width: 2400, height: 1352 }
  },
  {
    slot: "houseboat-package",
    file: "houseboat-sunset-silhouette.jpg",
    path: "/photos/houseboat-sunset-silhouette.jpg",
    alt: "Traditional wooden backwater houseboat silhouetted against a golden sunset sky on the backwaters",
    credit: "Anil Jose Xavier",
    source_url: "https://unsplash.com/photos/Tp-kViKErbw",
    licence: "Unsplash License",
    is_approved: true,
    caption: "Illustrative photo",
    dimensions: { width: 2400, height: 1689 }
  },
  {
    slot: "kumarakom-card",
    file: "houseboat-palms-canal.jpg",
    path: "/photos/houseboat-palms-canal.jpg",
    alt: "Traditional thatched houseboat cruising through a tranquil palm-fringed backwater canal",
    credit: "Abhishek Prasad",
    source_url: "https://unsplash.com/photos/ayFW56Rz5Cs",
    licence: "Unsplash License",
    is_approved: true,
    caption: "Illustrative photo",
    dimensions: { width: 2400, height: 1602 }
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
    slot: "coast-viewpoint-unverified",
    file: null,
    path: null,
    alt: null,
    credit: "Eshwar",
    source_url: "https://unsplash.com/photos/4UeDRhp2CWk",
    licence: "Unsplash License",
    is_approved: false,
    status: "rejected",
    reason: "Forbidden per AGENTS.md / C14f: not Kerala, cannot be used for any Kerala place"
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
    reason: "Provenance unknown in photo-log.csv (AGENTS.md §0c)"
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

export function getApprovedPhoto(slotName: string): PhotoManifestEntry | null {
  const entry = PHOTO_MANIFEST.find((p) => p.slot === slotName);
  if (!entry || !entry.is_approved || !entry.path) {
    return null;
  }
  return entry;
}
