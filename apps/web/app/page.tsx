import React from "react";
import Link from "next/link";
import {
  Header,
  CategoryPills,
  PillButton,
  Badge,
  Footer
} from "@letgetgo/ui";
import { getHeroDestinations, getPublishedDestinations } from "../lib/catalogue";
import { ContextualWhatsApp } from "../components/contextual-whatsapp";
import { LandingAiSearch } from "../components/landing-ai-search";
import { LandingOffersTabs } from "../components/landing-offers-tabs";
import {
  ShieldCheck,
  Users,
  Clock,
  Lock
} from "lucide-react";

export default async function HomePage() {
  const heroDestinations = await getHeroDestinations();
  const allDestinations = await getPublishedDestinations();

  return (
    <div className="min-h-screen bg-white text-ink flex flex-col justify-between selection:bg-navy selection:text-white w-full overflow-x-hidden font-poppins">
      {/* ==================================================================
          1. Legacy Home Header: Top Currency/Profile Bar + Large Centred Logo
         ================================================================== */}
      <Header variant="home" hideSearch />

      {/* 2. Category Navigation Pills */}
      <CategoryPills activeCategory="flights" />

      <main className="w-full flex-1">
        {/* ==================================================================
            Hero Search Section: Legacy #search with AI Intent Router
            Padding: clamp(64px, 10vh, 160px)
           ================================================================== */}
        <section className="bg-ground border-b border-line px-4 sm:px-6 lg:px-8 py-[clamp(48px,8vh,110px)] text-center">
          <div className="max-w-4xl mx-auto space-y-6">
            <span className="text-xs uppercase tracking-widest text-navy font-semibold bg-white px-4 py-1.5 rounded-full border border-line shadow-2xs inline-block">
              Kerala-First Travel Platform &bull; Fixed-Price Road Transfers &amp; Partner Feeds
            </span>

            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-navy leading-tight tracking-tight">
              Where in Kerala are you headed?
            </h1>

            <p className="text-sm sm:text-base text-ink/80 max-w-2xl mx-auto leading-relaxed">
              Plan your journey with AI intent routing, lock in verified fixed-price transfers in paise, or coordinate group trips in shared Trip Space.
            </p>

            <div className="pt-2">
              <LandingAiSearch />
            </div>
          </div>
        </section>

        {/* ==================================================================
            Section 1: Special Offers & Routes (Legacy #strip-list)
            Layout: Interactive Tab Switcher + Card Deck on White Ground
            Padding: clamp(64px, 10vh, 160px)
           ================================================================== */}
        <section className="py-[clamp(64px,10vh,140px)] px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
          <LandingOffersTabs />
        </section>

        {/* ==================================================================
            Section 2: Connected Kerala Routes (Legacy #strip-list2 - "Let get in")
            Layout: Alternating Row/Strip List Format with Badges & Fixed Prices
            Background: Ground #e8edf3
            Padding: clamp(64px, 10vh, 140px)
           ================================================================== */}
        <section className="bg-ground border-t border-b border-line py-[clamp(64px,10vh,140px)] px-4 sm:px-6 lg:px-8 w-full">
          <div className="max-w-7xl mx-auto space-y-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-baseline gap-4 border-b border-line pb-4">
              <div>
                <span className="text-xs uppercase tracking-wider text-red font-semibold block mb-1">
                  Connected Highways &amp; Ghat Roads
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold text-navy">
                  Verified Ground Routes &bull; Fixed Upfront Fares
                </h2>
              </div>
              <Link href="/kerala">
                <PillButton variant="outline" size="sm" className="text-xs">
                  View All Routes &rarr;
                </PillButton>
              </Link>
            </div>

            {/* Alternating Row Strip List Layout */}
            <div className="space-y-4">
              {/* Route Row 1: Cochin Airport to Munnar */}
              <div className="bg-white rounded-2xl border border-line p-5 sm:p-6 shadow-xs hover:shadow-md transition-shadow flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-navy/10 text-navy flex items-center justify-center shrink-0 font-bold text-sm">
                    01
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-bold text-navy">
                        Cochin International Airport (COK) &rarr; Munnar
                      </h3>
                      <Badge variant="navy">Verified Ghat Route</Badge>
                    </div>
                    <p className="text-xs text-ink/75 max-w-2xl">
                      Via: <span className="font-medium text-navy">Perumbavoor, Kothamangalam, Neriamangalam, Adimali</span> &bull; 18 Hairpin bends &bull; Cheeyappara &amp; Valara waterfall viewpoints.
                    </p>
                    <div className="flex items-center gap-4 text-xs font-mono text-muted pt-1">
                      <span>115 km distance</span>
                      <span>&bull;</span>
                      <span>~3h 45m travel time</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-6 pt-4 md:pt-0 border-t md:border-t-0 border-line shrink-0">
                  <div className="text-left md:text-right">
                    <span className="text-[11px] text-muted block">Fixed Fare</span>
                    <span className="text-lg font-bold text-red font-mono">
                      {heroDestinations[1]?.fromPricePaise ? `₹ ${(heroDestinations[1].fromPricePaise / 100).toLocaleString("en-IN")}` : "₹ ----"}
                    </span>
                  </div>
                  <Link href="/transfers?origin=kochi&destination=munnar">
                    <PillButton variant="red" size="sm" className="font-semibold">
                      Book Ride
                    </PillButton>
                  </Link>
                </div>
              </div>

              {/* Route Row 2: Munnar to Alappuzha */}
              <div className="bg-white rounded-2xl border border-line p-5 sm:p-6 shadow-xs hover:shadow-md transition-shadow flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-navy/10 text-navy flex items-center justify-center shrink-0 font-bold text-sm">
                    02
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-bold text-navy">
                        Munnar &rarr; Alappuzha Finishing Point Jetty
                      </h3>
                      <Badge variant="navy">Tea to Backwaters</Badge>
                    </div>
                    <p className="text-xs text-ink/75 max-w-2xl">
                      Via: <span className="font-medium text-navy">Adimali, Muvattupuzha, Kottayam, Changanassery</span> &bull; Direct connection to Vembanad houseboat boarding jetties.
                    </p>
                    <div className="flex items-center gap-4 text-xs font-mono text-muted pt-1">
                      <span>162 km distance</span>
                      <span>&bull;</span>
                      <span>~4h 30m travel time</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-6 pt-4 md:pt-0 border-t md:border-t-0 border-line shrink-0">
                  <div className="text-left md:text-right">
                    <span className="text-[11px] text-muted block">Fixed Fare</span>
                    <span className="text-lg font-bold text-red font-mono">
                      {heroDestinations[2]?.fromPricePaise ? `₹ ${(heroDestinations[2].fromPricePaise / 100).toLocaleString("en-IN")}` : "₹ ----"}
                    </span>
                  </div>
                  <Link href="/transfers?origin=munnar&destination=alappuzha">
                    <PillButton variant="red" size="sm" className="font-semibold">
                      Book Ride
                    </PillButton>
                  </Link>
                </div>
              </div>

              {/* Route Row 3: Cochin Airport to Fort Kochi */}
              <div className="bg-white rounded-2xl border border-line p-5 sm:p-6 shadow-xs hover:shadow-md transition-shadow flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-navy/10 text-navy flex items-center justify-center shrink-0 font-bold text-sm">
                    03
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-bold text-navy">
                        Cochin Airport (COK) &rarr; Fort Kochi Heritage Zone
                      </h3>
                      <Badge variant="navy">Airport Gateway</Badge>
                    </div>
                    <p className="text-xs text-ink/75 max-w-2xl">
                      Via: <span className="font-medium text-navy">Aluva, Kalamassery, Container Road, Island Crossing</span> &bull; Toll included, professional airport pick-up service.
                    </p>
                    <div className="flex items-center gap-4 text-xs font-mono text-muted pt-1">
                      <span>44 km distance</span>
                      <span>&bull;</span>
                      <span>~1h 15m travel time</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-6 pt-4 md:pt-0 border-t md:border-t-0 border-line shrink-0">
                  <div className="text-left md:text-right">
                    <span className="text-[11px] text-muted block">Fixed Fare</span>
                    <span className="text-lg font-bold text-red font-mono">
                      {heroDestinations[0]?.fromPricePaise ? `₹ ${(heroDestinations[0].fromPricePaise / 100).toLocaleString("en-IN")}` : "₹ ----"}
                    </span>
                  </div>
                  <Link href="/transfers?origin=kochi&destination=kochi">
                    <PillButton variant="red" size="sm" className="font-semibold">
                      Book Ride
                    </PillButton>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ==================================================================
            Section 3: Sister Brand Curated Journeys (Legacy #strip-list3 - "Thrill Worth")
            Layout: Alternating Feature Cards Rail with Itinerary Highlights
            Background: White #ffffff
            Padding: clamp(64px, 10vh, 140px)
           ================================================================== */}
        <section className="py-[clamp(64px,10vh,140px)] px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-baseline gap-4 border-b border-line pb-4">
              <div>
                <span className="text-xs uppercase tracking-wider text-muted font-semibold block mb-1">
                  Sister Brand Collaboration &bull; Thrillworth
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold text-navy">
                  Curated Kerala Itineraries &amp; Group Spaces
                </h2>
              </div>
              <Link href="/plan">
                <PillButton variant="outline" size="sm" className="text-xs">
                  Open AI Planner &rarr;
                </PillButton>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Journey Card 1 */}
              <div className="bg-ground rounded-2xl border border-line p-6 flex flex-col justify-between space-y-4 hover:shadow-md transition-shadow">
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-xs text-muted">
                    <span className="font-bold text-navy uppercase tracking-wider">4 Days / 3 Nights</span>
                    <span>High Range Circuit</span>
                  </div>
                  <h3 className="text-xl font-bold text-navy">
                    Munnar Tea Heights &amp; Wild Sanctuary
                  </h3>
                  <p className="text-xs text-ink/80 leading-relaxed">
                    Eravikulam National Park Nilgiri tahr trails, Lockhart tea factory tasting, and sunrise mountain transfer.
                  </p>
                  <div className="text-[11px] font-mono text-muted">
                    Photo &bull; TODO(content): Licensed Munnar photography
                  </div>
                </div>

                <div className="pt-4 border-t border-line flex items-center justify-between">
                  <span className="text-xs text-muted font-medium">Group Space Ready</span>
                  <Link href="/trips?destination=munnar">
                    <PillButton variant="primary" size="sm">
                      Plan with Friends
                    </PillButton>
                  </Link>
                </div>
              </div>

              {/* Journey Card 2 */}
              <div className="bg-ground rounded-2xl border border-line p-6 flex flex-col justify-between space-y-4 hover:shadow-md transition-shadow">
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-xs text-muted">
                    <span className="font-bold text-navy uppercase tracking-wider">3 Days / 2 Nights</span>
                    <span>Backwater Waterways</span>
                  </div>
                  <h3 className="text-xl font-bold text-navy">
                    Vembanad Canals &amp; Coastal Heritage
                  </h3>
                  <p className="text-xs text-ink/80 leading-relaxed">
                    Overnight canal kettuvallam cruise, Fort Kochi Jewish Synagogue walk, and authentic Syrian Christian dining.
                  </p>
                  <div className="text-[11px] font-mono text-muted">
                    Photo &bull; TODO(content): Licensed Alappuzha photography
                  </div>
                </div>

                <div className="pt-4 border-t border-line flex items-center justify-between">
                  <span className="text-xs text-muted font-medium">Group Space Ready</span>
                  <Link href="/trips?destination=alappuzha">
                    <PillButton variant="primary" size="sm">
                      Plan with Friends
                    </PillButton>
                  </Link>
                </div>
              </div>

              {/* Journey Card 3 */}
              <div className="bg-ground rounded-2xl border border-line p-6 flex flex-col justify-between space-y-4 hover:shadow-md transition-shadow">
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-xs text-muted">
                    <span className="font-bold text-navy uppercase tracking-wider">5 Days / 4 Nights</span>
                    <span>Wayanad High Passes</span>
                  </div>
                  <h3 className="text-xl font-bold text-navy">
                    Banasura Lake &amp; Edakkal Ancient Caves
                  </h3>
                  <p className="text-xs text-ink/80 leading-relaxed">
                    Prehistoric petroglyphs, Chembra peak heart lake trek, and bamboo forest homestay retreat.
                  </p>
                  <div className="text-[11px] font-mono text-muted">
                    Photo &bull; TODO(content): Licensed Wayanad photography
                  </div>
                </div>

                <div className="pt-4 border-t border-line flex items-center justify-between">
                  <span className="text-xs text-muted font-medium">Group Space Ready</span>
                  <Link href="/trips?destination=wayanad">
                    <PillButton variant="primary" size="sm">
                      Plan with Friends
                    </PillButton>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ==================================================================
            Section 4: Why LetGetGo (Core Trust Commitments)
            Layout: Alternating 4-Column Feature Grid
            Background: Ground #e8edf3
            Padding: clamp(64px, 10vh, 140px)
           ================================================================== */}
        <section className="bg-ground border-t border-b border-line py-[clamp(64px,10vh,140px)] px-4 sm:px-6 lg:px-8 w-full">
          <div className="max-w-7xl mx-auto space-y-10">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <span className="text-xs uppercase tracking-widest text-muted font-semibold block">
                The LetGetGo Difference
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-navy">
                Built specifically for Kerala roads and travelers.
              </h2>
              <p className="text-xs sm:text-sm text-ink/75 leading-relaxed">
                We are not a faceless aggregator. Every fare is calculated with verified mountain toll and real road duration.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white rounded-2xl border border-line p-6 space-y-3 shadow-xs">
                <div className="w-10 h-10 rounded-full bg-navy/10 text-navy flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-navy">Fixed Fares in Paise</h3>
                <p className="text-xs text-ink/75 leading-relaxed">
                  No hidden platform charges or surge multipliers. The price shown upfront is the exact price settled.
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-line p-6 space-y-3 shadow-xs">
                <div className="w-10 h-10 rounded-full bg-navy/10 text-navy flex items-center justify-center">
                  <Clock className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-navy">Ghat Road Geometry</h3>
                <p className="text-xs text-ink/75 leading-relaxed">
                  Our dispatch algorithms account for Western Ghats hairpin turns, monsoon mist, and realistic transit speeds.
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-line p-6 space-y-3 shadow-xs">
                <div className="w-10 h-10 rounded-full bg-navy/10 text-navy flex items-center justify-center">
                  <Users className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-navy">Collaborative Trip Space</h3>
                <p className="text-xs text-ink/75 leading-relaxed">
                  Invite friends, run itinerary polls, and settle split road transfers with instant UPI and WhatsApp updates.
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-line p-6 space-y-3 shadow-xs">
                <div className="w-10 h-10 rounded-full bg-navy/10 text-navy flex items-center justify-center">
                  <Lock className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-navy">DPDP Privacy First</h3>
                <p className="text-xs text-ink/75 leading-relaxed">
                  Strictly compliant with India&apos;s Digital Personal Data Protection Act. We collect minimal traveler data only.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ==================================================================
            Section 5: Pilot Field Directory
            Layout: 3-Card Region Showcase
            Background: White #ffffff
            Padding: clamp(64px, 10vh, 140px)
           ================================================================== */}
        <section className="py-[clamp(64px,10vh,140px)] px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-baseline gap-4 border-b border-line pb-4">
              <div>
                <span className="text-xs uppercase tracking-wider text-muted font-semibold block mb-1">
                  Verified Destination Guides
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold text-navy">
                  Pilot Kerala Regions
                </h2>
              </div>
              <Link href="/kerala">
                <PillButton variant="outline" size="sm" className="text-xs">
                  All Field Guides &rarr;
                </PillButton>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {allDestinations.map((d) => (
                <div
                  key={d.id}
                  className="bg-white rounded-2xl border border-line p-6 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <span className="text-[11px] font-mono text-muted uppercase">
                      {d.district} District &bull; Pilot
                    </span>
                    <h3 className="text-xl font-bold text-navy">
                      {d.name}
                    </h3>
                    <p className="text-xs text-ink/75 leading-relaxed line-clamp-3">
                      {d.description ?? "Curated highland tea plantations, colonial harbor heritage, and backwaters."}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-line flex items-center justify-between">
                    <Link
                      href={`/kerala/${d.slug}`}
                      className="text-xs font-semibold text-red hover:underline"
                    >
                      Explore Guide &rarr;
                    </Link>
                    <span className="text-[10px] font-mono text-muted">
                      TODO(content): Photo
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <ContextualWhatsApp />
      <Footer />
    </div>
  );
}
