import React from "react";
import { describe, it, expect, vi } from "vitest";
import { renderToString } from "react-dom/server";
import { DestinationGuideView } from "../components/destination-guide-view";
import { PlaceDetailClient } from "../app/kerala/[slug]/places/[place]/place-client";
import {
  OSM_TARGET_DESTINATIONS,
  OSM_SOURCE_NOTE,
  mapOsmElementsToDraftPlaces
} from "../lib/osm-import";
import type { DestinationWithPlaces } from "../lib/catalogue";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(""),
  usePathname: () => "/destinations/munnar"
}));

function makeEmptyDestination(
  overrides: Partial<DestinationWithPlaces> = {}
): DestinationWithPlaces {
  return {
    id: "dest-munnar",
    slug: "munnar",
    name: "Munnar",
    name_ml: "മൂന്നാർ",
    tagline: null,
    description: null,
    description_ml: null,
    district: "Idukki",
    lat: 10.0889,
    lng: 77.0595,
    hero_image_url: null,
    best_time_to_visit: null,
    how_to_reach_road: null,
    how_to_reach_rail: null,
    how_to_reach_air: null,
    status: "published",
    published_at: "2026-12-01T00:00:00.000Z",
    created_at: "2026-12-01T00:00:00.000Z",
    updated_at: "2026-12-01T00:00:00.000Z",
    places: [],
    media: [],
    routes: [],
    publishedReviews: [],
    stays: [],
    staysIsDemo: false,
    packages: [],
    ...overrides
  };
}

describe("Slice D8: Full Destination Detail, Place Page & OSM Draft Importer", () => {
  it("renders 'Details coming soon' for empty sections and 'No reviews yet' with zero stars when unreviewed", () => {
    const emptyDest = makeEmptyDestination();
    const html = renderToString(
      React.createElement(DestinationGuideView, {
        destination: emptyDest,
        otherDestinations: [],
        minReviewsForBest: 5,
        basePath: "/destinations"
      })
    );

    expect(html).toContain("Munnar");
    expect(html).toContain("മൂന്നാർ");
    expect(html).toContain("Overview");
    expect(html).toContain("Best time to visit");
    expect(html).toContain("How to reach");
    expect(html).toContain("Places to see");
    expect(html).toContain("Where to eat");
    expect(html).toContain("Stays near here");
    expect(html).toContain("Packages");
    expect(html).toContain("Transfers");
    expect(html).toContain("Photo gallery");
    expect(html).toContain("Details coming soon");
    expect(html).toContain("No reviews yet");
    expect(html).toContain("Map data OpenStreetMap contributors");

    // Extract reviews section and confirm zero star icons appear
    const reviewsIdx = html.indexOf('data-testid="section-reviews"');
    const reviewsSlice = html.slice(reviewsIdx);
    expect(reviewsSlice).not.toContain("lucide-star");
  });

  it("renders DB-backed travel fields, food Editor estimate, OSM attribution, and respects Best vs Editor's pick rule", () => {
    const populated = makeEmptyDestination({
      description: "High-range tea station in Idukki.",
      description_ml: "ഇടുക്കിയിലെ ഉയർന്ന തേയിലത്തോട്ട പ്രദേശം.",
      best_time_to_visit: "October to March",
      how_to_reach_road: "NH 85 from Kochi (~130 km)",
      how_to_reach_rail: "Aluva Railway Station (~110 km)",
      how_to_reach_air: "Cochin International Airport (~110 km)",
      places: [
        {
          id: "pl-att-1",
          destination_id: "dest-munnar",
          slug: "top-station-view",
          name: "Top Station Viewpoint",
          name_ml: "ടോപ്പ് സ്റ്റേഷൻ",
          area: "Top Station",
          description: "Scenic ridge bordering Tamil Nadu.",
          description_ml: null,
          category: "Viewpoint",
          place_type: "attraction",
          lat: 10.123,
          lng: 77.245,
          address: null,
          cuisine: null,
          signature_dishes: null,
          price_band: null,
          opening_hours: null,
          opening_hours_verified: false,
          opening_hours_verified_at: null,
          editors_pick: true,
          source_note: OSM_SOURCE_NOTE,
          status: "published",
          source_reference: "osm:node/123",
          fact_checked_at: null,
          created_at: "2026-12-01T00:00:00.000Z",
          updated_at: "2026-12-01T00:00:00.000Z",
          primary_media: null,
          primaryMedia: null,
          media: [],
          rating: {
            place_id: "pl-att-1",
            place_type: "attraction",
            editors_pick: true,
            published_review_count: 2,
            raw_avg_rating: 4.5,
            bayesian_score: 4.2
          }
        },
        {
          id: "pl-food-1",
          destination_id: "dest-munnar",
          slug: "hill-spice-kitchen",
          name: "Hill Spice Kitchen",
          name_ml: null,
          area: "Old Munnar",
          description: "Traditional breakfast eatery.",
          description_ml: null,
          category: "Restaurant",
          place_type: "food_spot",
          lat: 10.088,
          lng: 77.059,
          address: null,
          cuisine: "Kerala & South Indian",
          signature_dishes: ["Appam & Stew", "Cardamom Tea"],
          price_band: "₹200 – ₹450 per person",
          opening_hours: null,
          opening_hours_verified: false,
          opening_hours_verified_at: null,
          editors_pick: false,
          source_note: "Field survey",
          status: "published",
          source_reference: null,
          fact_checked_at: null,
          created_at: "2026-12-01T00:00:00.000Z",
          updated_at: "2026-12-01T00:00:00.000Z",
          primary_media: null,
          primaryMedia: null,
          media: [],
          rating: {
            place_id: "pl-food-1",
            place_type: "food_spot",
            editors_pick: false,
            published_review_count: 6,
            raw_avg_rating: 4.7,
            bayesian_score: 4.5
          }
        }
      ]
    });

    const html = renderToString(
      React.createElement(DestinationGuideView, {
        destination: populated,
        otherDestinations: [],
        minReviewsForBest: 5,
        basePath: "/destinations"
      })
    );

    expect(html).toContain("October to March");
    expect(html).toContain("NH 85 from Kochi");
    expect(html).toContain("Aluva Railway Station");
    expect(html).toContain("Cochin International Airport");
    expect(html).toContain("/destinations/munnar/places/top-station-view");
    expect(html).toContain("Editor&#x27;s pick");
    expect(html).toContain("Kerala &amp; South Indian");
    expect(html).toContain("Appam &amp; Stew, Cardamom Tea");
    expect(html).toContain("Editor estimate:");
    expect(html).toContain("₹200 – ₹450 per person");
    // pl-food-1 has 6 reviews (>= 5), so Best appears once; pl-att-1 (<5) gets Editor's pick instead
    expect(html).toContain(">Best<");
    expect(html).toContain("Map data OpenStreetMap contributors");
  });

  it("renders PlaceDetailClient with Malayalam description, source_note, and OSM attribution", () => {
    const dest = makeEmptyDestination();
    const html = renderToString(
      React.createElement(PlaceDetailClient, {
        destination: dest,
        place: {
          id: "pl-1",
          destination_id: dest.id,
          slug: "kundala-point",
          name: "Kundala Point",
          name_ml: "കുണ്ടള",
          area: "Kundala",
          description: "High-range reservoir viewpoint.",
          description_ml: "തേയിലത്തോട്ടങ്ങൾക്ക് നടുവിലെ തടാകം.",
          category: "Viewpoint",
          place_type: "attraction",
          lat: 10.145,
          lng: 77.205,
          address: null,
          cuisine: null,
          signature_dishes: null,
          price_band: null,
          opening_hours: null,
          opening_hours_verified: false,
          opening_hours_verified_at: null,
          editors_pick: false,
          source_note: OSM_SOURCE_NOTE,
          status: "published",
          source_reference: "osm:node/999",
          fact_checked_at: null,
          created_at: "2026-12-01T00:00:00.000Z",
          updated_at: "2026-12-01T00:00:00.000Z",
          primary_media: null,
          media: [],
          rating: null
        },
        initialReviews: [],
        basePath: "/destinations"
      })
    );

    expect(html).toContain("/destinations/munnar");
    expect(html).toContain("കുണ്ടള");
    expect(html).toContain("തേയിലത്തോട്ടങ്ങൾക്ക് നടുവിലെ തടാകം.");
    expect(html).toContain(OSM_SOURCE_NOTE);
    expect(html).toContain("Map data OpenStreetMap contributors");
    expect(html).toContain("No reviews yet");
  });

  it("imports OpenStreetMap elements across 8 destinations strictly as unpublished DRAFT places without ratings, photos, or hours", () => {
    expect(OSM_TARGET_DESTINATIONS).toHaveLength(8);
    expect(OSM_TARGET_DESTINATIONS.map((t) => t.key)).toEqual([
      "munnar",
      "kochi",
      "fort-kochi",
      "alappuzha",
      "wayanad",
      "varkala",
      "kumarakom",
      "kovalam"
    ]);

    const mapped = mapOsmElementsToDraftPlaces(
      [
        {
          type: "node",
          id: 101,
          lat: 10.089,
          lon: 77.061,
          tags: {
            name: "Photo Point",
            "name:ml": "ഫോട്ടോ പോയിന്റ്",
            tourism: "viewpoint",
            opening_hours: "Mo-Su 06:00-18:00"
          }
        },
        {
          type: "way",
          id: 202,
          center: { lat: 10.088, lon: 77.059 },
          tags: {
            name: "Spice Tea House",
            amenity: "restaurant",
            cuisine: "kerala;south_indian"
          }
        }
      ],
      "dest-munnar",
      "Munnar"
    );

    expect(mapped).toHaveLength(2);
    for (const draft of mapped) {
      expect(draft.status).toBe("draft");
      expect(draft.source_note).toBe("OpenStreetMap contributors, ODbL");
      expect(draft.opening_hours).toBeNull();
      expect(draft.opening_hours_verified).toBe(false);
      expect(draft.opening_hours_verified_at).toBeNull();
      expect(draft.editors_pick).toBe(false);
    }
    expect(mapped[0]?.place_type).toBe("attraction");
    expect(mapped[0]?.category).toBe("Viewpoint");
    expect(mapped[0]?.name_ml).toBe("ഫോട്ടോ പോയിന്റ്");
    expect(mapped[1]?.place_type).toBe("food_spot");
    expect(mapped[1]?.cuisine).toBe("kerala;south_indian");
  });
});
