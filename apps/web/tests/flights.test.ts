import React from "react";
import { describe, it, expect, vi } from "vitest";
import { renderToString } from "react-dom/server";
import { DemoBanner } from "../components/demo-banner";
import { FlightSearchBand } from "../components/flight-search-band";
import { FlightsResultsClient } from "../app/flights/results/results-client";
import type { FlightSearchResult } from "@letgetgo/db";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams("from=DEL&to=COK"),
  usePathname: () => "/flights"
}));

describe("Flights Journey UI & Demo Compliance (Slice C14c)", () => {
  it("renders DemoBanner with required AGENTS.md §3b disclosure", () => {
    const html = renderToString(
      React.createElement(DemoBanner, { itemType: "flight fares or availability" })
    );
    expect(html).toContain("Demo data:");
    expect(html).toContain("not real");
    expect(html).toContain("flight fares or availability");
    expect(html).toContain("DEMO MODE");
  });

  it("renders compact white FlightSearchBand without gradient hero", () => {
    const html = renderToString(
      React.createElement(FlightSearchBand, {
        initialOrigin: "DEL",
        initialDestination: "COK",
        initialDate: "2026-12-05",
        initialPax: 2,
        initialTripType: "oneway"
      })
    );

    expect(html).toContain("bg-white border border-line");
    expect(html).not.toContain("linear-gradient");
    expect(html).toContain("One Way");
    expect(html).toContain("Round Trip");
    expect(html).toContain("From (Origin)");
    expect(html).toContain("To (Destination)");
    expect(html).toContain("DEL");
    expect(html).toContain("COK");
    expect(html).toContain("Search Flights");
  });

  it("renders 2-column results layout without 3rd summary rail and omits date strip when provider returns no dateFares", () => {
    const sampleResult: FlightSearchResult = {
      origin: "DEL",
      destination: "COK",
      date: "2026-12-05",
      isDemo: true,
      providerName: "DemoFlightProvider",
      totalCount: 1,
      dateFares: {},
      offers: [
        {
          id: "demo-sa-del-cok-sa-101-2026-12-05",
          airline: "Sample Air",
          airlineCode: "SA",
          origin: "DEL",
          destination: "COK",
          departureTime: "06:05",
          arrivalTime: "09:20",
          duration: "3h 15m",
          stops: 0,
          segments: [
            {
              carrierName: "Sample Air",
              carrierCode: "SA",
              flightNumber: "SA-101",
              origin: "DEL",
              originAirport: "Indira Gandhi International Airport",
              destination: "COK",
              destinationAirport: "Cochin International Airport",
              departureTime: "06:05",
              arrivalTime: "09:20",
              duration: "3h 15m",
              aircraft: "A320neo",
              cabinClass: "Economy"
            }
          ],
          price: {
            baseFarePaise: 549000,
            taxesPaise: 65900,
            feesPaise: 35000,
            totalPaise: 649900,
            totalInr: 6499,
            currency: "INR"
          },
          isDemo: true,
          createdAt: "2026-12-01T00:00:00.000Z",
          expiresAt: "2026-12-01T00:15:00.000Z",
          seatsRemaining: 5,
          baggage: { cabin: "7 kg", checkin: "15 kg" },
          cancellationPolicy: {
            refundable: true,
            penaltyFeePaise: 150000,
            refundTerms: "Full refund minus ₹1,500 fee 24+ hours before departure."
          },
          sellerDisclosure: "Demo mode fare display."
        }
      ]
    };

    const html = renderToString(
      React.createElement(FlightsResultsClient, {
        initialResult: sampleResult,
        searchParams: {
          from: "DEL",
          to: "COK",
          date: "2026-12-05",
          pax: 1,
          trip: "oneway"
        },
        showGateways: true
      })
    );

    expect(html).toContain("Filter Flights");
    expect(html).toContain("Departure Time");
    expect(html).toContain("Sample Air (SA)");
    expect(html).toContain("Sample");
    expect(html).not.toContain("Fare Details Summary");
    expect(html).not.toContain("Fares:");
    expect(html).not.toContain("15-Minute Fare Validity");
  });
});
