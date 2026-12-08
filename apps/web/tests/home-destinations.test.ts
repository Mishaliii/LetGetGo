import { describe, it, expect } from "vitest";
import React from "react";
import { renderToString } from "react-dom/server";
import { HeroDestinationCrossfade } from "../components/hero-destination-crossfade";
import { ContextualWhatsApp } from "../components/contextual-whatsapp";
import { DestinationGuideView } from "../components/destination-guide-view";
import type { HeroDestinationItem } from "../lib/catalogue";

describe("Slice 5: Home and Destinations Components", () => {
  const sampleDestinations: HeroDestinationItem[] = [
    {
      id: "dest-1",
      slug: "munnar",
      name: "Munnar",
      tagline: "Tea-carpeted Western Ghats",
      district: "Idukki",
      heroImageUrl: null,
      headline: "Tell us the trip. We'll price the road to Munnar.",
      routeTitle: "Cochin International Airport (COK) to Munnar",
      fromPriceInr: 3800,
      fromPricePaise: 380000
    },
    {
      id: "dest-2",
      slug: "alappuzha",
      name: "Alappuzha",
      tagline: "Canals, Coir & Heritage Backwaters",
      district: "Alappuzha",
      heroImageUrl: null,
      headline: "Tell us the trip. We'll price the road to Alappuzha.",
      routeTitle: "Cochin International Airport (COK) to Alappuzha",
      fromPriceInr: 2700,
      fromPricePaise: 270000
    }
  ];

  it("renders hero destination crossfade with live database prices in INR and Laterite action", () => {
    const html = renderToString(
      React.createElement(HeroDestinationCrossfade, { destinations: sampleDestinations })
    );

    // Headline check
    expect(html).toContain("Tell us the trip. We&#x27;ll price the road.");
    // Sub-line check
    expect(html).toContain("Kerala, planned around your kind of trip.");
    // DB fixed price check formatted in INR
    expect(html).toContain("3,800");
    // Primary Laterite action check
    expect(html).toContain("Explore Road to Munnar");
    expect(html).toContain("bg-laterite");
    // Maximum 3 destination cards
    expect(html).toContain("Munnar");
    expect(html).toContain("Alappuzha");
  });

  it("handles empty destination array with TODO(content) placeholder without inventing prices", () => {
    const html = renderToString(
      React.createElement(HeroDestinationCrossfade, { destinations: [] })
    );

    expect(html).toContain("TODO(content): No published destinations yet");
    expect(html).toContain("Tell us the trip. We&#x27;ll price the road.");
    // Ensures no fake prices appear
    expect(html).not.toContain("₹999");
  });

  it("renders contextual mobile WhatsApp button with destination pre-fill", () => {
    const html = renderToString(
      React.createElement(ContextualWhatsApp, { destinationName: "Munnar" })
    );

    expect(html).toContain("919400000000");
    expect(html).toContain("Munnar");
    expect(html).toContain("Ask Local Desk");
  });

  it("renders Page 3 empty sections when destination fields are empty with Details coming soon", () => {
    const html = renderToString(
      React.createElement(DestinationGuideView, {
        destination: {
          id: "dest-empty",
          slug: "kochi",
          name: "Kochi & Fort Kochi",
          name_ml: null,
          tagline: null,
          description: null,
          description_ml: null,
          district: "Ernakulam",
          lat: 9.9658,
          lng: 76.2421,
          hero_image_url: null,
          best_time_to_visit: null,
          how_to_reach_road: null,
          how_to_reach_rail: null,
          how_to_reach_air: null,
          status: "published",
          published_at: null,
          created_at: "2026-12-01T00:00:00.000Z",
          updated_at: "2026-12-01T00:00:00.000Z",
          places: [],
          media: [],
          routes: [],
          publishedReviews: [],
          stays: [],
          staysIsDemo: false,
          packages: []
        },
        otherDestinations: [],
        minReviewsForBest: 5,
        basePath: "/destinations"
      })
    );

    expect(html).toContain("Kochi &amp; Fort Kochi");
    expect(html).toContain("Details coming soon");
    expect(html).toContain("No reviews yet");
  });
});
