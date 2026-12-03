import type {
  FlightProvider,
  FlightOffer,
  FlightSearchParams,
  FlightSearchResult
} from "./types";

/**
 * Real Partner Flight Provider (Stub)
 * Used when FLIGHT_PROVIDER=partner in live production.
 */
export class PartnerFlightProvider implements FlightProvider {
  public readonly name = "PartnerFlightProvider";
  public readonly isDemo = false;

  public async search(params: FlightSearchParams): Promise<FlightSearchResult> {
    // In current phase, real partner API feed is pending lead commercial agreement
    return {
      offers: [],
      totalCount: 0,
      dateFares: {},
      origin: params.origin,
      destination: params.destination,
      date: params.date,
      isDemo: false,
      providerName: this.name
    };
  }

  public async getOffer(_offerId: string, _passengers?: number): Promise<FlightOffer | null> {
    return null;
  }

  public async getDateFares(
    _origin: string,
    _destination: string,
    _baseDate: string
  ): Promise<Record<string, number>> {
    return {};
  }
}
