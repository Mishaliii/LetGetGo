import { describe, it, expect, beforeEach, afterEach } from "vitest";
import {
  getFlightProvider,
  DemoFlightProvider,
  PartnerFlightProvider,
  DEMO_AIRLINES,
  normalizeFlightSort
} from "../src/flights";

describe("FlightProvider & Demo Isolation (AGENTS.md §3b)", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it("resolves DemoFlightProvider when FLIGHT_PROVIDER=demo", () => {
    process.env.FLIGHT_PROVIDER = "demo";
    delete process.env.NODE_ENV;

    const provider = getFlightProvider();
    expect(provider).toBeInstanceOf(DemoFlightProvider);
    expect(provider?.isDemo).toBe(true);
  });

  it("resolves PartnerFlightProvider when FLIGHT_PROVIDER=partner", () => {
    process.env.FLIGHT_PROVIDER = "partner";

    const provider = getFlightProvider();
    expect(provider).toBeInstanceOf(PartnerFlightProvider);
    expect(provider?.isDemo).toBe(false);
  });

  it("refuses to run demo provider in production without ALLOW_DEMO_IN_PRODUCTION=true", () => {
    process.env.FLIGHT_PROVIDER = "demo";
    process.env.NODE_ENV = "production";
    delete process.env.ALLOW_DEMO_IN_PRODUCTION;

    expect(() => getFlightProvider()).toThrow(/AGENTS.md §3b Violation/);
  });

  it("allows demo provider in production when ALLOW_DEMO_IN_PRODUCTION=true is set", () => {
    process.env.FLIGHT_PROVIDER = "demo";
    process.env.NODE_ENV = "production";
    process.env.ALLOW_DEMO_IN_PRODUCTION = "true";

    const provider = getFlightProvider();
    expect(provider).toBeInstanceOf(DemoFlightProvider);
  });

  it("uses only fictional airline names and IATA codes (never real airlines)", () => {
    const carrierNames = DEMO_AIRLINES.map((a) => a.name.toLowerCase());
    const carrierCodes = DEMO_AIRLINES.map((a) => a.code.toUpperCase());

    // Never real airlines (IndiGo, Air India, SpiceJet, Vistara, Go First)
    expect(carrierNames).not.toContain("indigo");
    expect(carrierNames).not.toContain("air india");
    expect(carrierNames).not.toContain("spicejet");
    expect(carrierNames).not.toContain("vistara");
    expect(carrierNames).not.toContain("go first");

    // Invented names only
    expect(carrierNames).toContain("sample air");
    expect(carrierNames).toContain("emerald skies");
    expect(carrierCodes).toContain("SA");
  });

  it("returns search results with total fare in INR and isDemo flag", async () => {
    const provider = new DemoFlightProvider();
    const result = await provider.search({
      origin: "DEL",
      destination: "COK",
      date: "2026-12-01",
      passengers: 2,
      tripType: "oneway"
    });

    expect(result.offers.length).toBeGreaterThan(0);
    expect(result.isDemo).toBe(true);

    const firstOffer = result.offers[0]!;
    expect(firstOffer.isDemo).toBe(true);
    expect(firstOffer.price.currency).toBe("INR");
    expect(firstOffer.price.totalInr).toBeGreaterThan(0);
    expect(firstOffer.price.totalPaise).toBe(firstOffer.price.totalInr * 100);
    expect(firstOffer.airline).toMatch(/Sample Air|Emerald Skies|Malabar Skyways|Coastal Wings/);
  });

  it("returns 7-day date strip fares starting at max(selectedDate, Asia/Kolkata today) using fixed clock", async () => {
    const {
      getKolkataTodayIsoDate,
      getFareCalendarDates,
      formatFlightDateReadable
    } = await import("../src/flights/dates");

    // 2026-12-07T19:00:00Z is already 2026-12-08T00:30:00+05:30 in Asia/Kolkata
    const fixedClock = new Date("2026-12-07T19:00:00.000Z");
    expect(getKolkataTodayIsoDate(fixedClock)).toBe("2026-12-08");
    expect(formatFlightDateReadable("2026-12-08")).toBe("Tue 8 Dec");

    const provider = new DemoFlightProvider();

    // Past selectedDate ("2026-12-05") clamps to Asia/Kolkata today ("2026-12-08") -> 7 days forward
    const clampedFares = await provider.getDateFares("DEL", "COK", "2026-12-05", fixedClock);
    const clampedDates = Object.keys(clampedFares);
    expect(clampedDates).toEqual([
      "2026-12-08",
      "2026-12-09",
      "2026-12-10",
      "2026-12-11",
      "2026-12-12",
      "2026-12-13",
      "2026-12-14"
    ]);
    for (const d of clampedDates) {
      expect(d >= "2026-12-08").toBe(true);
      expect(clampedFares[d]).toBeGreaterThan(0);
    }

    // Future selectedDate ("2026-12-15") starts at "2026-12-15" -> next 7 days
    const futureDates = getFareCalendarDates("2026-12-15", fixedClock);
    expect(futureDates).toEqual([
      "2026-12-15",
      "2026-12-16",
      "2026-12-17",
      "2026-12-18",
      "2026-12-19",
      "2026-12-20",
      "2026-12-21"
    ]);
    const futureFares = await provider.getDateFares("DEL", "COK", "2026-12-15", fixedClock);
    expect(Object.keys(futureFares)).toEqual(futureDates);
  });

  it("returns offer with segments, baggage, cancellation policy and seller disclosure", async () => {
    const provider = new DemoFlightProvider();
    const searchRes = await provider.search({
      origin: "BOM",
      destination: "COK",
      date: "2026-12-10",
      passengers: 1,
      tripType: "oneway"
    });

    const offerId = searchRes.offers[0]!.id;
    const offer = await provider.getOffer(offerId);

    expect(offer).not.toBeNull();
    expect(offer?.id).toBe(offerId);
    expect(offer?.segments.length).toBeGreaterThan(0);
    expect(offer?.baggage.cabin).toContain("7 kg");
    expect(offer?.cancellationPolicy.refundable).toBe(true);
    expect(offer?.sellerDisclosure).toContain("Demo mode");
  });

  it("filters offers by departureWindow (morning, afternoon, evening)", async () => {
    const provider = new DemoFlightProvider();

    const morning = await provider.search({
      origin: "DEL",
      destination: "COK",
      date: "2026-12-05",
      passengers: 1,
      tripType: "oneway",
      departureWindow: "morning"
    });
    expect(morning.offers.length).toBeGreaterThan(0);
    for (const o of morning.offers) {
      expect(parseInt(o.departureTime.split(":")[0]!, 10)).toBeLessThan(12);
    }

    const afternoon = await provider.search({
      origin: "DEL",
      destination: "COK",
      date: "2026-12-05",
      passengers: 1,
      tripType: "oneway",
      departureWindow: "afternoon"
    });
    expect(afternoon.offers.length).toBeGreaterThan(0);
    for (const o of afternoon.offers) {
      const h = parseInt(o.departureTime.split(":")[0]!, 10);
      expect(h).toBeGreaterThanOrEqual(12);
      expect(h).toBeLessThan(18);
    }

    const evening = await provider.search({
      origin: "DEL",
      destination: "COK",
      date: "2026-12-05",
      passengers: 1,
      tripType: "oneway",
      departureWindow: "evening"
    });
    expect(evening.offers.length).toBeGreaterThan(0);
    for (const o of evening.offers) {
      expect(parseInt(o.departureTime.split(":")[0]!, 10)).toBeGreaterThanOrEqual(18);
    }

    const earlyMorning = await provider.search({
      origin: "DEL",
      destination: "COK",
      date: "2026-12-05",
      passengers: 1,
      tripType: "oneway",
      departureWindow: "early_morning"
    });
    for (const o of earlyMorning.offers) {
      expect(parseInt(o.departureTime.split(":")[0]!, 10)).toBeLessThan(6);
    }
  });

  it("supports Slice D4 canonical sort options (departure, duration, arrival, price, recommended) and legacy aliases", async () => {
    expect(normalizeFlightSort("cheapest")).toBe("price");
    expect(normalizeFlightSort("fastest")).toBe("duration");
    expect(normalizeFlightSort("earliest")).toBe("departure");

    const provider = new DemoFlightProvider();

    const byPrice = await provider.search({
      origin: "DEL",
      destination: "COK",
      date: "2026-12-05",
      passengers: 1,
      tripType: "oneway",
      sort: "price"
    });
    for (let i = 1; i < byPrice.offers.length; i++) {
      expect(byPrice.offers[i]!.price.totalInr).toBeGreaterThanOrEqual(
        byPrice.offers[i - 1]!.price.totalInr
      );
    }

    const byArrival = await provider.search({
      origin: "DEL",
      destination: "COK",
      date: "2026-12-05",
      passengers: 1,
      tripType: "oneway",
      sort: "arrival"
    });
    for (let i = 1; i < byArrival.offers.length; i++) {
      expect(
        byArrival.offers[i]!.arrivalTime.localeCompare(byArrival.offers[i - 1]!.arrivalTime)
      ).toBeGreaterThanOrEqual(0);
    }

    const byRecommended = await provider.search({
      origin: "DEL",
      destination: "COK",
      date: "2026-12-05",
      passengers: 1,
      tripType: "oneway",
      sort: "recommended"
    });
    expect(byRecommended.offers[0]!.stops).toBe(0);
  });
});
