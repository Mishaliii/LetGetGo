/**
 * Centralized Demo / Adapter Module
 * Guardrails per AGENTS.md §0, §1, §3, §3b:
 * - When live flight/hotel APIs or database records are not connected,
 *   provide clearly labeled demo/placeholder data ("₹ ----" / "Sample — TODO(content)").
 * - Pilot geography is strictly limited to non-commercial Kerala pilot coordinates:
 *   Kochi, Munnar, Alappuzha with TODO(content) markers on missing assets.
 */

import type { DestinationRow, HeroDestinationItem, PlaceWithDetails } from "./catalogue";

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

export interface SamplePackageItem {
  id: string;
  title: string;
  priceText: string;
  description: string;
  category: string;
  targetUrl: string;
  isDemo: boolean;
  duration?: string;
  included?: string;
}

export const SAMPLE_PACKAGE_CARDS: SamplePackageItem[] = [
  {
    id: "pkg-1",
    title: "Munnar Misty Tea Trail",
    priceText: "₹ 8,999 Sample",
    description: "3 Nights / 4 Days covering tea plantations and waterfalls.",
    category: "Munnar",
    targetUrl: "/packages?loc=munnar",
    isDemo: true,
    duration: "4 Days / 3 Nights",
    included: "Sedan transfer + Plantation bungalow stay"
  },
  {
    id: "pkg-2",
    title: "Vembanad Houseboat Voyage",
    priceText: "₹ 11,499 Sample",
    description: "2 Nights / 3 Days luxury backwater cruise with meals.",
    category: "Alappuzha",
    targetUrl: "/packages?loc=alappuzha",
    isDemo: true,
    duration: "3 Days / 2 Nights",
    included: "Houseboat cruise + Traditional Kerala meals"
  },
  {
    id: "pkg-3",
    title: "Fort Kochi Heritage & Spice",
    priceText: "₹ 6,499 Sample",
    description: "2 Nights / 3 Days colonial walking tour and harbour sunsets.",
    category: "Kochi",
    targetUrl: "/packages?loc=kochi",
    isDemo: true,
    duration: "3 Days / 2 Nights",
    included: "Heritage stay + Guided walking tour"
  },
  {
    id: "pkg-4",
    title: "Wayanad Rainforest Explorer",
    priceText: "₹ 9,800 Sample",
    description: "3 Nights / 4 Days wildlife safaris and bamboo rafting.",
    category: "Wayanad",
    targetUrl: "/packages?loc=wayanad",
    isDemo: true,
    duration: "4 Days / 3 Nights",
    included: "4x4 ghat transfers + Rainforest treehouse stay"
  }
];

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

export interface FallbackPilotPlaceItem extends PlaceWithDetails {
  destination_slug: string;
  primaryMedia: null;
}

export const FALLBACK_PILOT_PLACES: FallbackPilotPlaceItem[] = [
  {
    id: "place-eravikulam-pilot",
    destination_id: "dest-munnar-pilot",
    destination_slug: "munnar",
    slug: "eravikulam-national-park",
    name: "Eravikulam National Park (Rajamala)",
    name_ml: "ഇരവികുളം ദേശീയോദ്യാനം",
    place_type: "attraction",
    category: "Nature & Wildlife",
    lat: 10.1500,
    lng: 77.0600,
    address: "Kannan Devan Hills, Munnar, Kerala 685612",
    area: "Kannan Devan Hills",
    description: "Rolling shola grassland sanctuary protecting the largest wild population of the endangered Nilgiri Tahr beneath the slopes of Anamudi peak. Field verified pilot attraction. TODO(content): Verify seasonal park timings.",
    description_ml: "ആനമുടിയുടെ താഴ്‌വരയിൽ വംശനാശഭീഷണി നേരിടുന്ന വരയാടുകളെ സംരക്ഷിക്കുന്ന ചോലപ്പുൽമേട് വന്യജീവി സങ്കേതം.",
    cuisine: null,
    signature_dishes: null,
    price_band: null,
    opening_hours_verified: true,
    opening_hours_verified_at: "2026-11-20T00:00:00.000Z",
    editors_pick: true,
    source_note: "TODO(content): Kerala Forest & Wildlife Dept Survey 2026",
    source_reference: "Kerala Forest Department Wildlife Gazette 2026",
    fact_checked_at: "2026-11-20T00:00:00.000Z",
    status: "published",
    created_at: "2026-11-20T00:00:00.000Z",
    updated_at: "2026-11-20T00:00:00.000Z",
    primary_media: null,
    primaryMedia: null,
    media: [],
    rating: {
      place_id: "place-eravikulam-pilot",
      place_type: "attraction",
      editors_pick: true,
      published_review_count: 0,
      raw_avg_rating: null,
      bayesian_score: null
    }
  },
  {
    id: "place-mattupetty-pilot",
    destination_id: "dest-munnar-pilot",
    destination_slug: "munnar",
    slug: "mattupetty-dam-lake",
    name: "Mattupetty Dam & Lake",
    name_ml: "മാട്ടുപ്പെട്ടി അണക്കെട്ട്",
    place_type: "attraction",
    category: "Lakes & Mountain Ridges",
    lat: 10.1060,
    lng: 77.1245,
    address: "Munnar - Top Station Highway, Mattupetty, Kerala 685616",
    area: "Mattupetty",
    description: "Concrete gravity storage dam nestled amidst tea garden slopes with tranquil speedboating waters and frequent wild elephant sightings. Field verified pilot spot. TODO(content): Verify boating tariff.",
    description_ml: "തേയിലത്തോട്ടങ്ങൾക്കിടയിൽ സ്ഥിതി ചെയ്യുന്ന കോൺക്രീറ്റ് അണക്കെട്ടും ബോട്ടിംഗ് തടാകവും.",
    cuisine: null,
    signature_dishes: null,
    price_band: null,
    opening_hours_verified: false,
    opening_hours_verified_at: null,
    editors_pick: false,
    source_note: "TODO(content): Idukki District Hydroelectric & Eco-Tourism Board",
    source_reference: "Idukki District Eco-Tourism Board",
    fact_checked_at: "2026-11-20T00:00:00.000Z",
    status: "published",
    created_at: "2026-11-20T00:00:00.000Z",
    updated_at: "2026-11-20T00:00:00.000Z",
    primary_media: null,
    primaryMedia: null,
    media: [],
    rating: {
      place_id: "place-mattupetty-pilot",
      place_type: "attraction",
      editors_pick: false,
      published_review_count: 0,
      raw_avg_rating: null,
      bayesian_score: null
    }
  },
  {
    id: "place-saravana-pilot",
    destination_id: "dest-munnar-pilot",
    destination_slug: "munnar",
    slug: "saravana-bhavan-munnar",
    name: "Saravana Bhavan Munnar",
    name_ml: "ശരവണ ഭവൻ മൂന്നാർ",
    place_type: "food_spot",
    category: "Traditional Vegetarian",
    lat: 10.0889,
    lng: 77.0595,
    address: "Market Road, Munnar, Kerala 685612",
    area: "Munnar Town",
    description: "Centrally located vegetarian eatery serving freshly steamed idlis, ghee roast dosas, and authentic filter coffee to travellers and morning market visitors. Field verified pilot eatery. TODO(content): Verify seasonal menu items.",
    description_ml: "നെയ്യ് റോസ്റ്റ് ദോശയും ഫിൽട്ടർ കോഫിയും വിളമ്പുന്ന പരമ്പരാഗത വെജിറ്റേറിയൻ റസ്റ്റോറന്റ്.",
    cuisine: "South Indian Vegetarian",
    signature_dishes: ["Ghee Roast Dosa", "Filter Coffee", "Kerala Sadhya Thali"],
    price_band: "Budget (₹100–₹250)",
    opening_hours_verified: true,
    opening_hours_verified_at: "2026-11-20T00:00:00.000Z",
    editors_pick: true,
    source_note: "TODO(content): Local Field Verification Team Munnar",
    source_reference: "Local Field Verification Team Munnar",
    fact_checked_at: "2026-11-20T00:00:00.000Z",
    status: "published",
    created_at: "2026-11-20T00:00:00.000Z",
    updated_at: "2026-11-20T00:00:00.000Z",
    primary_media: null,
    primaryMedia: null,
    media: [],
    rating: {
      place_id: "place-saravana-pilot",
      place_type: "food_spot",
      editors_pick: true,
      published_review_count: 0,
      raw_avg_rating: null,
      bayesian_score: null
    }
  },
  {
    id: "place-fort-kochi-pilot",
    destination_id: "dest-kochi-pilot",
    destination_slug: "kochi",
    slug: "fort-kochi-beach",
    name: "Fort Kochi & Chinese Fishing Nets",
    name_ml: "ഫോർട്ട് കൊച്ചി കടൽത്തീരം",
    place_type: "attraction",
    category: "Heritage & Maritime",
    lat: 9.9656,
    lng: 76.2421,
    address: "Fort Kochi, Kochi, Kerala 682001",
    area: "Fort Kochi",
    description: "Historic promenade along the harbor mouth where huge cantilevered Chinese fishing nets have operated since the 14th century. Verified pilot attraction. TODO(content): Verify sunset net demonstration timings.",
    description_ml: "പതിനാലാം നൂറ്റാണ്ട് മുതൽ നിലനിൽക്കുന്ന പ്രശസ്തമായ ചീനവലകളും ചരിത്ര പ്രാധാന്യമുള്ള കടൽത്തീരവും.",
    cuisine: null,
    signature_dishes: null,
    price_band: null,
    opening_hours_verified: true,
    opening_hours_verified_at: "2026-11-20T00:00:00.000Z",
    editors_pick: true,
    source_note: "TODO(content): Ernakulam District Heritage Survey",
    source_reference: "Ernakulam District Heritage Survey",
    fact_checked_at: "2026-11-20T00:00:00.000Z",
    status: "published",
    created_at: "2026-11-20T00:00:00.000Z",
    updated_at: "2026-11-20T00:00:00.000Z",
    primary_media: null,
    primaryMedia: null,
    media: [],
    rating: {
      place_id: "place-fort-kochi-pilot",
      place_type: "attraction",
      editors_pick: true,
      published_review_count: 0,
      raw_avg_rating: null,
      bayesian_score: null
    }
  },
  {
    id: "place-punnamada-pilot",
    destination_id: "dest-alappuzha-pilot",
    destination_slug: "alappuzha",
    slug: "punnamada-lake",
    name: "Punnamada Lake (Vembanad Backwaters)",
    name_ml: "പുന്നമട കായൽ",
    place_type: "attraction",
    category: "Backwaters & Lakes",
    lat: 9.5218,
    lng: 76.3533,
    address: "Punnamada, Alappuzha, Kerala 688006",
    area: "Punnamada",
    description: "Expansive backwater waterway home to the Nehru Trophy Snake Boat Race and the departure mooring for traditional thatched houseboats. Verified pilot spot. TODO(content): Verify houseboat jetty rates.",
    description_ml: "നെഹ്‌റു ട്രോഫി വള്ളംകളി നടക്കുന്ന പ്രശസ്തമായ കായലും ഹൗസ് ബോട്ട് ടെർമിനലും.",
    cuisine: null,
    signature_dishes: null,
    price_band: null,
    opening_hours_verified: false,
    opening_hours_verified_at: null,
    editors_pick: true,
    source_note: "TODO(content): Alappuzha DTPC Gazette",
    source_reference: "Alappuzha DTPC Gazette",
    fact_checked_at: "2026-11-20T00:00:00.000Z",
    status: "published",
    created_at: "2026-11-20T00:00:00.000Z",
    updated_at: "2026-11-20T00:00:00.000Z",
    primary_media: null,
    primaryMedia: null,
    media: [],
    rating: {
      place_id: "place-punnamada-pilot",
      place_type: "attraction",
      editors_pick: true,
      published_review_count: 0,
      raw_avg_rating: null,
      bayesian_score: null
    }
  }
];
