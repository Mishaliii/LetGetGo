import React from "react";
import { getHeroDestinations, getPublishedDestinations } from "../lib/catalogue";
import { LandingTopBar } from "../components/landing-top-bar";
import { LandingHeroSearch } from "../components/landing-hero-search";
import { LandingOffersCarousel } from "../components/landing-offers-carousel";
import { LandingSectionDeck } from "../components/landing-section-deck";
import type { DeckCardItem } from "../components/landing-section-deck";
import { LandingFlightTrips } from "../components/landing-flight-trips";
import { LandingCollage } from "../components/landing-collage";
import { LandingPromoBanner } from "../components/landing-promo-banner";
import { LandingFooter } from "../components/landing-footer";
import { ContextualWhatsApp } from "../components/contextual-whatsapp";

// Sample Kerala Package Cards (AGENTS.md §3b: Labelled Sample in Demo Mode)
const PACKAGE_CARDS: DeckCardItem[] = [
  {
    id: "pkg-1",
    title: "Munnar Misty Tea Trail",
    priceText: "₹ 8,999 Sample",
    description: "3 Nights / 4 Days covering tea plantations and waterfalls.",
    category: "Munnar",
    targetUrl: "/packages",
    isDemo: true
  },
  {
    id: "pkg-2",
    title: "Vembanad Houseboat Voyage",
    priceText: "₹ 11,499 Sample",
    description: "2 Nights / 3 Days luxury backwater cruise with meals.",
    category: "Alappuzha",
    targetUrl: "/packages",
    isDemo: true
  },
  {
    id: "pkg-3",
    title: "Fort Kochi Heritage & Spice",
    priceText: "₹ 6,499 Sample",
    description: "2 Nights / 3 Days colonial walking tour and harbour sunsets.",
    category: "Kochi",
    targetUrl: "/packages",
    isDemo: true
  },
  {
    id: "pkg-4",
    title: "Wayanad Rainforest Explorer",
    priceText: "₹ 9,800 Sample",
    description: "3 Nights / 4 Days wildlife safaris and bamboo rafting.",
    category: "Wayanad",
    targetUrl: "/packages",
    isDemo: true
  }
];

// Sample Stay Cards (AGENTS.md §3b: Labelled Sample in Demo Mode)
const HOTEL_CARDS: DeckCardItem[] = [
  {
    id: "stay-1",
    title: "Mountain Cloud Villa",
    priceText: "₹ 3,850/night Sample",
    description: "Private hillside cottages with infinity valley views.",
    category: "Honeymoon",
    targetUrl: "/stays",
    isDemo: true
  },
  {
    id: "stay-2",
    title: "Backwater Heritage Homestay",
    priceText: "₹ 4,200/night Sample",
    description: "Spacious group estate with authentic Kerala dining.",
    category: "Group",
    targetUrl: "/stays",
    isDemo: true
  },
  {
    id: "stay-3",
    title: "Guruvayur Temple Pilgrim Inn",
    priceText: "₹ 1,800/night Sample",
    description: "Clean spiritual stay within 400m of the temple complex.",
    category: "Pilgrim",
    targetUrl: "/stays",
    isDemo: true
  },
  {
    id: "stay-4",
    title: "Forest Canopy Treehouse",
    priceText: "₹ 5,500/night Sample",
    description: "Secluded rainforest retreat amidst coffee plantations.",
    category: "Honeymoon",
    targetUrl: "/stays",
    isDemo: true
  }
];

// Fixed-Price Transfers as Car Services (AGENTS.md §0b.3 & §3b)
const CAR_CARDS: DeckCardItem[] = [
  {
    id: "car-1",
    title: "Airport to Munnar Sedan",
    priceText: "₹ 2,800",
    description: "Cochin Airport to Munnar with all tolls and ghat parking included.",
    category: "Trip Booking",
    targetUrl: "/transfers?origin=kochi&destination=munnar",
    isDemo: false
  },
  {
    id: "car-2",
    title: "Airport to Alappuzha Jetty",
    priceText: "₹ 2,400",
    description: "Direct airport transfer to houseboat boarding points.",
    category: "Trip Booking",
    targetUrl: "/transfers?origin=kochi&destination=alappuzha",
    isDemo: false
  },
  {
    id: "car-3",
    title: "Kochi City 8-Hour Rental",
    priceText: "₹ 2,200 Sample",
    description: "80 km / 8 hours chauffeured hatchback for city errands.",
    category: "Hourly",
    targetUrl: "/transfers",
    isDemo: true
  },
  {
    id: "car-4",
    title: "Inter-District SUV Rental",
    priceText: "₹ 4,500/day Sample",
    description: "7-seater SUV with vetted ghat-certified driver.",
    category: "Rental",
    targetUrl: "/transfers",
    isDemo: true
  }
];

export default async function HomePage() {
  const heroDestinations = await getHeroDestinations();
  const allDestinations = await getPublishedDestinations();

  // Dynamic chips from real DB destinations if available (ensuring Munnar and core pilot destinations are included)
  const packageLocationChips = allDestinations.length > 0
    ? allDestinations.map((d) => d.name).slice(0, 6)
    : ["Munnar", "Kochi", "Alappuzha", "Wayanad"];

  return (
    <div className="min-h-screen bg-white text-ink flex flex-col justify-between selection:bg-navy selection:text-white w-full overflow-x-hidden font-poppins">
      {/* Demo Mode Notice Banner (AGENTS.md §3b.1) */}
      <div className="w-full bg-ground border-b border-line px-4 py-1.5 text-center text-[11px] font-medium text-navy flex items-center justify-center gap-2">
        <span className="font-bold uppercase tracking-wider text-navy bg-white px-2 py-0.5 rounded border border-line text-[10px]">Demo data:</span>
        <span>Not real fares or availability. All indicative flight &amp; stay rates carry a Sample label per AGENTS.md §3b.</span>
      </div>

      {/* 1. Thin Corner Bar (Reference 01-home-1) */}
      <LandingTopBar />

      <main className="w-full flex-1">
        {/* 2. White Hero: Centered Logo + Search Bar ("Where to?" + "go") + "Near By" Dropdown */}
        <LandingHeroSearch heroDestinations={heroDestinations} />

        {/* 3. "Check Out Your Offers" Carousel (Cleanly hidden if 0 DB offers) */}
        <LandingOffersCarousel offers={[]} />

        {/* 4. Categorized Sections (Order per Reference screens): */}
        {/* a. Packages by location */}
        <LandingSectionDeck
          title="Explore Our Packages By Location"
          chips={packageLocationChips}
          cards={PACKAGE_CARDS}
          viewMoreUrl="/packages"
        />

        {/* b. Hotels by category -> /stays */}
        <LandingSectionDeck
          title="Explore Our Hotel By Category"
          chips={["Honeymoon", "Group", "Pilgrim"]}
          cards={HOTEL_CARDS}
          viewMoreUrl="/stays"
        />

        {/* c. Cars shown as Transfers (Rental, Hourly, Trip Booking) */}
        <LandingSectionDeck
          title="Explore Our Car Services"
          chips={["Rental", "Hourly", "Trip Booking"]}
          cards={CAR_CARDS}
          viewMoreUrl="/transfers"
        />

        {/* d. Flight trips */}
        <LandingFlightTrips />

        {/* Note: Trains and Cruise sections are completely HIDDEN per AGENTS.md §0b.3 */}

        {/* 5. 3-Photo Collage */}
        <LandingCollage />

        {/* 6. Promo Band */}
        <LandingPromoBanner />
      </main>

      {/* 7. Footer Group: 5-Column Gradient + 3 SEO Blocks + Gradient CTA + About Tabs + Navy Bottom Bar */}
      <LandingFooter />

      {/* Persistent Mobile WhatsApp CTA */}
      <ContextualWhatsApp destinationName="Kerala" />
    </div>
  );
}
