import type {
  TransferProvider,
  TransferOffer,
  TransferSearchParams,
  TransferSearchResult
} from './types';
import {
  DEMO_TRANSFER_ROUTES,
  DEMO_TRANSFER_VEHICLE_TYPES,
  DEMO_TRANSFER_PRICES,
  type DemoTransferRoute
} from '../seed/demo/transfers';

export class DemoTransferProvider implements TransferProvider {
  public readonly name = 'DemoTransferProvider';
  public readonly isDemo = true;

  public async search(params: TransferSearchParams): Promise<TransferSearchResult> {
    const rawOrigin = (params.origin || 'COK').toUpperCase().trim();
    const rawDest = (params.destination || 'MUNNAR').toUpperCase().trim();

    // 1. Find matching route by code or name
    let matchedRoute: DemoTransferRoute | undefined = DEMO_TRANSFER_ROUTES.find((r) => {
      const matchOrig =
        r.originCode.toUpperCase() === rawOrigin ||
        r.originName.toUpperCase().includes(rawOrigin) ||
        r.slug.toUpperCase().startsWith(rawOrigin);
      const matchDst =
        r.destinationCode.toUpperCase() === rawDest ||
        r.destinationName.toUpperCase().includes(rawDest) ||
        r.slug.toUpperCase().endsWith(rawDest);
      return matchOrig && matchDst;
    });

    // Fallback: match either origin or default to first route (COK -> Munnar)
    if (!matchedRoute) {
      matchedRoute = DEMO_TRANSFER_ROUTES.find((r) =>
        r.originCode.toUpperCase() === rawOrigin || r.destinationCode.toUpperCase() === rawDest
      ) || DEMO_TRANSFER_ROUTES[0]!;
    }

    const passengers = Math.max(1, params.passengers || 1);

    // 2. Build offers for each vehicle type
    const offers: TransferOffer[] = DEMO_TRANSFER_VEHICLE_TYPES
      .filter((v) => v.passengerCapacity >= Math.min(passengers, 12))
      .map((vehicle) => {
        const priceInfo = DEMO_TRANSFER_PRICES.find(
          (p) => p.routeSlug === matchedRoute!.slug && p.vehicleCode === vehicle.code
        ) || {
          baseFarePaise: 250000,
          tollIncluded: true,
          nightSurchargePaise: 25000
        };

        const totalAmountPaise = priceInfo.baseFarePaise;
        const totalAmountInr = Math.round(totalAmountPaise / 100);

        return {
          id: `${matchedRoute!.slug}-${vehicle.code}`,
          routeSlug: matchedRoute!.slug,
          originName: matchedRoute!.originName,
          originCode: matchedRoute!.originCode,
          destinationName: matchedRoute!.destinationName,
          destinationCode: matchedRoute!.destinationCode,
          distanceKm: matchedRoute!.distanceKm,
          typicalDurationMinutes: matchedRoute!.typicalDurationMinutes,
          originCoords: matchedRoute!.originCoords,
          destCoords: matchedRoute!.destCoords,
          vehicle: {
            id: vehicle.id,
            code: vehicle.code,
            name: vehicle.name,
            description: vehicle.description,
            passengerCapacity: vehicle.passengerCapacity,
            luggageCapacity: vehicle.luggageCapacity,
            badge: vehicle.badge,
            features: vehicle.features
          },
          pricing: {
            baseFarePaise: priceInfo.baseFarePaise,
            baseFareInr: Math.round(priceInfo.baseFarePaise / 100),
            tollIncluded: priceInfo.tollIncluded,
            nightSurchargePaise: priceInfo.nightSurchargePaise,
            totalAmountPaise,
            totalAmountInr,
            currency: 'INR'
          },
          isDemo: true,
          sampleLabel: 'Sample Fare (Demo)'
        };
      });

    return {
      route: matchedRoute,
      offers,
      source: 'demo',
      isDemo: true
    };
  }
}
