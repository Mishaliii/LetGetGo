export interface FlightSegment {
  carrierName: string;
  carrierCode: string;
  flightNumber: string;
  origin: string;
  originAirport: string;
  destination: string;
  destinationAirport: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  aircraft: string;
  cabinClass: string;
}

export interface FlightPriceBreakdown {
  baseFarePaise: number;
  taxesPaise: number;
  feesPaise: number;
  totalPaise: number;
  totalInr: number;
  currency: "INR";
}

export interface FlightFareOptionFeature {
  label: string;
  included: boolean | string;
}

export interface FlightFareOption {
  tier: "basic" | "standard" | "premium";
  title: string;
  priceDeltaPaise: number;
  priceDeltaInr: number;
  isDemo?: boolean;
  features: FlightFareOptionFeature[];
  termsNote?: string;
}

export interface FlightOffer {
  id: string;
  airline: string;
  airlineCode: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  stops: number;
  stopoverAirports?: string[];
  segments: FlightSegment[];
  price: FlightPriceBreakdown;
  isDemo: boolean;
  createdAt: string;
  expiresAt: string;
  seatsRemaining: number;
  baggage: {
    cabin: string;
    checkin: string;
  };
  cancellationPolicy: {
    refundable: boolean;
    refundTerms: string;
    penaltyFeePaise: number;
  };
  sellerDisclosure: string;
  /** Optional provider capability fields (rendered only when returned by provider). */
  multiFlightCheckIn?: boolean;
  returnDepartureTime?: string;
  returnArrivalTime?: string;
  meals?: string;
  emi?: {
    monthlyInr: number;
    label?: string;
  };
  fareOptions?: FlightFareOption[];
}

export type DepartureTimeWindow =
  | "all"
  | "early_morning"
  | "morning"
  | "afternoon"
  | "evening";

export type FlightSortOption =
  | "recommended"
  | "price"
  | "duration"
  | "departure"
  | "arrival"
  | "cheapest"
  | "fastest"
  | "earliest"
  | "reset";

export interface FlightSearchParams {
  origin: string;
  destination: string;
  date: string;
  returnDate?: string;
  passengers: number;
  tripType: "oneway" | "roundtrip";
  stops?: string; // 'all' | '0' | '1' | '2' | '2+' (or comma-separated)
  airline?: string; // 'all' | carrierCode
  sort?: FlightSortOption;
  maxPrice?: number;
  departureWindow?: DepartureTimeWindow;
}

export interface FlightSearchResult {
  offers: FlightOffer[];
  totalCount: number;
  dateFares: Record<string, number>;
  origin: string;
  destination: string;
  date: string;
  isDemo: boolean;
  providerName: string;
}

export interface FlightProvider {
  name: string;
  isDemo: boolean;
  search(params: FlightSearchParams): Promise<FlightSearchResult>;
  getOffer(offerId: string, passengers?: number): Promise<FlightOffer | null>;
  getDateFares(origin: string, destination: string, baseDate: string): Promise<Record<string, number>>;
}
