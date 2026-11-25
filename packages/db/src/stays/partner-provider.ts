import type {
  HotelProvider,
  HotelProperty,
  HotelSearchParams,
  HotelSearchResult
} from "./types";

/**
 * PartnerHotelProvider is a placeholder for future live affiliate / supplier API feeds.
 * Per AGENTS.md §3b: Real mode never shows invented fares. When no live provider API is wired,
 * it returns empty results so the UI displays the "Search through our partner" state.
 */
export class PartnerHotelProvider implements HotelProvider {
  public readonly name = "PartnerHotelProvider";
  public readonly isDemo = false;

  public async search(params: HotelSearchParams): Promise<HotelSearchResult> {
    const checkin = params.checkin || new Date().toISOString().split("T")[0]!;
    const checkout = params.checkout || new Date().toISOString().split("T")[0]!;
    return {
      properties: [],
      totalResults: 0,
      destination: params.destination || "Kerala",
      checkin,
      checkout,
      nights: 1,
      guests: params.guests || 2,
      roomsCount: params.rooms || 1,
      isDemo: false
    };
  }

  public async getPropertyBySlug(): Promise<HotelProperty | null> {
    return null;
  }
}
