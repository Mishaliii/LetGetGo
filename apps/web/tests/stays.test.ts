import React from "react";
import { describe, it, expect, vi } from "vitest";
import { renderToString } from "react-dom/server";
import { stayBookingSchema } from "../app/stays/[hotel]/book/book-client";
import { StaysClient } from "../app/stays/stays-client";
import { calculateStayPrice, DEMO_STAYS_CATALOG } from "@letgetgo/db";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(""),
  usePathname: () => "/stays"
}));

describe("Stays Booking Schema & Pricing Validation", () => {
  it("validates valid booking form data", () => {
    const validData = {
      guestName: "Anand Menon",
      email: "anand.menon@example.com",
      phone: "+919447000000",
      specialRequests: "Quiet room please",
      acceptTerms: true,
      marketingConsent: false
    };

    const result = stayBookingSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it("fails when mandatory cancellation terms are not accepted", () => {
    const data = {
      guestName: "Anand Menon",
      email: "anand.menon@example.com",
      phone: "+919447000000",
      acceptTerms: false
    };

    const result = stayBookingSchema.safeParse(data);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toMatch(
        /You must accept the plain cancellation & refund terms/
      );
    }
  });

  it("fails when email is invalid", () => {
    const data = {
      guestName: "Anand Menon",
      email: "not-an-email",
      phone: "+919447000000",
      acceptTerms: true
    };

    const result = stayBookingSchema.safeParse(data);
    expect(result.success).toBe(false);
  });

  it("fails when phone number is too short or not E.164", () => {
    const data = {
      guestName: "Anand Menon",
      email: "anand@example.com",
      phone: "12345",
      acceptTerms: true
    };

    const result = stayBookingSchema.safeParse(data);
    expect(result.success).toBe(false);
  });

  it("calculates stay price breakdown with 12% GST correctly", () => {
    const sampleProperty = DEMO_STAYS_CATALOG[0]!;
    const sampleRoom = sampleProperty.rooms[0]!;

    const breakdown = calculateStayPrice(sampleRoom, 2, 1);
    expect(breakdown.nights).toBe(2);
    expect(breakdown.baseFarePaise).toBe(sampleRoom.pricePerNightPaise * 2);
    expect(breakdown.taxesPaise).toBe(Math.round(sampleRoom.pricePerNightPaise * 2 * 0.12));
    expect(breakdown.totalPaise).toBe(breakdown.baseFarePaise + breakdown.taxesPaise);
    expect(breakdown.totalInr).toBe(Math.round(breakdown.totalPaise / 100));
  });

  it("renders legacy Slice D6 StaysClient with Stays band, omitted Guest rating/Secret deal, No reviews yet, and Open in Maps", () => {
    const html = renderToString(
      React.createElement(StaysClient, {
        initialResult: {
          properties: DEMO_STAYS_CATALOG,
          totalResults: DEMO_STAYS_CATALOG.length,
          destination: "Kerala",
          checkin: "2026-12-05",
          checkout: "2026-12-07",
          nights: 2,
          guests: 2,
          roomsCount: 1,
          isDemo: true
        },
        searchParams: {
          destination: "all",
          checkin: "2026-12-05",
          checkout: "2026-12-07",
          guests: 2,
          rooms: 1
        }
      })
    );

    expect(html).toContain(">Stays<");
    expect(html).toContain("Enter a hotel name or Destination");
    expect(html).toContain("Property Type");
    expect(html).toContain("Best Match");
    expect(html).toContain("Lowest Price First");
    expect(html).not.toContain("Distance");
    expect(html).not.toContain("Top Viewed");
    expect(html).toContain("No reviews yet");
    expect(html).toContain("Open in Maps");
    expect(html).toContain("Sample");

    expect(html).not.toContain("Guest rating");
    expect(html).not.toContain("Secret deal");
    expect(html).not.toContain("OYO");
    expect(html).not.toContain("google.com/maps");
  });

  it("shows Guest rating filter ONLY when at least one stay has real reviews and labels Distance from destination", () => {
    const reviewedStay = {
      ...DEMO_STAYS_CATALOG[0]!,
      hasReviews: true,
      reviewCount: 6,
      ratingScore: 9.1
    };

    const html = renderToString(
      React.createElement(StaysClient, {
        initialResult: {
          properties: [reviewedStay],
          totalResults: 1,
          destination: "Munnar",
          checkin: "2026-12-05",
          checkout: "2026-12-07",
          nights: 2,
          guests: 2,
          roomsCount: 1,
          isDemo: true
        },
        searchParams: { destination: "Munnar" }
      })
    );

    expect(html).toContain("Guest rating");
    expect(html).toContain("Distance from Munnar");
    expect(html).not.toContain("Top Viewed");
    expect(html).toContain("9.1");
    expect(html).toContain("6 reviews");
  });
});
