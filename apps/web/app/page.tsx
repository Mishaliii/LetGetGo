import React from "react";
import { buildWhatsAppUrl } from "@letgetgo/ui";
import { getNearbyDestinations, getPublishedDestinations } from "../lib/catalogue";
import {
  SAMPLE_MEDICAL_PACKAGE_CARDS,
  SAMPLE_PACKAGE_CARDS
} from "@letgetgo/db";
import { LandingTopBar } from "../components/landing-top-bar";
import { DemoBanner } from "../components/demo-banner";
import { LandingHeroSearch } from "../components/landing-hero-search";
import { LandingOffersCarousel } from "../components/landing-offers-carousel";
import { LandingSectionDeck } from "../components/landing-section-deck";
import type { DeckCardItem } from "../components/landing-section-deck";
import { LandingFlightTrips } from "../components/landing-flight-trips";
import { LandingCollage } from "../components/landing-collage";
import { LandingPromoBanner } from "../components/landing-promo-banner";
import { LandingFooter } from "../components/landing-footer";
import { ContextualWhatsApp } from "../components/contextual-whatsapp";

// Sample Stay Cards (AGENTS.md §3b: Labelled Sample in Demo Mode; zero invented property claims)
const HOTEL_CARDS: DeckCardItem[] = [
  {
    id: "stay-1",
    title: "Mountain Cloud Villa",
    priceText: "₹ 3,850/night Sample",
    description: "Illustrative hillside stay preview for couples.",
    category: "Honeymoon",
    imageUrl: "/photos/stay-twin-room.jpg",
    targetUrl: "/stays",
    isDemo: true
  },
  {
    id: "stay-2",
    title: "Backwater Heritage Homestay",
    priceText: "₹ 4,200/night Sample",
    description: "Illustrative backwater group estate listing preview.",
    category: "Group",
    imageUrl: "/photos/stay-resort-room.jpg",
    targetUrl: "/stays",
    isDemo: true
  },
  {
    id: "stay-3",
    title: "Guruvayur Pilgrim Inn",
    priceText: "₹ 1,800/night Sample",
    description: "Illustrative town stay listing for pilgrim travel.",
    category: "Pilgrim",
    imageUrl: "/photos/stay-cozy-bed.jpg",
    targetUrl: "/stays",
    isDemo: true
  },
  {
    id: "stay-4",
    title: "Forest Canopy Villa",
    priceText: "₹ 5,500/night Sample",
    description: "Illustrative high-range forest retreat preview.",
    category: "Honeymoon",
    imageUrl: "/photos/stay-wooden-room.jpg",
    targetUrl: "/stays",
    isDemo: true
  },
  {
    id: "stay-5",
    title: "Varkala Cliffside Breeze Retreat",
    priceText: "₹ 3,600/night Sample",
    description: "Illustrative coastal cliffside cottage sample listing.",
    category: "Honeymoon",
    imageUrl: "/photos/stay-villa-pool.jpg",
    targetUrl: "/stays",
    isDemo: true
  },
  {
    id: "stay-6",
    title: "Kumarakom Lagoon Villa",
    priceText: "₹ 5,200/night Sample",
    description: "Illustrative lakeside suite preview for family groups.",
    category: "Group",
    imageUrl: "/photos/stay-suite-bedroom.jpg",
    targetUrl: "/stays",
    isDemo: true
  },
  {
    id: "stay-7",
    title: "Sabarimala Transit Lodge",
    priceText: "₹ 1,600/night Sample",
    description: "Illustrative transit lodge preview for pilgrim routes.",
    category: "Pilgrim",
    imageUrl: "/photos/stay-clean-double.jpg",
    targetUrl: "/stays",
    isDemo: true
  },
  {
    id: "stay-8",
    title: "Fort Kochi Heritage Courtyard",
    priceText: "₹ 4,100/night Sample",
    description: "Illustrative heritage courtyard room preview for groups.",
    category: "Group",
    imageUrl: "/photos/stay-bright-room.jpg",
    targetUrl: "/stays",
    isDemo: true
  },
  {
    id: "stay-9",
    title: "Munnar Tea Valley Cottage",
    priceText: "₹ 4,100/night Sample",
    description: "Illustrative highland retreat sample listing.",
    category: "Honeymoon",
    imageUrl: "/photos/stay-clean-double.jpg",
    targetUrl: "/stays",
    isDemo: true
  },
  {
    id: "stay-10",
    title: "Alappuzha Palm Grove Villa",
    priceText: "₹ 6,500/night Sample",
    description: "Illustrative multi-room villa listing for group trips.",
    category: "Group",
    imageUrl: "/photos/stay-villa-pool.jpg",
    targetUrl: "/stays",
    isDemo: true
  },
  {
    id: "stay-11",
    title: "Trivandrum Heritage Stay",
    priceText: "₹ 2,100/night Sample",
    description: "Illustrative city accommodation sample for pilgrim visitors.",
    category: "Pilgrim",
    imageUrl: "/photos/stay-resort-room.jpg",
    targetUrl: "/stays",
    isDemo: true
  },
  {
    id: "stay-12",
    title: "Chottanikkara Peaceful Stay",
    priceText: "₹ 1,750/night Sample",
    description: "Illustrative budget family stay sample listing.",
    category: "Pilgrim",
    imageUrl: "/photos/stay-bright-room.jpg",
    targetUrl: "/stays",
    isDemo: true
  },
  {
    id: "stay-13",
    title: "Wayanad Misty Cabin",
    priceText: "₹ 4,900/night Sample",
    description: "Illustrative highland couple stay preview.",
    category: "Honeymoon",
    imageUrl: "/photos/stay-suite-bedroom.jpg",
    targetUrl: "/stays",
    isDemo: true
  }
];

// Sample Medical & Wellness Packages (AGENTS.md §3b & §0c; TODO(content): lead to review)
const MEDICAL_CARDS: DeckCardItem[] = SAMPLE_MEDICAL_PACKAGE_CARDS.map((item) => ({
  id: item.id,
  title: item.title,
  priceText: item.priceText,
  description: item.description,
  category: item.category,
  imageUrl: item.imageUrl,
  targetUrl: buildWhatsAppUrl({
    message: `Hello LetGetGo, I would like to enquire about the medical package: ${item.title} (${item.priceText}).`
  }),
  isDemo: true,
  ctaLabel: "Enquire"
}));

export default async function HomePage(props: {
  searchParams?: Promise<{ loc?: string }>;
}) {
  const resolvedParams = props.searchParams ? await props.searchParams : undefined;
  const initialLoc = resolvedParams?.loc;
  const [nearbyDestinations, allDestinations] = await Promise.all([
    getNearbyDestinations(),
    getPublishedDestinations()
  ]);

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
    <div className="min-h-screen bg-white text-ink flex flex-col justify-between selection:bg-navy selection:text-white w-full overflow-x-clip font-poppins">
      {/* 1. Minimal Top Bar matching legacy .header-strip */}
      <LandingTopBar />

      {/* Consistent DemoBanner across all demo pages */}
      <DemoBanner itemType="fares or availability" />

      <main className="w-full flex-1">
        {/* 2. All-white Hero: Shared Logo + "Where to?" + Voice Mic + "go" + Nearby / Recently viewed */}
        <LandingHeroSearch nearbyDestinations={nearbyDestinations} />

        {/* 3. "Check Out Your Offers" Carousel (Hidden if 0 DB offers) */}
        <LandingOffersCarousel offers={[]} />

        {/* 4. Legacy Card Rows & Carousels with Working Prev/Next Controls */}
        <LandingSectionDeck
          title="Explore Our Packages from Thrillworth.com"
          chips={packageLocationChips}
          cards={SAMPLE_PACKAGE_CARDS}
          viewMoreUrl="/packages"
          initialLoc={initialLoc}
          surface="ground"
        />

        <LandingSectionDeck
          title="Explore Our Hotel By Category"
          chips={["Honeymoon", "Group", "Pilgrim"]}
          cards={HOTEL_CARDS}
          viewMoreUrl="/stays"
          surface="white"
        />

        <LandingSectionDeck
          title="Explore Our Medical Packages"
          chips={["Health Checkup", "Ayurveda", "Wellness Stay"]}
          cards={MEDICAL_CARDS}
          viewMoreUrl="/packages"
          surface="ground"
        />

        <LandingFlightTrips surface="white" />

        {/* 5. 3-Photo Collage */}
        <LandingCollage surface="ground" />

        {/* 6. Experience Flights and Hotel Booking Band */}
        <LandingPromoBanner surface="white" />
      </main>

      {/* 7. Why LetGetGo + CTA + About + Legacy 5-Column Ground Footer */}
      <LandingFooter />

      {/* Persistent Mobile WhatsApp CTA */}
      <ContextualWhatsApp destinationName="Kerala" />
    </div>
  );
}
