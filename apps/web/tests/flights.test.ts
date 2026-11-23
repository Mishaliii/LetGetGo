import React from "react";
import { describe, it, expect, vi } from "vitest";
import { renderToString } from "react-dom/server";
import { DemoBanner } from "../components/demo-banner";
import { FlightSearchBand } from "../components/flight-search-band";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => "/flights"
}));

describe("Flights Journey UI & Demo Compliance (Slice C4)", () => {
  it("renders DemoBanner with required AGENTS.md §3b disclosure", () => {
    const html = renderToString(React.createElement(DemoBanner, { itemType: "flight fares or availability" }));
    expect(html).toContain("Demo data:");
    expect(html).toContain("not real");
    expect(html).toContain("flight fares or availability");
    expect(html).toContain("Sample Air");
    expect(html).toContain("DEMO MODE");
  });

  it("renders FlightSearchBand with trip type toggle, inputs and search CTA", () => {
    const html = renderToString(
      React.createElement(FlightSearchBand, {
        initialOrigin: "DEL",
        initialDestination: "COK",
        initialDate: "2026-12-05",
        initialPax: 2,
        initialTripType: "oneway"
      })
    );

    expect(html).toContain("One Way");
    expect(html).toContain("Round Trip");
    expect(html).toContain("From (Origin)");
    expect(html).toContain("To (Destination)");
    expect(html).toContain("DEL");
    expect(html).toContain("COK");
    expect(html).toContain("Search Flights");
  });
});
