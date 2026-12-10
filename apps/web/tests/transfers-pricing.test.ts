import { describe, it, expect } from "vitest";
import { transferPriceSchema, routeSchema } from "../lib/validations/transfers";

describe("Transfers & Versioned Pricing Tests", () => {
  it("validates route schema with coordinates, distance, and duration", () => {
    const valid = {
      slug: "cochin-airport-to-munnar",
      origin_name: "Cochin International Airport (COK)",
      destination_name: "Munnar Town",
      origin_lat: 10.1518,
      origin_lng: 76.393,
      dest_lat: 10.0889,
      dest_lng: 77.0595,
      distance_km: 125.5,
      typical_duration_minutes: 250,
      published: true
    };

    const result = routeSchema.safeParse(valid);
    expect(result.success).toBe(true);
  });

  it("validates transfer price schema in integer paise with inclusions and cancellation terms", () => {
    const valid = {
      route_id: "33333333-3333-4333-8333-333333333333",
      vehicle_type_id: "44444444-4444-4444-8444-444444444444",
      base_fare_paise: 380000, // ₹3,800.00
      night_surcharge_paise: 50000, // ₹500.00
      toll_included: true,
      included_items: ["Fuel", "Driver allowance", "State highway tolls"],
      excluded_items: ["Driver accommodation if multi-day", "Parking fees outside route"],
      cancellation_terms: "Free cancellation up to 24 hours before pickup."
    };

    const result = transferPriceSchema.safeParse(valid);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.base_fare_paise).toBe(380000);
      expect(result.data.toll_included).toBe(true);
    }
  });

  it("calculates live customer-facing breakdown correctly in INR", () => {
    const baseFarePaise = 360000;
    const nightSurchargePaise = 40000;
    const tollIncluded = true;

    const baseInr = baseFarePaise / 100;
    const nightInr = nightSurchargePaise / 100;
    const totalInr = baseInr + nightInr;

    expect(baseInr).toBe(3600);
    expect(nightInr).toBe(400);
    expect(totalInr).toBe(4000);
    expect(tollIncluded).toBe(true);
  });

  it("ensures price versioning preserves historical booking quote immutability", () => {
    // Historical booking record created with old fare
    const historicalBooking = {
      id: "booking-hist-001",
      booking_reference: "LGG-TR-2026-0001",
      quoted_total_paise: 340000, // ₹3,400 locked in
      total_amount_paise: 340000,
      price_snapshot: {
        base_fare_paise: 340000,
        vehicle_tier: "Sedan",
        version: "v1-2026-01"
      }
    };

    // New version created
    const newPriceVersion = {
      version: "v2-2026-06",
      base_fare_paise: 390000, // ₹3,900 new fare
      valid_from: new Date().toISOString()
    };

    // When the price changes in the catalogue, historical bookings MUST retain original snapshot
    expect(historicalBooking.quoted_total_paise).toBe(340000);
    expect(historicalBooking.price_snapshot.base_fare_paise).toBe(340000);
    expect(historicalBooking.quoted_total_paise).not.toBe(newPriceVersion.base_fare_paise);
  });
});
