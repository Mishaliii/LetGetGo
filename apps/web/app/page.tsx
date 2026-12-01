import React from "react";
import { getHeroDestinations, getPublishedDestinations } from "../lib/catalogue";
import { SAMPLE_PACKAGE_CARDS } from "../lib/demo-adapter";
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

// Sample Stay Cards (AGENTS.md §3b: Labelled Sample in Demo Mode)
const HOTEL_CARDS: DeckCardItem[] = [
  {
    id: "stay-1",
    title: "Mountain Cloud Villa",
    priceText: "₹ 3,850/night Sample",
    description: "Private hillside cottages with infinity valley views.",
    category: "Honeymoon",
    imageUrl: "/photos/stay-twin-room.jpg",
    targetUrl: "/stays",
    isDemo: true
  },
  {
    id: "stay-2",
    title: "Backwater Heritage Homestay",
    priceText: "₹ 4,200/night Sample",
    description: "Spacious group estate with authentic Kerala dining.",
    category: "Group",
    imageUrl: "/photos/stay-resort-room.jpg",
    targetUrl: "/stays",
    isDemo: true
  },
  {
    id: "stay-3",
    title: "Guruvayur Temple Pilgrim Inn",
    priceText: "₹ 1,800/night Sample",
    description: "Clean spiritual stay within 400m of the temple complex.",
    category: "Pilgrim",
    imageUrl: "/photos/stay-cozy-bed.jpg",
    targetUrl: "/stays",
    isDemo: true
  },
  {
    id: "stay-4",
    title: "Forest Canopy Treehouse",
    priceText: "₹ 5,500/night Sample",
    description: "Secluded rainforest retreat amidst coffee plantations.",
    category: "Honeymoon",
    imageUrl: "/photos/stay-wooden-room.jpg",
    targetUrl: "/stays",
    isDemo: true
  },
  {
    id: "stay-5",
    title: "Varkala Cliffside Breeze Retreat",
    priceText: "₹ 3,600/night Sample",
    description: "Oceanfront sunset cottages perched on the red laterite cliff.",
    category: "Honeymoon",
    imageUrl: "/photos/stay-villa-pool.jpg",
    targetUrl: "/stays",
    isDemo: true
  },
  {
    id: "stay-6",
    title: "Kumarakom Lagoon Heritage Villa",
    priceText: "₹ 5,200/night Sample",
    description: "Lakeside family suite with private veranda and canoe access.",
    category: "Group",
    imageUrl: "/photos/stay-suite-bedroom.jpg",
    targetUrl: "/stays",
    isDemo: true
  },
  {
    id: "stay-7",
    title: "Sabarimala Pilgrim Base Lodge",
    priceText: "₹ 1,600/night Sample",
    description: "Convenient transit lodge with 24/7 hot water and vegetarian mess.",
    category: "Pilgrim",
    imageUrl: "/photos/stay-cozy-bed.jpg",
    targetUrl: "/stays",
    isDemo: true
  },
  {
    id: "stay-8",
    title: "Fort Kochi Colonial Courtyard",
    priceText: "₹ 4,100/night Sample",
    description: "Restored Dutch quarter heritage manor for travel groups.",
    category: "Group",
    imageUrl: "/photos/stay-suite-bedroom.jpg",
    targetUrl: "/stays",
    isDemo: true
  },
  {
    id: "stay-9",
    title: "Munnar Misty Valley Cottage",
    priceText: "₹ 4,100/night Sample",
    description: "Romantic tea-plantation retreat with private balcony.",
    category: "Honeymoon",
    imageUrl: "/photos/stay-wooden-room.jpg",
    targetUrl: "/stays",
    isDemo: true
  },
  {
    id: "stay-10",
    title: "Alappuzha Palm Grove Villa",
    priceText: "₹ 6,500/night Sample",
    description: "Spacious 4-bedroom estate with private garden.",
    category: "Group",
    imageUrl: "/photos/stay-villa-pool.jpg",
    targetUrl: "/stays",
    isDemo: true
  },
  {
    id: "stay-11",
    title: "Padmanabhaswamy Heritage Haveli",
    priceText: "₹ 2,100/night Sample",
    description: "Traditional accommodation near the East Fort gate.",
    category: "Pilgrim",
    imageUrl: "/photos/stay-resort-room.jpg",
    targetUrl: "/stays",
    isDemo: true
  },
  {
    id: "stay-12",
    title: "Chottanikkara Peaceful Stay",
    priceText: "₹ 1,750/night Sample",
    description: "Budget-friendly family lodge near the temple road.",
    category: "Pilgrim",
    imageUrl: "/photos/stay-twin-room.jpg",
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
    imageUrl: "/photos/car-winding-road.jpg",
    targetUrl: "/transfers?origin=kochi&destination=munnar",
    isDemo: false
  },
  {
    id: "car-2",
    title: "Airport to Alappuzha Jetty",
    priceText: "₹ 2,400",
    description: "Direct airport transfer to houseboat boarding points.",
    category: "Trip Booking",
    imageUrl: "/photos/car-winding-road.jpg",
    targetUrl: "/transfers?origin=kochi&destination=alappuzha",
    isDemo: false
  },
  {
    id: "car-3",
    title: "Kochi City 8-Hour Rental",
    priceText: "₹ 2,200 Sample",
    description: "80 km / 8 hours chauffeured hatchback for city errands.",
    category: "Hourly",
    imageUrl: "/photos/car-woods-road.jpg",
    targetUrl: "/transfers",
    isDemo: true
  },
  {
    id: "car-4",
    title: "Inter-District SUV Rental",
    priceText: "₹ 4,500/day Sample",
    description: "7-seater SUV with experienced hill-route driver.",
    category: "Rental",
    imageUrl: "/photos/car-grey-suv.jpg",
    targetUrl: "/transfers",
    isDemo: true
  },
  {
    id: "car-5",
    title: "Munnar Tea Plantation 4x4",
    priceText: "₹ 3,800/day Sample",
    description: "Rugged terrain vehicle for high-range off-road viewpoints.",
    category: "Rental",
    imageUrl: "/photos/car-grey-suv.jpg",
    targetUrl: "/transfers",
    isDemo: true
  },
  {
    id: "car-6",
    title: "Trivandrum 4-Hour Executive Car",
    priceText: "₹ 1,400 Sample",
    description: "Chauffeured sedan for city meetings and temple visits.",
    category: "Hourly",
    imageUrl: "/photos/car-winding-road.jpg",
    targetUrl: "/transfers",
    isDemo: true
  },
  {
    id: "car-7",
    title: "Cochin Airport to Kovalam Beach",
    priceText: "₹ 4,200",
    description: "Direct highway transfer via NH 66 bypass with tolls included.",
    category: "Trip Booking",
    imageUrl: "/photos/car-winding-road.jpg",
    targetUrl: "/transfers?origin=kochi&destination=kovalam",
    isDemo: false
  },
  {
    id: "car-8",
    title: "Calicut to Wayanad Ghat Sedan",
    priceText: "₹ 2,600",
    description: "Comfortable air-conditioned sedan via Thamarassery Churam.",
    category: "Trip Booking",
    imageUrl: "/photos/car-winding-road.jpg",
    targetUrl: "/transfers?origin=calicut&destination=wayanad",
    isDemo: false
  },
  {
    id: "car-9",
    title: "Wayanad 4x4 Mountain Jeep",
    priceText: "₹ 4,000/day Sample",
    description: "All-terrain vehicle for high-altitude forest routes.",
    category: "Rental",
    imageUrl: "/photos/car-grey-suv.jpg",
    targetUrl: "/transfers",
    isDemo: true
  },
  {
    id: "car-10",
    title: "Kochi Self-Drive Hatchback",
    priceText: "₹ 2,500/day Sample",
    description: "Compact 5-seater for coastal scenic road drives.",
    category: "Rental",
    imageUrl: "/photos/car-woods-road.jpg",
    targetUrl: "/transfers",
    isDemo: true
  },
  {
    id: "car-11",
    title: "Kochi 4-Hour Shopping Sedan",
    priceText: "₹ 1,200 Sample",
    description: "40 km / 4 hours chauffeured sedan for Fort Kochi visits.",
    category: "Hourly",
    imageUrl: "/photos/car-winding-road.jpg",
    targetUrl: "/transfers",
    isDemo: true
  },
  {
    id: "car-12",
    title: "Calicut Airport 6-Hour City Cab",
    priceText: "₹ 1,900 Sample",
    description: "60 km / 6 hours city transfer and sightseeing car.",
    category: "Hourly",
    imageUrl: "/photos/car-winding-road.jpg",
    targetUrl: "/transfers",
    isDemo: true
  }
];

export default async function HomePage(props: {
  searchParams?: Promise<{ loc?: string }>;
}) {
  const resolvedParams = props.searchParams ? await props.searchParams : undefined;
  const initialLoc = resolvedParams?.loc;
  const heroDestinations = await getHeroDestinations();
  const allDestinations = await getPublishedDestinations();

  // Dynamic chips derived from published destinations that have available packages
  // Normalize "&" -> "and" so DB "Kochi & Fort Kochi" (slug "kochi") matches "Kochi and Fort Kochi"
  const normalizeLoc = (val: string) =>
    val.toLowerCase().replace(/&/g, " and ").replace(/\s+/g, " ").trim();

  const packageCategories = Array.from(
    new Set(SAMPLE_PACKAGE_CARDS.map((p) => p.category))
  );
  const packageLocationChips = allDestinations
    .filter((d) => !d.name.toLowerCase().includes("test"))
    .map((d) => {
      const normName = normalizeLoc(d.name);
      const normSlug = d.slug.toLowerCase().trim();
      return packageCategories.find((cat) => {
        const normCat = normalizeLoc(cat);
        return (
          normName === normCat ||
          normName.includes(normCat) ||
          normCat.includes(normName) ||
          normCat.includes(normSlug)
        );
      });
    })
    .filter((chip, idx, arr): chip is string => Boolean(chip) && arr.indexOf(chip) === idx);

  return (
    <div className="min-h-screen bg-white text-ink flex flex-col justify-between selection:bg-navy selection:text-white w-full overflow-x-hidden font-poppins">
      {/* Demo Mode Notice Banner */}
      <div className="w-full bg-ground border-b border-line px-4 py-1.5 text-center text-[11px] font-medium text-ink flex items-center justify-center gap-2">
        <span className="font-bold uppercase tracking-wider text-navy bg-white px-2 py-0.5 rounded border border-line text-[10px]">Demo data:</span>
        <span>Demo data: not real fares or availability.</span>
      </div>

      {/* 1. Thin Corner Bar (Reference 01-home-1) */}
      <LandingTopBar />

      <main className="w-full flex-1">
        {/* 2. White Hero: Centered Logo + Search Bar ("Where to?" + "go") + "Near By" Dropdown */}
        <LandingHeroSearch heroDestinations={heroDestinations} />

        {/* 3. "Check Out Your Offers" Carousel (Cleanly hidden if 0 DB offers) */}
        <LandingOffersCarousel offers={[]} />

        {/* 4. Categorized Sections (Strictly alternating surface bands with border-line dividers): */}
        {/* a. Packages by location (surface: ground) */}
        <LandingSectionDeck
          title="Explore Our Packages By Location"
          chips={packageLocationChips}
          cards={SAMPLE_PACKAGE_CARDS}
          viewMoreUrl="/packages"
          initialLoc={initialLoc}
          surface="ground"
        />

        {/* b. Hotels by category -> /stays (surface: white) */}
        <LandingSectionDeck
          title="Explore Our Hotel By Category"
          chips={["Honeymoon", "Group", "Pilgrim"]}
          cards={HOTEL_CARDS}
          viewMoreUrl="/stays"
          surface="white"
        />

        {/* c. Cars shown as Transfers (surface: ground) */}
        <LandingSectionDeck
          title="Explore Our Car Services"
          chips={["Rental", "Hourly", "Trip Booking"]}
          cards={CAR_CARDS}
          viewMoreUrl="/transfers"
          surface="ground"
        />

        {/* d. Flight trips (surface: white) */}
        <LandingFlightTrips surface="white" />

        {/* Note: Trains and Cruise sections are completely HIDDEN per AGENTS.md §0b.3 */}

        {/* 5. 3-Photo Collage (surface: ground) */}
        <LandingCollage surface="ground" />

        {/* 6. Promo Band (surface: white) */}
        <LandingPromoBanner surface="white" />
      </main>

      {/* 7. Footer Group: 5-Column Gradient + 3 SEO Blocks + Gradient CTA + About Tabs + Navy Bottom Bar */}
      <LandingFooter />

      {/* Persistent Mobile WhatsApp CTA */}
      <ContextualWhatsApp destinationName="Kerala" />
    </div>
  );
}
