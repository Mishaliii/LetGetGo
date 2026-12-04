import type {
  HotelProperty,
  HotelSearchParams,
  StaySortOption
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

export function getPropertyDistanceKm(property: HotelProperty): number {
  const center =
    DESTINATION_CENTERS[property.destination.toLowerCase()] || [9.9312, 76.2673];
  const dLat = toRadians(property.location.lat - center[0]);
  const dLng = toRadians(property.location.lng - center[1]);
  const lat1 = toRadians(center[0]);
  const lat2 = toRadians(property.location.lat);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
}

export function normalizeStaySort(raw?: string | null): StaySortOption {
  if (
    raw === "price_asc" ||
    raw === "distance" ||
    raw === "top_viewed" ||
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

export function sortHotelProperties(
  properties: HotelProperty[],
  sort?: StaySortOption | string | null
): HotelProperty[] {
  const normalized = normalizeStaySort(sort);
  const list = [...properties];

  if (normalized === "price_asc") {
    return list.sort((a, b) => a.startingPriceInr - b.startingPriceInr);
  }
  if (normalized === "distance") {
    return list.sort(
      (a, b) => getPropertyDistanceKm(a) - getPropertyDistanceKm(b)
    );
  }
  if (normalized === "top_viewed") {
    return list.sort((a, b) => {
      const aViews = a.viewCount ?? a.reviewCount ?? 0;
      const bViews = b.viewCount ?? b.reviewCount ?? 0;
      if (bViews !== aViews) return bViews - aViews;
      return a.startingPriceInr - b.startingPriceInr;
    });
  }
  if (normalized === "rating_desc") {
    return list.sort(
      (a, b) => (b.ratingScore ?? 0) - (a.ratingScore ?? 0)
    );
  }

  return list;
}
