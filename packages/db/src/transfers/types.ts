import type { Database } from '../types/database';
import type {
  DemoTransferRoute,
  DemoTransferVehicleType
} from '../seed/demo/transfers';

export type TransferRouteRow = Database['public']['Tables']['transfer_routes']['Row'];
export type TransferRouteInsert = Database['public']['Tables']['transfer_routes']['Insert'];
export type TransferRouteUpdate = Database['public']['Tables']['transfer_routes']['Update'];

export type TransferVehicleTypeRow = Database['public']['Tables']['transfer_vehicle_types']['Row'];
export type TransferVehicleTypeInsert = Database['public']['Tables']['transfer_vehicle_types']['Insert'];

export type TransferPriceRow = Database['public']['Tables']['transfer_prices']['Row'];
export type TransferPriceInsert = Database['public']['Tables']['transfer_prices']['Insert'];

export type BookingRow = Database['public']['Tables']['bookings']['Row'];
export type BookingInsert = Database['public']['Tables']['bookings']['Insert'];
export type BookingUpdate = Database['public']['Tables']['bookings']['Update'];

export type BookingEventRow = Database['public']['Tables']['booking_events']['Row'];

export interface TransferOffer {
  id: string; // unique key e.g. routeSlug + '-' + vehicleCode
  routeSlug: string;
  originName: string;
  originCode: string;
  destinationName: string;
  destinationCode: string;
  distanceKm: number;
  typicalDurationMinutes: number;
  originCoords: [number, number];
  destCoords: [number, number];
  vehicle: {
    id: string;
    code: 'sedan' | 'innova' | 'tempo';
    name: string;
    description: string;
    passengerCapacity: number;
    luggageCapacity: number;
    badge: string;
    features: string[];
  };
  pricing: {
    baseFarePaise: number;
    baseFareInr: number;
    tollIncluded: boolean;
    nightSurchargePaise: number;
    totalAmountPaise: number;
    totalAmountInr: number;
    currency: 'INR';
  };
  isDemo: boolean;
  sampleLabel?: string;
}

export interface TransferSearchParams {
  origin?: string;
  destination?: string;
  date?: string;
  time?: string;
  passengers?: number;
}

export interface TransferSearchResult {
  route: DemoTransferRoute | null;
  offers: TransferOffer[];
  source: 'database' | 'demo';
  isDemo: boolean;
}

export interface TransferProvider {
  readonly name: string;
  readonly isDemo: boolean;
  search(params: TransferSearchParams): Promise<TransferSearchResult>;
}

export interface CreateTransferBookingInput {
  routeSlug: string;
  vehicleCode: 'sedan' | 'innova' | 'tempo';
  pickupDatetimeUtc: string;
  pickupAddress: string;
  dropoffAddress: string;
  flightNumber?: string | null;
  passengerCount: number;
  luggageCount: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  notes?: string | null;
  totalAmountPaise: number;
}

export interface BookingWithDetails extends BookingRow {
  route?: TransferRouteRow | DemoTransferRoute | null;
  vehicle?: TransferVehicleTypeRow | DemoTransferVehicleType | null;
  events?: BookingEventRow[];
}
