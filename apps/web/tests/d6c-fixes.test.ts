import React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderToString } from "react-dom/server";
import { FlightsResultsClient } from "../app/flights/results/results-client";
import { FlightBookClient } from "../app/flights/[offer]/book/book-client";
import { PlanClient } from "../app/plan/plan-client";
import {
  defaultInterestsForDestination,
  generateLocalDeterministicItinerary
} from "../lib/itinerary-planner";
import type { FlightSearchResult } from "@letgetgo/db";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams("from=DEL&to=COK&date=2026-12-08"),
  usePathname: () => "/flights/results"
}));

describe("Slice D6c: Photo blur, Fare Calendar, Readable Dates & Plan Labels", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    // Fixed clock: 2026-12-07 10:00 IST
    vi.setSystemTime(new Date("2026-12-07T04:30:00.000Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders readable 'Tue 8 Dec' and hides raw '2026-12-08' on results header and Fare Calendar", () => {
    const sampleResult: FlightSearchResult = {
      origin: "DEL",
      destination: "COK",
      date: "2026-12-08",
      isDemo: true,
      providerName: "DemoFlightProvider",
      totalCount: 1,
      dateFares: {
        "2026-12-06": 4990, // past before today (2026-12-07 IST) -> must be omitted
        "2026-12-08": 5490,
        "2026-12-09": 5890
      },
      offers: [
        {
          id: "demo-sa-del-cok-sa-101-2026-12-08",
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
          createdAt: "2026-12-07T00:00:00.000Z",
          expiresAt: "2026-12-07T00:15:00.000Z",
          seatsRemaining: 5,
          baggage: { cabin: "7 kg cabin", checkin: "15 kg" },
          cancellationPolicy: { refundable: true, penaltyFeePaise: 0, refundTerms: "Flexible" },
          sellerDisclosure: "Demo fare"
        }
      ]
    };

    const html = renderToString(
      React.createElement(FlightsResultsClient, {
        initialResult: sampleResult,
        searchParams: { from: "DEL", to: "COK", date: "2026-12-08", pax: 1, trip: "oneway" }
      })
    );

    expect(html).toContain("Tue 8 Dec");
    expect(html).toContain("Wed 9 Dec");
    expect(html).not.toContain("Sun 6 Dec");
    expect(html).not.toContain("(2026-12-08");
  });

  it("renders readable 'Tue 8 Dec' on FlightBookClient Ticket Details", () => {
    const html = renderToString(
      React.createElement(FlightBookClient, {
        pax: 1,
        offer: {
          id: "demo-sa-del-cok-sa-101-2026-12-08",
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
          createdAt: "2026-12-07T00:00:00.000Z",
          expiresAt: "2026-12-07T00:15:00.000Z",
          seatsRemaining: 5,
          baggage: { cabin: "7 kg", checkin: "15 kg" },
          cancellationPolicy: { refundable: true, penaltyFeePaise: 0, refundTerms: "Flexible" },
          sellerDisclosure: "Demo fare"
        }
      })
    );

    expect(html).toContain("Tue 8 Dec");
    expect(html).not.toContain("2026-12-08 &");
  });

  it("labels all sample-sourced prices on /plan as Sample and never Editor estimate", () => {
    const plan = generateLocalDeterministicItinerary({
      start_location: "COK",
      duration_days: 5,
      group_type: "Couple",
      pace: "Balanced",
      interests: ["Backwaters", "Hills & Tea"]
    });

    expect(plan.budget_label).toBe("Sample");
    for (const day of plan.days) {
      expect(["Sample", "Included"]).toContain(day.morning.cost_label);
      expect(["Sample", "Included"]).toContain(day.afternoon.cost_label);
      expect(["Sample", "Included"]).toContain(day.evening.cost_label);
      if (day.stay) expect(day.stay.price_label).toBe("Sample");
      if (day.transfer) expect(day.transfer.price_label).toBe("Sample");
    }

    const html = renderToString(React.createElement(PlanClient, {}));
    expect(html).toContain("Sample");
    expect(html).not.toContain("Editor estimate");
  });

  it("never repeats the same attraction across days in a 3-day Munnar plan and uses 'Free day' / 'Rest and local food' once places run out", () => {
    const plan = generateLocalDeterministicItinerary({
      start_location: "COK",
      destination: "Munnar",
      duration_days: 3,
      group_type: "Couple",
      pace: "Balanced"
    });

    expect(plan.days).toHaveLength(3);
    const seenPlaces = new Set<string>();
    for (const day of plan.days) {
      expect(day.destination_slug).toBe("munnar");
      for (const act of [day.morning, day.afternoon, day.evening]) {
        if (act.place_slug) {
          expect(seenPlaces.has(act.place_slug)).toBe(false);
          seenPlaces.add(act.place_slug);
        }
      }
    }
    // Days after places run out fill cleanly with Free day / Rest and local food
    const titles = plan.days.flatMap((d) => [d.morning.title, d.afternoon.title, d.evening.title]);
    expect(titles).toContain("Free day");
    expect(titles).toContain("Rest and local food");
  });

  it("keeps /plan?destination=Alappuzha strictly in Alappuzha with zero Munnar days unless multi-stop route is requested", () => {
    const alappuzhaPlan = generateLocalDeterministicItinerary({
      start_location: "COK",
      destination: "Alappuzha",
      duration_days: 3,
      group_type: "Couple",
      pace: "Balanced"
    });
    expect(alappuzhaPlan.days).toHaveLength(3);
    for (const day of alappuzhaPlan.days) {
      expect(day.destination_slug).toBe("alappuzha");
      expect(day.destination_name).toBe("Alappuzha");
    }

    const html = renderToString(
      React.createElement(PlanClient, { initialDestination: "Alappuzha" })
    );
    expect(html).toContain("Day 1: Discover Alappuzha");
    expect(html).toContain("Day 2: Discover Alappuzha");
    expect(html).not.toContain("Day 2: Discover Munnar");
  });

  it("D8b: stops sparse destinations (<3 places) without 5-day Free day padding, shows plain WhatsApp shortfall note, preselects interests, and names destination in title", () => {
    expect(defaultInterestsForDestination("Kovalam")).toEqual(["Beaches"]);
    expect(defaultInterestsForDestination("Munnar")).toEqual(["Hills & Tea"]);
    expect(defaultInterestsForDestination("Alappuzha")).toEqual(["Backwaters"]);

    const sparseKovalamPlan = generateLocalDeterministicItinerary({
      start_location: "TRV",
      destination: "Kovalam",
      duration_days: 5,
      destination_places_count: 2,
      destination_places: [
        {
          slug: "lighthouse-beach",
          name: "Lighthouse Beach",
          type: "attraction",
          cost: 0,
          cost_label: "Sample",
          desc: "Lighthouse crescent beach."
        },
        {
          slug: "hawah-beach",
          name: "Hawah Beach",
          type: "attraction",
          cost: 0,
          cost_label: "Sample",
          desc: "Hawah bay shoreline."
        }
      ]
    });

    expect(sparseKovalamPlan.title).toContain("Kovalam");
    expect(sparseKovalamPlan.interests).toEqual(["Beaches"]);
    expect(sparseKovalamPlan.days).toHaveLength(1);
    expect(sparseKovalamPlan.shortfall_note).toBe(
      "We have only 2 places for Kovalam so far. Ask our local desk on WhatsApp for more"
    );
    expect(sparseKovalamPlan.whatsapp_handoff).toBe(true);

    const zeroKovalamHtml = renderToString(
      React.createElement(PlanClient, {
        initialDestination: "Kovalam",
        publishedPlacesByDest: { kovalam: [] }
      })
    );
    expect(zeroKovalamHtml).toContain("Kovalam Beaches Itinerary");
    expect(zeroKovalamHtml).toContain(
      "We have only 0 places for Kovalam so far. Ask our local desk on WhatsApp for more"
    );
    expect(zeroKovalamHtml).toContain("Ask our local desk on WhatsApp");
    expect(zeroKovalamHtml).not.toContain("Day 2: Discover Kovalam");
    expect(zeroKovalamHtml).not.toContain("Free day");
  });
});
