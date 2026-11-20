import React from "react";
import Link from "next/link";
import {
  Header,
  CategoryPills,
  SearchFieldRow,
  PillButton,
  Badge,
  Footer
} from "@letgetgo/ui";
import { getHeroDestinations, getPublishedDestinations } from "../lib/catalogue";
import { ContextualWhatsApp } from "../components/contextual-whatsapp";
import { MapPin, ShieldCheck, ArrowRight, MessageCircle } from "lucide-react";

export default async function HomePage() {
  const heroDestinations = await getHeroDestinations();
  const allDestinations = await getPublishedDestinations();

  return (
    <div className="min-h-screen bg-white text-ink flex flex-col justify-between selection:bg-navy selection:text-white w-full overflow-x-hidden font-poppins">
      {/* 1. Legacy Home Header: Top Currency/Profile Bar + Large Centred Logo & Search Area */}
      <Header variant="home" />

      {/* 2. Category Navigation Pills */}
      <CategoryPills activeCategory="flights" />

      <main className="w-full">
        {/* ==================================================================
            Section 1: Legacy Search Box Container
           ================================================================== */}
        <section className="bg-ground py-8 sm:py-12 border-b border-line px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-baseline gap-2">
              <h2 className="text-xl sm:text-2xl font-bold text-navy">
                Domestic &amp; International Flights &bull; Verified Transfers
              </h2>
              <span className="text-xs text-muted">
                Transparent fares &bull; Zero surge pricing
              </span>
            </div>

            <SearchFieldRow
              initialOrigin="Cochin (COK)"
              initialDestination="Delhi (DEL)"
              initialDepartureDate="2026-12-15"
              initialReturnDate="2026-12-22"
            />
          </div>
        </section>

        {/* ==================================================================
            Section 2: Offers & Featured Travel Options (Legacy Strip List)
           ================================================================== */}
        <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full space-y-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-line pb-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-red block mb-1">
                Verified Routes &amp; Pilot Fares
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-navy">
                Featured Kerala Transfers &amp; Partner Flights
              </h2>
            </div>
            <Link href="/kerala">
              <PillButton variant="outline" size="sm" className="text-xs">
                View All Destinations &rarr;
              </PillButton>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Card 1: Cochin Airport to Munnar */}
            <div className="bg-white rounded-xl border border-line p-6 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between space-y-4">
              <div>
                <div className="flex justify-between items-start mb-3">
                  <Badge variant="navy">Verified Transfer</Badge>
                  <span className="text-xs text-muted font-mono">115 km &bull; 3h 45m</span>
                </div>
                <h3 className="text-lg font-bold text-navy mb-1">
                  Cochin Airport to Munnar
                </h3>
                <p className="text-xs text-ink/75 leading-relaxed">
                  Highland ghat road with 18 hairpin curves. Verified experienced local driver, toll and parking included.
                </p>
              </div>

              <div className="pt-4 border-t border-line flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-muted block">Fixed Price</span>
                  <span className="text-lg font-bold text-red">
                    {heroDestinations[1]?.fromPricePaise ? `₹ ${(heroDestinations[1].fromPricePaise / 100).toLocaleString()}` : "₹ ----"}
                  </span>
                </div>
                <Link href="/kerala/munnar">
                  <PillButton variant="red" size="sm">
                    Book Ride
                  </PillButton>
                </Link>
              </div>
            </div>

            {/* Card 2: Cochin Airport to Alappuzha */}
            <div className="bg-white rounded-xl border border-line p-6 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between space-y-4">
              <div>
                <div className="flex justify-between items-start mb-3">
                  <Badge variant="navy">Verified Transfer</Badge>
                  <span className="text-xs text-muted font-mono">85 km &bull; 2h 30m</span>
                </div>
                <h3 className="text-lg font-bold text-navy mb-1">
                  Cochin Airport to Alappuzha Jetty
                </h3>
                <p className="text-xs text-ink/75 leading-relaxed">
                  Coastal highway straight to the Punnamada houseboat jetty. Tolls and AC vehicle guaranteed.
                </p>
              </div>

              <div className="pt-4 border-t border-line flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-muted block">Fixed Price</span>
                  <span className="text-lg font-bold text-red">
                    {heroDestinations[2]?.fromPricePaise ? `₹ ${(heroDestinations[2].fromPricePaise / 100).toLocaleString()}` : "₹ ----"}
                  </span>
                </div>
                <Link href="/kerala/alappuzha">
                  <PillButton variant="red" size="sm">
                    Book Ride
                  </PillButton>
                </Link>
              </div>
            </div>

            {/* Card 3: Sample Partner Flight Route */}
            <div className="bg-white rounded-xl border border-line p-6 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between space-y-4">
              <div>
                <div className="flex justify-between items-start mb-3">
                  <Badge variant="info">Partner Flight</Badge>
                  <span className="text-xs text-muted font-mono">Non-stop &bull; 3h 15m</span>
                </div>
                <h3 className="text-lg font-bold text-navy mb-1">
                  Cochin (COK) &rarr; Delhi (DEL)
                </h3>
                <p className="text-xs text-ink/75 leading-relaxed">
                  Direct scheduled service through licensed partner feed. Transparent baggage and cancellation rules.
                </p>
              </div>

              <div className="pt-4 border-t border-line flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-muted block">From</span>
                  <span className="text-lg font-bold text-red">₹ ----</span>
                </div>
                <Link href="/design">
                  <PillButton variant="gradient" size="sm">
                    View Flight
                  </PillButton>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ==================================================================
            Section 3: Regional Pilot Destinations (Grey-Blue Ground)
           ================================================================== */}
        <section className="bg-ground py-16 px-4 sm:px-6 lg:px-8 border-y border-line">
          <div className="max-w-7xl mx-auto space-y-8">
            <div className="max-w-3xl space-y-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-navy block">
                Pilot Regional Coverage
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-navy">
                Three Verified Regions, Mapped on the Ground
              </h2>
              <p className="text-sm text-ink leading-relaxed">
                Explore curated destinations with factual citations, real coordinates, and upfront road fares.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {allDestinations.map((dest) => (
                <div
                  key={dest.id}
                  className="bg-white rounded-xl border border-line p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-xs font-semibold text-navy">
                      <MapPin className="w-4 h-4 text-red" />
                      <span>{dest.district} District</span>
                    </div>

                    <h3 className="text-xl font-bold text-navy">
                      {dest.name}
                    </h3>

                    <p className="text-xs text-ink/80 leading-relaxed">
                      {dest.tagline || "Curated places of interest and verified transfer routes."}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-line flex items-center justify-between">
                    <Link
                      href={`/kerala/${dest.slug}`}
                      className="text-xs font-semibold text-navy hover:text-red transition-colors inline-flex items-center gap-1"
                    >
                      <span>Explore Destination</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <Link href={`/kerala/${dest.slug}`}>
                      <PillButton variant="outline" size="sm">
                        View Places
                      </PillButton>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ==================================================================
            Section 4: Collaborative Trip Space (Clean White Card Layout)
           ================================================================== */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
          <div className="bg-gradient-brand text-white rounded-2xl p-8 sm:p-12 shadow-md flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="max-w-2xl space-y-4">
              <span className="text-xs font-semibold uppercase tracking-wider bg-white/20 px-3 py-1 rounded-full inline-block">
                Trip Space &bull; Group Travel
              </span>
              <h2 className="text-2xl sm:text-4xl font-bold leading-tight">
                One Shared Trip Space for Your Whole Group
              </h2>
              <p className="text-sm sm:text-base opacity-90 leading-relaxed">
                Put your travel party on the same page. Share itineraries, run polls for morning stops, track shared fuel and meal expenses in integer paise, and agree on the road without group chat chaos.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto shrink-0">
              <Link href="/sign-up">
                <PillButton variant="outline" size="lg" className="w-full bg-white text-navy border-white hover:bg-white/90">
                  Start Free Space
                </PillButton>
              </Link>
              <Link href="/sign-in">
                <PillButton variant="ghost" size="lg" className="w-full text-white border border-white/40 hover:bg-white/10">
                  Member Sign In
                </PillButton>
              </Link>
            </div>
          </div>
        </section>

        {/* ==================================================================
            Section 5: Direct Kerala Assistance & WhatsApp Desk
           ================================================================== */}
        <section className="bg-ground py-16 px-4 sm:px-6 lg:px-8 border-t border-line text-center">
          <div className="max-w-2xl mx-auto space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-line text-xs font-semibold text-navy">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Verified Local Coordinator</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-bold text-navy">
              Need Advice on Kerala Roads or Weather?
            </h2>

            <p className="text-sm text-ink leading-relaxed">
              Connect directly with our Cochin desk. We check live road conditions, calculate custom multi-point road journeys, and coordinate verified drivers across Kerala.
            </p>

            <div>
              <a
                href="https://wa.me/919400000000?text=Hello%20LetGetGo,%20I'm%20planning%20a%20Kerala%20trip%20and%20would%20like%20local%20advice."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-8 py-3.5 bg-gradient-brand text-white font-semibold text-sm rounded-full shadow-sm hover:opacity-95 transition-opacity"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Talk with Kerala Desk on WhatsApp</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Floating Contextual WhatsApp on Mobile */}
      <ContextualWhatsApp />

      {/* Legacy Footer */}
      <Footer />
    </div>
  );
}
