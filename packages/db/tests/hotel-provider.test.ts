import { describe, it, expect, beforeEach, afterEach } from "vitest";
import {
  getHotelProvider,
  DemoHotelProvider,
  PartnerHotelProvider,
  calculateStayPrice,
  calculateHaversineKm,
  buildNearbyLandmarksFromCoordinates,
  extractStayWellnessGroups,
  DEMO_STAYS_CATALOG
} from "../src/stays";

describe("HotelProvider & DemoHotelProvider Specification", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it("resolves DemoHotelProvider by default when HOTEL_PROVIDER is unset", () => {
    delete process.env["HOTEL_PROVIDER"];
    process.env["NODE_ENV"] = "development";
    const provider = getHotelProvider();
    expect(provider).not.toBeNull();
    expect(provider?.name).toBe("DemoHotelProvider");
    expect(provider?.isDemo).toBe(true);
  });

  it("resolves PartnerHotelProvider when HOTEL_PROVIDER=partner", () => {
    process.env["HOTEL_PROVIDER"] = "partner";
    const provider = getHotelProvider();
    expect(provider).toBeInstanceOf(PartnerHotelProvider);
    expect(provider?.isDemo).toBe(false);
  });

  it("returns null when HOTEL_PROVIDER is set to unknown or disabled", () => {
    process.env["HOTEL_PROVIDER"] = "none";
    const provider = getHotelProvider();
    expect(provider).toBeNull();
  });

  it("throws loud error in production if HOTEL_PROVIDER=demo and ALLOW_DEMO_IN_PRODUCTION is not set", () => {
    process.env["NODE_ENV"] = "production";
    process.env["HOTEL_PROVIDER"] = "demo";
    delete process.env["ALLOW_DEMO_IN_PRODUCTION"];

    expect(() => getHotelProvider()).toThrow(
      /AGENTS\.md §3b Violation: A production build refuses to run with HOTEL_PROVIDER=demo/
    );
  });

  it("permits DemoHotelProvider in production when ALLOW_DEMO_IN_PRODUCTION=true", () => {
    process.env["NODE_ENV"] = "production";
    process.env["HOTEL_PROVIDER"] = "demo";
    process.env["ALLOW_DEMO_IN_PRODUCTION"] = "true";

    const provider = getHotelProvider();
    expect(provider).toBeInstanceOf(DemoHotelProvider);
  });

  it("searches demo properties across launch destinations with zero real brand names", async () => {
    const provider = new DemoHotelProvider();
    const result = await provider.search({ destination: "Munnar" });

    expect(result.properties.length).toBeGreaterThan(0);
    expect(result.destination).toBe("Munnar");
    expect(result.isDemo).toBe(true);

    for (const p of result.properties) {
      expect(p.name).toMatch(/Sample/i);
      expect(p.isDemo).toBe(true);
      expect(p.startingPriceInr).toBeGreaterThan(0);
      expect(p.hasReviews).toBe(false);
      expect(p.reviewCount).toBe(0);
    }
  });

  it("filters properties by propertyType, amenities, and priceMax", async () => {
    const provider = new DemoHotelProvider();
    const result = await provider.search({
      propertyTypes: ["Resort"],
      amenities: ["Swimming Pool"],
      maxPrice: 7000
    });

    expect(result.properties.length).toBeGreaterThan(0);
    for (const p of result.properties) {
      expect(p.propertyType).toBe("Resort");
      expect(p.amenities).toContain("Swimming Pool");
      expect(p.startingPriceInr).toBeLessThanOrEqual(7000);
    }
  });

  it("retrieves property detail by slug", async () => {
    const provider = new DemoHotelProvider();
    const property = await provider.getPropertyBySlug("sample-tea-mist-bungalow");

    expect(property).not.toBeNull();
    expect(property?.name).toBe("Sample Tea Mist Bungalow");
    expect(property?.rooms.length).toBeGreaterThan(0);
    expect(property?.media.length).toBeGreaterThan(0);
    expect(property?.cancellationPolicy.summary).toBeDefined();
  });

  it("returns null for non-existent slug", async () => {
    const provider = new DemoHotelProvider();
    const property = await provider.getPropertyBySlug("non-existent-luxury-stay");
    expect(property).toBeNull();
  });

  it("accurately calculates stay price with 12% GST tax breakdown", () => {
    const property = DEMO_STAYS_CATALOG[0]!;
    const room = property.rooms[0]!;
    const price = calculateStayPrice(room, 3, 2);

    expect(price.nights).toBe(3);
    const expectedBase = room.pricePerNightPaise * 3 * 2;
    expect(price.baseFarePaise).toBe(expectedBase);
    expect(price.taxesPaise).toBe(Math.round(expectedBase * 0.12));
    expect(price.totalPaise).toBe(price.baseFarePaise + price.taxesPaise);
    expect(price.totalInr).toBe(Math.round(price.totalPaise / 100));
  });

  it("supports keyword matching by hotel name or area, location filtering, distance sort, and top_viewed sort", async () => {
    const provider = new DemoHotelProvider();

    const byName = await provider.search({ destination: "Tea Mist Bungalow" });
    expect(byName.properties.length).toBeGreaterThan(0);
    expect(byName.properties[0]?.slug).toBe("sample-tea-mist-bungalow");

    const byLocation = await provider.search({ location: "Mattupetty" });
    expect(byLocation.properties.length).toBeGreaterThan(0);
    expect(byLocation.properties.every((p) => p.area.includes("Mattupetty"))).toBe(true);

    const byPriceAsc = await provider.search({ sort: "price_asc" });
    for (let i = 1; i < byPriceAsc.properties.length; i++) {
      expect(byPriceAsc.properties[i]!.startingPriceInr).toBeGreaterThanOrEqual(
        byPriceAsc.properties[i - 1]!.startingPriceInr
      );
    }

    const byDistance = await provider.search({ sort: "distance" });
    expect(byDistance.properties.length).toBe(DEMO_STAYS_CATALOG.length);

    const byTopViewed = await provider.search({ sort: "top_viewed" });
    expect(byTopViewed.properties.length).toBe(DEMO_STAYS_CATALOG.length);
  });

  it("computes Haversine nearby landmarks from real coordinates and skips zero/null coordinates", () => {
    const origin = { lat: 9.5255, lng: 76.3578 };
    const places = [
      { id: "p-far", name: "Far Beach", area: "Alappuzha", place_type: "attraction", lat: 9.493, lng: 76.318 },
      { id: "p-near", name: "Punnamada Jetty", area: "Punnamada", place_type: "attraction", lat: 9.506, lng: 76.345 },
      { id: "p-null", name: "Unmapped Place", area: "Unknown", place_type: "attraction", lat: null, lng: 76.3 },
      { id: "p-zero", name: "Zero Place", area: "Zero", place_type: "attraction", lat: 0, lng: 0 }
    ];

    const landmarks = buildNearbyLandmarksFromCoordinates(origin, places, 5);
    expect(landmarks.length).toBe(2);
    expect(landmarks[0]!.name).toBe("Punnamada Jetty");
    expect(landmarks[1]!.name).toBe("Far Beach");
    expect(landmarks[0]!.distanceKm).toBeCloseTo(
      calculateHaversineKm(origin.lat, origin.lng, 9.506, 76.345),
      2
    );
  });

  it("extracts Wellness groups ONLY when stay carries wellness amenities or custom wellness blocks", () => {
    const munnarNoWellness = DEMO_STAYS_CATALOG.find(
      (p) => p.slug === "sample-tea-mist-bungalow"
    )!;
    expect(extractStayWellnessGroups(munnarNoWellness)).toEqual([]);

    const alappuzhaWellness = DEMO_STAYS_CATALOG.find(
      (p) => p.slug === "sample-backwater-heritage-retreat"
    )!;
    const groups = extractStayWellnessGroups(alappuzhaWellness);
    expect(groups.length).toBe(2);
    expect(groups.map((g) => g.title)).toEqual(["Spa & Ayurveda", "Water & Pool"]);
  });
});
