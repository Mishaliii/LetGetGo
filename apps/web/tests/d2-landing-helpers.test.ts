import React from "react";
import { describe, it, expect, vi } from "vitest";
import { renderToString } from "react-dom/server";
import { SAMPLE_PACKAGE_CARDS, DEMO_STAYS_CATALOG } from "@letgetgo/db";
import { LandingTopBar } from "../components/landing-top-bar";
import { LabelledPlaceholder } from "../components/labelled-placeholder";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(""),
  usePathname: () => "/"
}));
import { sortDestinationsByDistance, haversineDistanceKm } from "../lib/nearby";
import {
  readRecentlyViewed,
  recordRecentlyViewed,
  deriveRouteMetadata
} from "../lib/recently-viewed";
import {
  ensureUniqueRowPhotos,
  resolveDeckCardCaption,
  type DeckCardItem
} from "../components/landing-section-deck";
import { hasItemLevelRecentTracker } from "../components/recent-view-tracker";
import {
  DEFAULT_MAP_TILE_ATTRIBUTION,
  DEFAULT_MAP_TILE_URL,
  getMapTileConfig
} from "../lib/map-config";

describe("Slice D2 helpers & data hygiene", () => {
  it("computes Haversine distance and sorts nearby Kerala destinations accurately", () => {
    const kochiLat = 9.9312;
    const kochiLng = 76.2673;
    const munnarKm = haversineDistanceKm(kochiLat, kochiLng, 10.0889, 77.0595);
    const trivandrumKm = haversineDistanceKm(kochiLat, kochiLng, 8.5241, 76.9366);
    expect(munnarKm).toBeLessThan(trivandrumKm);

    const ranked = sortDestinationsByDistance(
      [
        { id: "t", slug: "kovalam", name: "Kovalam", district: "Trivandrum", tagline: null, lat: 8.3988, lng: 76.9785, imageUrl: null },
        { id: "m", slug: "munnar", name: "Munnar", district: "Idukki", tagline: null, lat: 10.0889, lng: 77.0595, imageUrl: null }
      ],
      kochiLat,
      kochiLng
    );
    expect(ranked[0]?.slug).toBe("munnar");
    expect(ranked[1]?.slug).toBe("kovalam");
  });

  it("manages Recently Viewed localStorage history safely and handles empty/invalid storage", () => {
    const store = new Map<string, string>();
    const mockStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      }
    };

    expect(readRecentlyViewed(mockStorage)).toEqual([]);

    recordRecentlyViewed({ href: "/destinations/munnar", title: "Munnar", subtitle: "Kerala Destination" }, mockStorage);
    recordRecentlyViewed({ href: "/destinations/kumarakom", title: "Kumarakom", subtitle: "Kerala Destination" }, mockStorage);
    const items = readRecentlyViewed(mockStorage);
    expect(items).toHaveLength(2);
    expect(items[0]?.href).toBe("/destinations/kumarakom");

    store.set("lgg:recently-viewed:v1", "not-json");
    expect(readRecentlyViewed(mockStorage)).toEqual([]);

    expect(deriveRouteMetadata("/")).toBeNull();
    expect(deriveRouteMetadata("/sign-in")).toBeNull();
    expect(deriveRouteMetadata("/destinations/fort-kochi")).toEqual({
      title: "Fort Kochi",
      subtitle: "Kerala Destination",
      imageUrl: "/photos/fort-kochi-card.jpg"
    });
  });

  it("ensureUniqueRowPhotos strips duplicate imageUrl within any row and falls back to placeholder", () => {
    const input: DeckCardItem[] = [
      { id: "1", title: "A", priceText: "₹1", description: "d", category: "c", imageUrl: "/photos/a.jpg", targetUrl: "/" },
      { id: "2", title: "B", priceText: "₹2", description: "d", category: "c", imageUrl: "/photos/a.jpg", targetUrl: "/" },
      { id: "3", title: "C", priceText: "₹3", description: "d", category: "c", imageUrl: "/photos/b.jpg", targetUrl: "/" }
    ];
    const deduped = ensureUniqueRowPhotos(input);
    expect(deduped[0]?.imageUrl).toBe("/photos/a.jpg");
    expect(deduped[1]?.imageUrl).toBeUndefined();
    expect(deduped[2]?.imageUrl).toBe("/photos/b.jpg");
  });

  it("SAMPLE_PACKAGE_CARDS has unique photos per location and non-empty images on every card", () => {
    const byLoc = new Map<string, string[]>();
    for (const pkg of SAMPLE_PACKAGE_CARDS) {
      expect(pkg.imageUrl, `Missing photo on ${pkg.id}`).toBeTruthy();
      const list = byLoc.get(pkg.category) || [];
      list.push(pkg.imageUrl || "");
      byLoc.set(pkg.category, list);
    }

    for (const [loc, urls] of byLoc.entries()) {
      expect(new Set(urls).size, `Duplicate photo in location row: ${loc}`).toBe(urls.length);
    }
  });

  it("DEMO_STAYS_CATALOG contains zero invented distance or hot-water claims", () => {
    const serialized = JSON.stringify(DEMO_STAYS_CATALOG).toLowerCase();
    expect(serialized).not.toContain("24/7 hot water");
    expect(serialized).not.toContain("within 400m");
    expect(serialized).not.toContain("instant ops verification");
  });

  it("D2b helpers: resolveDeckCardCaption matches card badge, item tracker flags detail pages, and MapLibre defaults", () => {
    expect(
      resolveDeckCardCaption({
        id: "pkg-alp-1",
        title: "Vembanad Houseboat Voyage",
        priceText: "₹ 11,499 Sample",
        description: "Backwater cruise",
        category: "Alappuzha",
        imageUrl: "/photos/houseboat-sunset-silhouette.jpg",
        targetUrl: "/packages?loc=alappuzha",
        isDemo: true
      })
    ).toBe("Alappuzha, Kerala");

    expect(
      resolveDeckCardCaption({
        id: "stay-1",
        title: "Mountain Cloud Villa",
        priceText: "₹ 3,850/night Sample",
        description: "Hillside stay",
        category: "Honeymoon",
        imageUrl: "/photos/stay-twin-room.jpg",
        targetUrl: "/stays",
        isDemo: true
      })
    ).toBe("Illustrative photo");

    expect(hasItemLevelRecentTracker("/destinations/munnar")).toBe(true);
    expect(hasItemLevelRecentTracker("/stays/sample-tea-mist-bungalow")).toBe(true);
    expect(hasItemLevelRecentTracker("/packages")).toBe(true);
    expect(hasItemLevelRecentTracker("/flights")).toBe(false);

    expect(getMapTileConfig()).toEqual({
      tileUrl: DEFAULT_MAP_TILE_URL,
      attribution: DEFAULT_MAP_TILE_ATTRIBUTION
    });
  });

  it("D2c: LandingTopBar shows Create Trip with AI pill linking to /plan alongside INR, EN, Login and LabelledPlaceholder uses darker bg-skeleton", () => {
    const topBarHtml = renderToString(React.createElement(LandingTopBar));
    expect(topBarHtml).toContain("Create Trip with AI");
    expect(topBarHtml).toContain('href="/plan"');
    expect(topBarHtml).toContain("INR");
    expect(topBarHtml).toContain("EN");
    expect(topBarHtml).toContain("Login");

    const cardHtml = renderToString(
      React.createElement(LabelledPlaceholder, {
        title: "Sample Stay",
        category: "Honeymoon",
        src: "/photos/stay-twin-room.jpg",
        isDemo: true
      })
    );
    expect(cardHtml).toContain('data-testid="photo-skeleton"');
    expect(cardHtml).toContain("bg-skeleton");
  });
});
