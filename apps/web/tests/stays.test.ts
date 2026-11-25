import { describe, it, expect } from "vitest";
import { stayBookingSchema } from "../app/stays/[hotel]/book/book-client";
import { calculateStayPrice, DEMO_STAYS_CATALOG } from "@letgetgo/db";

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
});
