import type {
  HotelProvider,
  HotelProperty,
  HotelSearchParams,
  HotelSearchResult
} from "./types";
import { DEMO_STAYS_CATALOG } from "../seed/demo/stays";
import { filterHotelProperties, sortHotelProperties } from "./filters";

function calculateNights(checkin?: string, checkout?: string): number {
  if (!checkin || !checkout) return 1;
  const start = new Date(checkin).getTime();
  const end = new Date(checkout).getTime();
  if (isNaN(start) || isNaN(end) || end <= start) return 1;
  return Math.max(1, Math.round((end - start) / (1000 * 60 * 60 * 24)));
}

export class DemoHotelProvider implements HotelProvider {
  public readonly name = "DemoHotelProvider";
  public readonly isDemo = true;

  public async search(params: HotelSearchParams): Promise<HotelSearchResult> {
    const checkin = params.checkin || new Date().toISOString().split("T")[0]!;
    // Default checkout 2 nights later
    const defaultEnd = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]!;
    const checkout = params.checkout || defaultEnd;
    const nights = calculateNights(checkin, checkout);
    const guests = Math.max(1, params.guests || 2);
    const roomsCount = Math.max(1, params.rooms || 1);

    let filtered = filterHotelProperties(DEMO_STAYS_CATALOG, params);
    filtered = sortHotelProperties(filtered, params.sort);

    return {
      properties: filtered,
      totalResults: filtered.length,
      destination: params.destination || "Kerala",
      checkin,
      checkout,
      nights,
      guests,
      roomsCount,
      isDemo: true
    };
  }

  public async getPropertyBySlug(
    slug: string,
    _options?: { checkin?: string; checkout?: string; guests?: number }
  ): Promise<HotelProperty | null> {
    const match = DEMO_STAYS_CATALOG.find((p) => p.slug === slug);
    if (!match) return null;
    return match;
  }
}
