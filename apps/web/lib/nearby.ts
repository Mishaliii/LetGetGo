export interface NearbyDestinationItem {
  id: string;
  slug: string;
  name: string;
  district: string;
  tagline: string | null;
  lat: number;
  lng: number;
  imageUrl: string | null;
}

export interface NearbyRankedDestination extends NearbyDestinationItem {
  distanceKm: number;
}

const EARTH_RADIUS_KM = 6371;

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/**
 * Computes great-circle distance in kilometres between two coordinates.
 */
export function haversineDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(EARTH_RADIUS_KM * c * 10) / 10;
}

export function sortDestinationsByDistance(
  destinations: NearbyDestinationItem[],
  userLat: number,
  userLng: number,
  limit = 4
): NearbyRankedDestination[] {
  return destinations
    .map((dest) => ({
      ...dest,
      distanceKm: haversineDistanceKm(userLat, userLng, dest.lat, dest.lng)
    }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, limit);
}
