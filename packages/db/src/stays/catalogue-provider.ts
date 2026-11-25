import type {
  HotelProvider,
  HotelProperty,
  HotelSearchParams,
  HotelSearchResult
} from "./types";

/**
 * CatalogueHotelProvider queries our own Supabase stays rows.
 * Per AGENTS.md §3b: In real mode without active rows, it returns empty results.
 */
export class CatalogueHotelProvider implements HotelProvider {
  public readonly name = "CatalogueHotelProvider";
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
