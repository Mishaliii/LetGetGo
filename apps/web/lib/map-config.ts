export const DEFAULT_MAP_TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
export const DEFAULT_MAP_TILE_ATTRIBUTION = "© OpenStreetMap contributors";

/**
 * Resolves the raster tile URL and attribution string for MapLibre components.
 * Defaults to the public OpenStreetMap tile endpoint for light prototype use only.
 */
export function getMapTileConfig(): { tileUrl: string; attribution: string } {
  const rawUrl = process.env.NEXT_PUBLIC_MAP_TILE_URL?.trim();
  const rawAttribution = process.env.NEXT_PUBLIC_MAP_TILE_ATTRIBUTION?.trim();

  return {
    tileUrl: rawUrl && rawUrl.length > 0 ? rawUrl : DEFAULT_MAP_TILE_URL,
    attribution:
      rawAttribution && rawAttribution.length > 0
        ? rawAttribution
        : DEFAULT_MAP_TILE_ATTRIBUTION
  };
}
