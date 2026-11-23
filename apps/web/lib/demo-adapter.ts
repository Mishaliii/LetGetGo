/**
 * Centralized Demo / Adapter Module
 * Guardrails per AGENTS.md §0, §1, §3, §3b:
 * - When live flight/hotel APIs or database records are not connected,
 *   provide clearly labeled demo/placeholder data ("₹ ----" / "Sample — TODO(content)").
 * - Pilot geography is strictly limited to non-commercial Kerala pilot coordinates:
 *   Kochi, Munnar, Alappuzha with TODO(content) markers on missing assets.
 */

import type { DestinationRow, HeroDestinationItem } from "./catalogue";

export interface DemoFlightResult {
  id: string;
  isPlaceholder: boolean;
  airlineName: string;
  flightNumber: string;
  departureTime: string;
  departureAirport: string;
  arrivalTime: string;
  arrivalAirport: string;
  durationText: string;
  stopsCount: number;
  pricePaise?: number;
  refundable: boolean;
}

export const FALLBACK_PILOT_DESTINATIONS: DestinationRow[] = [
  {
    id: "dest-kochi-pilot",
    slug: "kochi",
    name: "Kochi & Fort Kochi",
    tagline: "Historic spice trading port, Chinese fishing nets & colonial architecture",
    district: "Ernakulam",
    description: "Kerala's principal coastal harbour city where Ernakulam's commercial water-ferry network meets the colonial lanes, heritage synagogues, and cantilevered fishing nets of Fort Kochi. TODO(content): Verify regional opening times.",
    hero_image_url: null,
    status: "published",
    published_at: "2026-11-20T00:00:00.000Z",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "dest-munnar-pilot",
    slug: "munnar",
    name: "Munnar",
    tagline: "High-altitude tea estates, misty mountain ridges & Anamudi foothills",
    district: "Idukki",
    description: "Sprawling hill station perched at 1,600 metres above sea level in the Western Ghats. Characterized by contoured tea plantations, cloud-forested sholas, and Nilgiri tahr habitats in Eravikulam National Park. TODO(content): Verify seasonal monsoon road alerts.",
    hero_image_url: null,
    status: "published",
    published_at: "2026-11-20T00:00:00.000Z",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "dest-alappuzha-pilot",
    slug: "alappuzha",
    name: "Alappuzha",
    tagline: "Vembanad backwaters, tranquil labyrinthine canals & traditional kettuvallam",
    district: "Alappuzha",
    description: "Heart of Kerala's navigable backwater network. Intersected by canals, lagoons, and paddy fields cultivated below sea level in Kuttanad. Famed for traditional wooden houseboats and historic water races. TODO(content): Verify ferry boat jetty timings.",
    hero_image_url: null,
    status: "published",
    published_at: "2026-11-20T00:00:00.000Z",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "dest-wayanad-pilot",
    slug: "wayanad",
    name: "Wayanad",
    tagline: "Forested highland plateaus, spice plantations & prehistoric rock shelters",
    district: "Wayanad",
    description: "Bio-rich highland district bordering Karnataka and Tamil Nadu with spice-scented forests, Edakkal cave etchings, and Chembra Peak. Verified pilot destination. TODO(content): Editorial review of forest reserve access.",
    hero_image_url: null,
    status: "published",
    published_at: "2026-11-20T00:00:00.000Z",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "dest-varkala-pilot",
    slug: "varkala",
    name: "Varkala",
    tagline: "Red laterite sea cliffs, natural mineral springs & quiet sandy shores",
    district: "Thiruvananthapuram",
    description: "Coastal cliffside destination overlooking the Arabian Sea, featuring geological red laterite formations, mineral water springs, and Papanasam beach. Verified pilot destination. TODO(content): Verify local coastal advisories.",
    hero_image_url: null,
    status: "published",
    published_at: "2026-11-20T00:00:00.000Z",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "dest-kumarakom-pilot",
    slug: "kumarakom",
    name: "Kumarakom",
    tagline: "Lakeside bird sanctuary, backwater lagoons & mangrove waterways",
    district: "Kottayam",
    description: "Tranquil archipelago on the eastern banks of Vembanad Lake, renowned for migratory bird populations, lotus lagoons, and traditional country canoe trails. Verified pilot destination. TODO(content): Verify migratory season dates.",
    hero_image_url: null,
    status: "published",
    published_at: "2026-11-20T00:00:00.000Z",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "dest-kovalam-pilot",
    slug: "kovalam",
    name: "Kovalam",
    tagline: "Crescent beaches, striped rocky lighthouse & calm surf waters",
    district: "Thiruvananthapuram",
    description: "Historic coastal resort town centered around Lighthouse Beach, Hawah Beach, and Samudra Beach with coastal promenades and rocky headlands. Verified pilot destination. TODO(content): Add verified lifeguard station details.",
    hero_image_url: null,
    status: "published",
    published_at: "2026-11-20T00:00:00.000Z",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

export const FALLBACK_HERO_DESTINATIONS: HeroDestinationItem[] = [
  {
    id: "dest-kochi-pilot",
    slug: "kochi",
    name: "Kochi",
    tagline: "Historic spice port & coastal gateway",
    district: "Ernakulam",
    heroImageUrl: null,
    headline: "Cochin Airport Gateway — TODO(content)",
    routeTitle: "Cochin Airport to Fort Kochi",
    fromPriceInr: null,
    fromPricePaise: null
  },
  {
    id: "dest-munnar-pilot",
    slug: "munnar",
    name: "Munnar",
    tagline: "Tea garden hills & mountain breezes",
    district: "Idukki",
    heroImageUrl: null,
    headline: "Highland Ghat Road Transfers — TODO(content)",
    routeTitle: "Cochin Airport to Munnar",
    fromPriceInr: null,
    fromPricePaise: null
  },
  {
    id: "dest-alappuzha-pilot",
    slug: "alappuzha",
    name: "Alappuzha",
    tagline: "Palm-fringed backwater channels",
    district: "Alappuzha",
    heroImageUrl: null,
    headline: "Vembanad Backwater Cruises — TODO(content)",
    routeTitle: "Cochin to Alappuzha Jetty",
    fromPriceInr: null,
    fromPricePaise: null
  }
];

export const DEMO_FLIGHT_RESULTS: DemoFlightResult[] = [
  {
    id: "demo-fl-1",
    isPlaceholder: true,
    airlineName: "Scheduled Airline Partner — TODO(content)",
    flightNumber: "6E-XXX",
    departureTime: "06:15",
    departureAirport: "COK (Cochin)",
    arrivalTime: "09:30",
    arrivalAirport: "DEL (Delhi)",
    durationText: "3h 15m",
    stopsCount: 0,
    pricePaise: undefined, // Renders "₹ ----"
    refundable: true
  },
  {
    id: "demo-fl-2",
    isPlaceholder: true,
    airlineName: "Scheduled Airline Partner — TODO(content)",
    flightNumber: "AI-XXX",
    departureTime: "10:45",
    departureAirport: "COK (Cochin)",
    arrivalTime: "14:10",
    arrivalAirport: "BOM (Mumbai)",
    durationText: "2h 05m",
    stopsCount: 0,
    pricePaise: undefined, // Renders "₹ ----"
    refundable: true
  },
  {
    id: "demo-fl-3",
    isPlaceholder: true,
    airlineName: "Scheduled Airline Partner — TODO(content)",
    flightNumber: "IX-XXX",
    departureTime: "16:30",
    departureAirport: "TRV (Trivandrum)",
    arrivalTime: "21:15",
    arrivalAirport: "DXB (Dubai)",
    durationText: "4h 15m",
    stopsCount: 1,
    pricePaise: undefined, // Renders "₹ ----"
    refundable: false
  }
];
