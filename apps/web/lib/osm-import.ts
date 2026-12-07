export interface OsmTargetDestination {
  key: string;
  dbSlug: string;
  dbFallbackSlug?: string;
  label: string;
  lat: number;
  lng: number;
  radiusMeters: number;
}

export const OSM_TARGET_DESTINATIONS: OsmTargetDestination[] = [
  {
    key: "munnar",
    dbSlug: "munnar",
    label: "Munnar",
    lat: 10.0889,
    lng: 77.0595,
    radiusMeters: 9000
  },
  {
    key: "kochi",
    dbSlug: "kochi",
    label: "Kochi",
    lat: 9.9312,
    lng: 76.2673,
    radiusMeters: 8000
  },
  {
    key: "fort-kochi",
    dbSlug: "fort-kochi",
    dbFallbackSlug: "kochi",
    label: "Fort Kochi",
    lat: 9.9658,
    lng: 76.2421,
    radiusMeters: 3500
  },
  {
    key: "alappuzha",
    dbSlug: "alappuzha",
    label: "Alappuzha",
    lat: 9.4981,
    lng: 76.3388,
    radiusMeters: 7000
  },
  {
    key: "wayanad",
    dbSlug: "wayanad",
    label: "Wayanad",
    lat: 11.605,
    lng: 76.083,
    radiusMeters: 15000
  },
  {
    key: "varkala",
    dbSlug: "varkala",
    label: "Varkala",
    lat: 8.7379,
    lng: 76.7163,
    radiusMeters: 5000
  },
  {
    key: "kumarakom",
    dbSlug: "kumarakom",
    label: "Kumarakom",
    lat: 9.6175,
    lng: 76.43,
    radiusMeters: 6000
  },
  {
    key: "kovalam",
    dbSlug: "kovalam",
    label: "Kovalam",
    lat: 8.4004,
    lng: 76.979,
    radiusMeters: 5000
  }
];

export const OSM_SOURCE_NOTE = "OpenStreetMap contributors, ODbL";

export interface OverpassElement {
  type: "node" | "way" | "relation";
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

export interface DraftOsmPlaceRecord {
  destination_id: string;
  slug: string;
  name: string;
  name_ml: string | null;
  area: string | null;
  category: string;
  place_type: "attraction" | "food_spot";
  lat: number;
  lng: number;
  cuisine: string | null;
  opening_hours: null;
  opening_hours_verified: false;
  opening_hours_verified_at: null;
  editors_pick: false;
  source_note: typeof OSM_SOURCE_NOTE;
  source_reference: string;
  status: "draft";
}

export function buildOverpassPlacesQuery(target: OsmTargetDestination): string {
  const { lat, lng, radiusMeters } = target;
  return `
[out:json][timeout:25];
(
  node["tourism"~"^(attraction|viewpoint|museum|gallery)$"]["name"](around:${radiusMeters},${lat},${lng});
  way["tourism"~"^(attraction|viewpoint|museum|gallery)$"]["name"](around:${radiusMeters},${lat},${lng});
  node["natural"~"^(waterfall|peak|beach)$"]["name"](around:${radiusMeters},${lat},${lng});
  node["historic"]["name"](around:${radiusMeters},${lat},${lng});
  node["amenity"~"^(restaurant|cafe|fast_food)$"]["name"](around:${radiusMeters},${lat},${lng});
);
out center 40;
`.trim();
}

function slugifyPart(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
}

function resolveOsmCategoryAndType(tags: Record<string, string>): {
  category: string;
  placeType: "attraction" | "food_spot";
} | null {
  const amenity = (tags.amenity || "").toLowerCase();
  if (amenity === "restaurant" || amenity === "cafe" || amenity === "fast_food") {
    return {
      category:
        amenity === "cafe"
          ? "Cafe"
          : amenity === "fast_food"
          ? "Quick Bites"
          : "Restaurant",
      placeType: "food_spot"
    };
  }

  const tourism = (tags.tourism || "").toLowerCase();
  if (tourism === "viewpoint") return { category: "Viewpoint", placeType: "attraction" };
  if (tourism === "museum" || tourism === "gallery") {
    return { category: "Heritage & Museum", placeType: "attraction" };
  }
  if (tourism === "attraction") return { category: "Attraction", placeType: "attraction" };

  const natural = (tags.natural || "").toLowerCase();
  if (natural === "waterfall" || natural === "peak" || natural === "beach") {
    return { category: "Nature", placeType: "attraction" };
  }

  if (tags.historic) {
    return { category: "Historic Site", placeType: "attraction" };
  }

  return null;
}

/**
 * Maps Overpass OpenStreetMap elements into strictly unpublished DRAFT place records.
 * Never imports ratings, photos, or opening hours. Never sets status = 'published'.
 */
export function mapOsmElementsToDraftPlaces(
  elements: OverpassElement[],
  destinationId: string,
  defaultArea: string
): DraftOsmPlaceRecord[] {
  const seenRefs = new Set<string>();
  const results: DraftOsmPlaceRecord[] = [];

  for (const el of elements) {
    const tags = el.tags || {};
    const name = (tags.name || "").trim();
    if (!name) continue;

    const lat = el.lat ?? el.center?.lat;
    const lng = el.lon ?? el.center?.lon;
    if (
      typeof lat !== "number" ||
      typeof lng !== "number" ||
      !Number.isFinite(lat) ||
      !Number.isFinite(lng)
    ) {
      continue;
    }

    const mapped = resolveOsmCategoryAndType(tags);
    if (!mapped) continue;

    const ref = `osm:${el.type}/${el.id}`;
    if (seenRefs.has(ref)) continue;
    seenRefs.add(ref);

    const baseSlug = slugifyPart(name) || "place";
    const slug = `${baseSlug}-osm-${el.type[0]}${el.id}`;

    results.push({
      destination_id: destinationId,
      slug,
      name,
      name_ml: tags["name:ml"]?.trim() || null,
      area: tags["addr:suburb"]?.trim() || tags["addr:city"]?.trim() || defaultArea,
      category: mapped.category,
      place_type: mapped.placeType,
      lat,
      lng,
      cuisine: mapped.placeType === "food_spot" ? tags.cuisine?.trim() || null : null,
      opening_hours: null,
      opening_hours_verified: false,
      opening_hours_verified_at: null,
      editors_pick: false,
      source_note: OSM_SOURCE_NOTE,
      source_reference: ref,
      status: "draft"
    });
  }

  return results;
}
