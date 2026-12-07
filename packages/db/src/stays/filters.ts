import type {
  HotelProperty,
  HotelSearchParams,
  NearbyLandmark,
  StaySortOption,
  StayWellnessGroup
} from "./types";

const DESTINATION_CENTERS: Record<string, [number, number]> = {
  munnar: [10.0889, 77.0595],
  kochi: [9.9312, 76.2673],
  alappuzha: [9.4981, 76.3388],
  wayanad: [11.605, 76.083],
  varkala: [8.7379, 76.7163],
  kumarakom: [9.6175, 76.43],
  kovalam: [8.4004, 76.979]
};

const EARTH_RADIUS_KM = 6371;

function toRadians(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function calculateHaversineKm(
  lat1Deg: number,
  lng1Deg: number,
  lat2Deg: number,
  lng2Deg: number
): number {
  const dLat = toRadians(lat2Deg - lat1Deg);
  const dLng = toRadians(lng2Deg - lng1Deg);
  const lat1 = toRadians(lat1Deg);
  const lat2 = toRadians(lat2Deg);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
}

export function resolveDestinationCoords(destination?: string | null): [number, number] | null {
  const q = (destination || "").trim().toLowerCase();
  if (!q || q === "all") return null;
  if (DESTINATION_CENTERS[q]) return DESTINATION_CENTERS[q]!;
  for (const [key, coords] of Object.entries(DESTINATION_CENTERS)) {
    if (q.includes(key) || key.includes(q)) return coords;
  }
  return null;
}

export function getPropertyDistanceKm(
  property: HotelProperty,
  referenceCoords?: [number, number] | null,
  destinationQuery?: string | null
): number {
  const center =
    referenceCoords ||
    resolveDestinationCoords(destinationQuery) ||
    DESTINATION_CENTERS[property.destination.toLowerCase()] ||
    [9.9312, 76.2673];
  return calculateHaversineKm(
    center[0],
    center[1],
    property.location.lat,
    property.location.lng
  );
}

export interface PlaceCoordinateCandidate {
  id: string;
  name: string;
  area?: string | null;
  place_type?: string | null;
  lat: number | null;
  lng: number | null;
}

export function buildNearbyLandmarksFromCoordinates(
  origin: { lat: number; lng: number },
  places: PlaceCoordinateCandidate[],
  limit = 5
): NearbyLandmark[] {
  if (
    !Number.isFinite(origin.lat) ||
    !Number.isFinite(origin.lng) ||
    !Array.isArray(places)
  ) {
    return [];
  }

  return places
    .filter(
      (p) =>
        typeof p.lat === "number" &&
        typeof p.lng === "number" &&
        Number.isFinite(p.lat) &&
        Number.isFinite(p.lng) &&
        !(p.lat === 0 && p.lng === 0)
    )
    .map((p) => {
      const km = calculateHaversineKm(origin.lat, origin.lng, p.lat!, p.lng!);
      return {
        id: p.id,
        name: p.name,
        area: p.area ?? null,
        placeType: p.place_type ?? null,
        lat: p.lat!,
        lng: p.lng!,
        distanceKm: Math.round(km * 100) / 100
      };
    })
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, Math.max(0, limit));
}

export function extractStayWellnessGroups(
  property: Pick<HotelProperty, "amenities" | "wellness">
): StayWellnessGroup[] {
  if (property.wellness && property.wellness.length > 0) {
    return property.wellness.filter((g) => g.items.length > 0);
  }

  const groups: StayWellnessGroup[] = [];
  if (property.amenities.includes("Ayurvedic Spa")) {
    groups.push({
      title: "Spa & Ayurveda",
      items: ["Ayurvedic Spa"]
    });
  }
  if (property.amenities.includes("Swimming Pool")) {
    groups.push({
      title: "Water & Pool",
      items: ["Swimming Pool"]
    });
  }
  return groups;
}

export function normalizeStaySort(raw?: string | null): StaySortOption {
  if (
    raw === "price_asc" ||
    raw === "distance" ||
    raw === "rating_desc" ||
    raw === "recommended"
  ) {
    return raw;
  }
  return "recommended";
}

export function filterHotelProperties(
  properties: HotelProperty[],
  params: Pick<
    HotelSearchParams,
    | "destination"
    | "location"
    | "propertyTypes"
    | "amenities"
    | "minPrice"
    | "maxPrice"
    | "minRating"
  >
): HotelProperty[] {
  let filtered = [...properties];

  const destinationQuery = (params.destination || "").trim().toLowerCase();
  if (destinationQuery && destinationQuery !== "all") {
    filtered = filtered.filter(
      (p) =>
        p.name.toLowerCase().includes(destinationQuery) ||
        p.destination.toLowerCase().includes(destinationQuery) ||
        p.area.toLowerCase().includes(destinationQuery) ||
        p.location.address.toLowerCase().includes(destinationQuery) ||
        destinationQuery.includes(p.destination.toLowerCase())
    );
  }

  const locationQuery = (params.location || "").trim().toLowerCase();
  if (locationQuery && locationQuery !== "all") {
    filtered = filtered.filter(
      (p) =>
        p.destination.toLowerCase().includes(locationQuery) ||
        p.area.toLowerCase().includes(locationQuery) ||
        p.location.address.toLowerCase().includes(locationQuery)
    );
  }

  if (params.propertyTypes && params.propertyTypes.length > 0) {
    const allowed = params.propertyTypes
      .map((t) => t.trim().toLowerCase())
      .filter((t) => t && t !== "all");
    if (allowed.length > 0) {
      filtered = filtered.filter((p) =>
        allowed.includes(p.propertyType.toLowerCase())
      );
    }
  }

  if (params.amenities && params.amenities.length > 0) {
    filtered = filtered.filter((p) =>
      params.amenities!.every((a) =>
        p.amenities.some((pa) => pa.toLowerCase() === a.toLowerCase())
      )
    );
  }

  if (params.minRating && params.minRating > 0) {
    filtered = filtered.filter(
      (p) =>
        p.hasReviews &&
        p.reviewCount > 0 &&
        (p.ratingScore ?? 0) >= params.minRating!
    );
  }

  if (params.maxPrice && params.maxPrice > 0) {
    filtered = filtered.filter((p) => p.startingPriceInr <= params.maxPrice!);
  }

  if (params.minPrice && params.minPrice > 0) {
    filtered = filtered.filter((p) => p.startingPriceInr >= params.minPrice!);
  }

  return filtered;
}

export interface StayDistanceSortOptions {
  referenceCoords?: [number, number] | null;
  destination?: string | null;
}

export function sortHotelProperties(
  properties: HotelProperty[],
  sort?: StaySortOption | string | null,
  distanceOptions?: StayDistanceSortOptions
): HotelProperty[] {
  const normalized = normalizeStaySort(sort);
  const list = [...properties];

  if (normalized === "price_asc") {
    return list.sort((a, b) => a.startingPriceInr - b.startingPriceInr);
  }
  if (normalized === "distance") {
    return list.sort(
      (a, b) =>
        getPropertyDistanceKm(
          a,
          distanceOptions?.referenceCoords,
          distanceOptions?.destination
        ) -
        getPropertyDistanceKm(
          b,
          distanceOptions?.referenceCoords,
          distanceOptions?.destination
        )
    );
  }
  if (normalized === "rating_desc") {
    return list.sort(
      (a, b) => (b.ratingScore ?? 0) - (a.ratingScore ?? 0)
    );
  }

  return list;
}
