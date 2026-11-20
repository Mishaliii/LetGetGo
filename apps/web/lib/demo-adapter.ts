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
    name: "Kochi",
    tagline: "Historic port city, Chinese fishing nets & colonial spice streets",
    district: "Ernakulam",
    description: "Kerala's commercial gateway blending maritime history in Fort Kochi with the bustling ferry network of Ernakulam. Verified pilot destination.",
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
    tagline: "Highland tea estates, mist-covered ridges & wildlife sanctuaries",
    district: "Idukki",
    description: "Perched at 1,600 metres in the Western Ghats, Munnar features rolling tea plantations and Anamudi peak. Verified pilot destination.",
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
    tagline: "Vembanad backwaters, calm canals & traditional houseboats",
    district: "Alappuzha",
    description: "Center of Kerala's vast backwater canal system, famed for Punnamada lake boat races and tranquil waters. Verified pilot destination.",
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
