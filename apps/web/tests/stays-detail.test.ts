import React from "react";
import { describe, it, expect, vi } from "vitest";
import { renderToString } from "react-dom/server";
import { HotelDetailClient } from "../app/stays/[hotel]/hotel-client";
import { StayBookClient } from "../app/stays/[hotel]/book/book-client";
import { DEMO_STAYS_CATALOG } from "@letgetgo/db";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(""),
  usePathname: () => "/stays/sample-tea-mist-bungalow"
}));

describe("Slice D7: Stay Detail, Conditional Wellness, Reviews & Checkout", () => {
  it("renders legacy breadcrumb, gallery, 6 tabs, real nearby landmarks, and omits Wellness when stay has no wellness data", () => {
    const munnarStay = DEMO_STAYS_CATALOG.find(
      (p) => p.slug === "sample-tea-mist-bungalow"
    )!;

    const html = renderToString(
      React.createElement(HotelDetailClient, {
        property: munnarStay,
        checkin: "2026-12-08",
        checkout: "2026-12-10",
        guests: 2,
        destinationPropertyCount: 1,
        nearbyLandmarks: [
          {
            id: "lm-1",
            name: "Eravikulam Gate",
            area: "Munnar",
            placeType: "attraction",
            lat: 10.19,
            lng: 77.05,
            distanceKm: 11.29
          }
        ]
      })
    );

    expect(html).toContain("See all 1 properties in Munnar");
    expect(html).toContain("View all photos");
    expect(html).toContain(">Overviews<");
    expect(html).toContain(">Rooms<");
    expect(html).toContain(">Facilities<");
    expect(html).toContain(">Guest Policies<");
    expect(html).toContain(">Reviews<");
    expect(html).toContain(">Map<");
    expect(html).toContain("Property Highlights");
    expect(html).toContain("Nearby Landmarks");
    expect(html).toContain("Eravikulam Gate");
    expect(html).toMatch(/11\.3(?:<!-- -->)?\s*km/);
    expect(html).toContain("No reviews yet");

    // Munnar sample stay has no spa/pool -> Wellness section omitted
    expect(html).not.toContain('data-testid="stay-wellness-section"');

    // Hard-banned legacy claims/names absent
    expect(html).not.toContain("Best Seller");
    expect(html).not.toContain("Hygiene Plus");
    expect(html).not.toContain("Lorem ipsum");
    expect(html).not.toContain("We price match");
    expect(html).not.toContain("The Tall Trees");
  });

  it("renders Wellness section ONLY when stay has wellness amenities (Ayurvedic Spa / Swimming Pool)", () => {
    const alappuzhaStay = DEMO_STAYS_CATALOG.find(
      (p) => p.slug === "sample-backwater-heritage-retreat"
    )!;

    const html = renderToString(
      React.createElement(HotelDetailClient, {
        property: alappuzhaStay,
        checkin: "2026-12-08",
        checkout: "2026-12-10",
        guests: 2,
        destinationPropertyCount: 1,
        nearbyLandmarks: []
      })
    );

    expect(html).toContain('data-testid="stay-wellness-section"');
    expect(html).toContain("Spa &amp; Ayurveda");
    expect(html).toContain("Ayurvedic Spa");
    expect(html).toContain("Water &amp; Pool");
    expect(html).toContain("Swimming Pool");
  });

  it("renders Rooms tab with per-room Book button linking to booking route", () => {
    const stay = DEMO_STAYS_CATALOG[0]!;
    const html = renderToString(
      React.createElement(HotelDetailClient, {
        property: stay,
        checkin: "2026-12-08",
        checkout: "2026-12-10",
        guests: 2,
        initialTab: "rooms"
      })
    );

    expect(html).toContain("Select your room");
    expect(html).toContain("Book");
    expect(html).toContain(
      `/stays/${stay.slug}/book?room=${stay.rooms[0]!.id}`
    );
  });

  it("renders StayBookClient with readable dates, Sample label, seller disclosure, cancellation policy, and zero card fields", () => {
    const stay = DEMO_STAYS_CATALOG[0]!;
    const room = stay.rooms[0]!;
    const html = renderToString(
      React.createElement(StayBookClient, {
        property: stay,
        room,
        checkin: "2026-12-08",
        checkout: "2026-12-10",
        guests: 2
      })
    );

    expect(html).toContain("Tue 8 Dec");
    expect(html).toContain("Thu 10 Dec");
    expect(html).toContain("Sample");
    expect(html).toContain(stay.seller.name);
    expect(html).toContain(stay.cancellationPolicy.summary);
    expect(html).toContain("Complete Demo Booking");
    expect(html).not.toContain('name="cardNumber"');
    expect(html).not.toContain('name="cvv"');
    expect(html).not.toContain('placeholder="CVV"');
    expect(html).not.toContain("Rahul Sharma");
  });
});
