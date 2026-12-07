import React from "react";
import { describe, it, expect, vi } from "vitest";
import { renderToString } from "react-dom/server";
import { DemoBanner } from "../components/demo-banner";
import { FlightSearchBand } from "../components/flight-search-band";
import { FlightsGuideSections } from "../components/flights-guide-sections";
import { FlightsResultsClient } from "../app/flights/results/results-client";
import { FlightResultCard } from "../components/flight-result-card";
import { FlightBookClient } from "../app/flights/[offer]/book/book-client";
import { FALLBACK_PILOT_DESTINATIONS } from "../lib/demo-adapter";
import { SAMPLE_PACKAGE_CARDS, type FlightSearchResult } from "@letgetgo/db";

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

  it("renders legacy navy-to-red FlightSearchBand with One way, Round Trip, and Multicity tabs", () => {
    const html = renderToString(
      React.createElement(FlightSearchBand, {
        initialOrigin: "DEL",
        initialDestination: "COK",
        initialDate: "2026-12-05",
        initialPax: 2,
        initialTripType: "oneway",
        headingAs: "h1"
      })
    );

    expect(html).toContain("bg-gradient-brand");
    expect(html).toContain(">Flights<");
    expect(html).toContain("One way");
    expect(html).toContain("Round Trip");
    expect(html).toContain("Multicity");
    expect(html).toContain("Swap origin and destination");
    expect(html).toContain("From (Origin)");
    expect(html).toContain("To (Destination)");
    expect(html).toContain("DEL");
    expect(html).toContain("COK");
    expect(html).toContain("Search");
  });

  it("renders Kerala flight guide sections cleanly with no Dubai, third-party, or price claims on gateways", () => {
    const html = renderToString(
      React.createElement(FlightsGuideSections, {
        destinations: FALLBACK_PILOT_DESTINATIONS,
        samplePackages: SAMPLE_PACKAGE_CARDS,
        defaultDate: "2026-12-05",
        showDemoSamplePackages: true
      })
    );

    expect(html).toContain("Explore Kerala");
    expect(html).toContain("Travel Notice:");
    expect(html).toContain("Check airline and airport notices before you travel.");
    expect(html).not.toContain("heavy rain");
    expect(html).toContain("Travel Advice");
    expect(html).toContain("Best time to visit");
    expect(html).toContain("Getting around");
    expect(html).toContain("Local customs");
    expect(html).toContain("Tips");
    expect(html).toContain("Essential Kerala");
    expect(html).toContain("Kerala Airport Gateways");
    expect(html).toContain("Cochin International Airport");
    expect(html).not.toContain("Dubai");
    expect(html).not.toContain("Lorem ipsum");
    expect(html).not.toContain("Lara Grant");
    expect(html).not.toContain("google.com/maps");

    const gatewaysIdx = html.indexOf("Kerala Airport Gateways");
    const gatewaysHtml = html.slice(gatewaysIdx);
    expect(gatewaysHtml).not.toContain("₹");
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

    expect(html).toContain(">Filters<");
    expect(html).toContain(">Departure<");
    expect(html).toContain(">Stop<");
    expect(html).toContain(">Preferred Airlines<");
    expect(html).toContain(">Sort By<");
    expect(html).toContain("Sample Air (SA)");
    expect(html).toContain("Sample");
    expect(html).toContain(">BOOK<");
    expect(html).toContain("Flight Details");
    expect(html).not.toContain("Fare Details Summary");
    expect(html).not.toContain("Fare Calendar");
    expect(html).not.toContain("Hide multi flight check-in");
    expect(html).not.toContain("No Cost EMI");
    expect(html).not.toContain("Free Meals");
    expect(html).not.toContain("15-Minute Fare Validity");
  });

  it("renders Return and Hide multi flight check-in filters ONLY when offers support them", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-04T06:00:00.000Z"));
    try {
      const html = renderToString(
        React.createElement(FlightsResultsClient, {
          initialResult: {
            origin: "DEL",
            destination: "COK",
            date: "2026-12-05",
            isDemo: true,
            providerName: "DemoFlightProvider",
            totalCount: 1,
            dateFares: { "2026-12-05": 5490 },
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
                segments: [],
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
                baggage: { cabin: "", checkin: "" },
                cancellationPolicy: {
                  refundable: false,
                  penaltyFeePaise: 0,
                  refundTerms: ""
                },
                sellerDisclosure: "",
                multiFlightCheckIn: false,
                returnDepartureTime: "14:00"
              }
            ]
          },
          searchParams: {
            from: "DEL",
            to: "COK",
            date: "2026-12-05",
            pax: 1,
            trip: "roundtrip"
          }
        })
      );

      expect(html).toContain("Fare Calendar");
      expect(html).toContain("Hide multi flight check-in");
      expect(html).toContain(">Return<");
      expect(html).toContain("Flight Details");
    } finally {
      vi.useRealTimers();
    }

    const cardHtml = renderToString(
      React.createElement(FlightResultCard, {
        pax: 1,
        offer: {
          id: "minimal-offer",
          airline: "Sample Air",
          airlineCode: "SA",
          origin: "DEL",
          destination: "COK",
          departureTime: "06:05",
          arrivalTime: "09:20",
          duration: "3h 15m",
          stops: 0,
          segments: [],
          price: {
            baseFarePaise: 0,
            taxesPaise: 0,
            feesPaise: 0,
            totalPaise: 500000,
            totalInr: 5000,
            currency: "INR"
          },
          isDemo: true,
          createdAt: "2026-12-01T00:00:00.000Z",
          expiresAt: "2026-12-01T00:15:00.000Z",
          seatsRemaining: 5,
          baggage: { cabin: "", checkin: "" },
          cancellationPolicy: {
            refundable: false,
            penaltyFeePaise: 0,
            refundTerms: ""
          },
          sellerDisclosure: ""
        }
      })
    );

    expect(cardHtml).not.toContain("CheckIn Baggage:");
    expect(cardHtml).not.toContain("Free Meals");
    expect(cardHtml).not.toContain("No Cost EMI");

    for (const tab of ["info", "fare", "baggage", "cancellation"] as const) {
      const emptyTabHtml = renderToString(
        React.createElement(FlightResultCard, {
          pax: 1,
          defaultExpanded: true,
          defaultTab: tab,
          offer: {
            id: "empty-tab-offer",
            airline: "Sample Air",
            airlineCode: "SA",
            origin: "DEL",
            destination: "COK",
            departureTime: "06:05",
            arrivalTime: "09:20",
            duration: "3h 15m",
            stops: 0,
            segments: [],
            price: {
              baseFarePaise: 0,
              taxesPaise: 0,
              feesPaise: 0,
              totalPaise: 0,
              totalInr: 0,
              currency: "INR"
            },
            isDemo: true,
            createdAt: "2026-12-01T00:00:00.000Z",
            expiresAt: "2026-12-01T00:15:00.000Z",
            seatsRemaining: 5,
            baggage: { cabin: "", checkin: "" },
            cancellationPolicy: {
              refundable: false,
              penaltyFeePaise: 0,
              refundTerms: ""
            },
            sellerDisclosure: ""
          }
        })
      );
      expect(emptyTabHtml).toContain("Not provided by this fare");
    }
  });

  it("renders single-page Slice D5 FlightBookClient with zero prefill, hides Basic/Standard/Premium when absent, and renders them with Sample when supplied", () => {
    const baseOffer: FlightSearchResult["offers"][number] = {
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
      baggage: { cabin: "7 kg cabin baggage", checkin: "15 kg check-in" },
      cancellationPolicy: {
        refundable: true,
        penaltyFeePaise: 150000,
        refundTerms: "Full refund minus ₹1,500 fee 24+ hours before departure."
      },
      sellerDisclosure: "Demo mode fare display."
    };

    const htmlWithoutOptions = renderToString(
      React.createElement(FlightBookClient, { offer: baseOffer, pax: 2 })
    );

    expect(htmlWithoutOptions).toContain("Ticket Details");
    expect(htmlWithoutOptions).toContain("Baggage and Fare Rules");
    expect(htmlWithoutOptions).toContain("Passenger 1");
    expect(htmlWithoutOptions).toContain("Passenger 2");
    expect(htmlWithoutOptions).toContain("Share this deal");
    expect(htmlWithoutOptions).toContain("Copy link");
    expect(htmlWithoutOptions).not.toContain("eDreams");
    expect(htmlWithoutOptions).not.toContain("Eg.stephen");
    expect(htmlWithoutOptions).not.toContain("10 Years of travel industry excellence");
    expect(htmlWithoutOptions).not.toContain("Booking steps");
    expect(htmlWithoutOptions).not.toContain("Fare &amp; Support Options");

    const htmlWithOptions = renderToString(
      React.createElement(FlightBookClient, {
        pax: 1,
        offer: {
          ...baseOffer,
          fareOptions: [
            {
              tier: "basic",
              title: "Basic",
              priceDeltaPaise: 0,
              priceDeltaInr: 0,
              features: [{ label: "Email confirmation", included: true }]
            },
            {
              tier: "standard",
              title: "Standard",
              priceDeltaPaise: 49900,
              priceDeltaInr: 499,
              features: [{ label: "SMS schedule alerts", included: true }]
            },
            {
              tier: "premium",
              title: "Premium",
              priceDeltaPaise: 99900,
              priceDeltaInr: 999,
              features: [{ label: "Dedicated support desk", included: true }]
            }
          ]
        }
      })
    );

    expect(htmlWithOptions).toContain("Basic");
    expect(htmlWithOptions).toContain("Standard");
    expect(htmlWithOptions).toContain("Premium");
    expect(htmlWithOptions).toContain("Sample");
  });
});
