import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../types/database';
import type {
  TransferProvider,
  TransferOffer,
  TransferSearchParams,
  TransferSearchResult
} from './types';
import { DemoTransferProvider } from './demo-provider';
import type { DemoTransferRoute } from '../seed/demo/transfers';

export class CatalogueTransferProvider implements TransferProvider {
  public readonly name = 'CatalogueTransferProvider';
  public readonly isDemo = false;

  constructor(private supabase: SupabaseClient<Database>) {}

  public async search(params: TransferSearchParams): Promise<TransferSearchResult> {
    const rawOrigin = (params.origin || 'COK').toUpperCase().trim();
    const rawDest = (params.destination || 'MUNNAR').toUpperCase().trim();

    try {
      // Find published non-synthetic route
      const { data: routes, error: routeError } = await this.supabase
        .from('transfer_routes')
        .select('*')
        .eq('published', true)
        .not('slug', 'ilike', 'c6-route-%')
        .not('slug', 'ilike', 'c9-route-%')
        .or(`slug.ilike.%${rawOrigin}%${rawDest}%,origin_name.ilike.%${rawOrigin}%,destination_name.ilike.%${rawDest}%`)
        .limit(1);

      if (routeError || !routes || routes.length === 0) {
        // Fall back gracefully to demo provider if allowed
        const demoProvider = new DemoTransferProvider();
        return demoProvider.search(params);
      }

      const routeRow = routes[0]!;

      // Fetch prices and vehicle types
      const { data: prices, error: priceError } = await this.supabase
        .from('transfer_prices')
        .select('*, transfer_vehicle_types(*)')
        .eq('route_id', routeRow.id);

      if (priceError || !prices || prices.length === 0) {
        const demoProvider = new DemoTransferProvider();
        return demoProvider.search(params);
      }

      const route: DemoTransferRoute = {
        id: routeRow.id,
        slug: routeRow.slug,
        originName: routeRow.origin_name,
        originCode: routeRow.slug.split('-')[0]?.toUpperCase() || 'COK',
        destinationName: routeRow.destination_name,
        destinationCode: routeRow.slug.split('-')[1]?.toUpperCase() || 'MUNNAR',
        originCoords: [routeRow.origin_lng, routeRow.origin_lat],
        destCoords: [routeRow.dest_lng, routeRow.dest_lat],
        distanceKm: Number(routeRow.distance_km),
        typicalDurationMinutes: routeRow.typical_duration_minutes,
        highwayName: 'National & State Highways',
        description: `Verified fixed-price transfer from ${routeRow.origin_name} to ${routeRow.destination_name}.`
      };

      const offers: TransferOffer[] = (prices as unknown as Array<{
        base_fare_paise: number;
        toll_included: boolean;
        night_surcharge_paise: number;
        transfer_vehicle_types: {
          id: string;
          code: 'sedan' | 'innova' | 'tempo';
          name: string;
          description: string | null;
          passenger_capacity: number;
          luggage_capacity: number;
        };
      }>).map((item) => {
        const v = item.transfer_vehicle_types;
        const totalAmountPaise = Number(item.base_fare_paise);
        const totalAmountInr = Math.round(totalAmountPaise / 100);

        return {
          id: `${routeRow.slug}-${v.code}`,
          routeSlug: routeRow.slug,
          originName: routeRow.origin_name,
          originCode: route.originCode,
          destinationName: routeRow.destination_name,
          destinationCode: route.destinationCode,
          distanceKm: Number(routeRow.distance_km),
          typicalDurationMinutes: routeRow.typical_duration_minutes,
          originCoords: route.originCoords,
          destCoords: route.destCoords,
          vehicle: {
            id: v.id,
            code: v.code,
            name: v.name,
            description: v.description || 'Verified Kerala transfer vehicle',
            passengerCapacity: v.passenger_capacity,
            luggageCapacity: v.luggage_capacity,
            badge: 'Verified Vehicle',
            features: ['AC Comfort', 'Driver included', 'Tolls Included']
          },
          pricing: {
            baseFarePaise: Number(item.base_fare_paise),
            baseFareInr: Math.round(Number(item.base_fare_paise) / 100),
            tollIncluded: item.toll_included,
            nightSurchargePaise: Number(item.night_surcharge_paise || 0),
            totalAmountPaise,
            totalAmountInr,
            currency: 'INR'
          },
          isDemo: false
        };
      });

      return {
        route,
        offers,
        source: 'database',
        isDemo: false
      };
    } catch {
      const demoProvider = new DemoTransferProvider();
      return demoProvider.search(params);
    }
  }
}
