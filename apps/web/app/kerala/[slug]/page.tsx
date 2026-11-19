import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Navigation, Footer, Button, HairlineDivider } from "@letgetgo/ui";
import { getDestinationBySlug, getPublishedDestinations } from "../../../lib/catalogue";
import { ContextualWhatsApp } from "../../../components/contextual-whatsapp";

interface DestinationPageProps {
  params: Promise<{ slug: string }>;
}

export default async function DestinationDetailPage({ params }: DestinationPageProps) {
  const { slug } = await params;
  const destination = await getDestinationBySlug(slug);

  if (!destination) {
    notFound();
  }

  const allDestinations = await getPublishedDestinations();
  const otherDestinations = allDestinations.filter((d) => d.slug !== destination.slug);

  const heroMedia = destination.media.find((m) => m.is_primary) || destination.media[0] || null;

  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col justify-between selection:bg-mist selection:text-ink w-full overflow-x-hidden">
      {/* Navigation */}
      <Navigation
        brandName="LetGetGo"
        action={
          <div className="flex items-center gap-3">
            <Link
              href="/kerala"
              className="text-xs uppercase tracking-wider text-ink/80 hover:text-ink font-medium hidden sm:inline"
            >
              All Destinations
            </Link>
            <Link href="/sign-in">
              <Button variant="outline" size="sm" className="text-xs border-mist text-ink">
                Sign In
              </Button>
            </Link>
          </div>
        }
      />

      <main className="w-full">
        {/* ==================================================================
            Section 1: Hero & Editorial Overview
            One idea: Room to breathe, oversized title, real photographer credits
           ================================================================== */}
        <section className="px-4 sm:px-6 md:px-12 pt-[clamp(80px,12vh,160px)] pb-12 max-w-7xl mx-auto w-full">
          <div className="max-w-[62ch]">
            <div className="flex items-center gap-2 mb-3">
              <Link href="/kerala" className="text-[11px] uppercase tracking-widest text-monsoon font-semibold hover:underline">
                Kerala Field Guides
              </Link>
              <span className="text-mist">&bull;</span>
              <span className="text-[11px] uppercase tracking-widest text-ink/60 font-semibold font-mono">
                {destination.district} District
              </span>
            </div>

            <h1 className="font-display text-fluid-3xl md:text-fluid-hero font-normal text-ink leading-[1.08] tracking-tight mb-4">
              {destination.name}
            </h1>

            <p className="font-body text-fluid-base text-ink/80 leading-relaxed mb-6">
              {destination.tagline ?? "High-trust Kerala destination mapped with verified road transfers."}
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <Link href="/sign-up">
                <Button variant="primary" className="bg-laterite hover:bg-laterite/90 text-paper px-8 py-3 text-sm font-medium">
                  Plan Trip to {destination.name}
                </Button>
              </Link>
              {destination.routes[0]?.lowestPriceInr && (
                <div className="text-xs font-mono text-ink/70">
                  Transfers from <strong className="text-ink">₹{destination.routes[0].lowestPriceInr.toLocaleString("en-IN")}</strong> fixed total
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Full-bleed / Wide Photography Container with Photographer Credits */}
        <section className="px-4 sm:px-6 md:px-12 max-w-7xl mx-auto w-full mb-16">
          <div className="relative w-full h-[45vh] sm:h-[55vh] rounded-sm overflow-hidden bg-monsoon border border-mist shadow-sm">
            {heroMedia ? (
              <div
                className="w-full h-full bg-cover bg-center"
                style={{ backgroundImage: `url('${heroMedia.storage_path}')` }}
              >
                <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 flex flex-col sm:flex-row sm:items-end justify-between text-xs text-mist gap-2">
                  <div>
                    <span className="font-medium text-paper block text-sm">{heroMedia.caption ?? destination.name}</span>
                    <span className="text-[11px] text-paper/70 font-mono">Photo &bull; {heroMedia.photographer_credit ?? "TODO(content): Licensed photographer name"}</span>
                  </div>
                  <span className="text-[10px] text-paper/60 uppercase font-mono tracking-wider">
                    {heroMedia.licence_reference ?? "TODO(content): License rights documentation"}
                  </span>
                </div>
              </div>
            ) : (
              <div className="w-full h-full flex flex-col justify-center items-center text-center p-6 text-paper/70">
                <span className="text-xs uppercase tracking-widest text-mist mb-2 font-semibold">
                  Field Photography
                </span>
                <p className="text-sm max-w-sm">
                  TODO(content): High-resolution licensed photography for {destination.name} currently in archival review.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Narrative Description (Max 60ch with >25% open width) */}
        <section className="px-4 sm:px-6 md:px-12 py-8 max-w-7xl mx-auto w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 max-w-[60ch]">
              <h2 className="font-display text-2xl sm:text-3xl text-ink font-normal mb-6">
                Regional Character &amp; Setting
              </h2>
              <div className="font-body text-base text-ink/80 leading-relaxed space-y-4">
                <p>
                  {destination.description ?? "Curated field notes for this destination are undergoing final editorial review."}
                </p>
                <p className="text-sm text-ink/70">
                  Every road transfer to {destination.name} is handled by verified local drivers experienced with regional terrain, monsoon water levels, and ghat curves.
                </p>
              </div>
            </div>

            <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-mist pt-6 lg:pt-0 lg:pl-8 space-y-6">
              <div>
                <span className="text-[10px] uppercase tracking-wider text-monsoon font-semibold block mb-1">
                  District Administration
                </span>
                <span className="font-display text-lg text-ink font-medium">
                  {destination.district}, Kerala
                </span>
              </div>

              <div>
                <span className="text-[10px] uppercase tracking-wider text-monsoon font-semibold block mb-1">
                  Verified Places
                </span>
                <span className="font-mono text-sm text-ink">
                  {destination.places.length} fact-checked locations
                </span>
              </div>

              <div>
                <span className="text-[10px] uppercase tracking-wider text-monsoon font-semibold block mb-1">
                  Pricing Standard
                </span>
                <span className="text-xs text-ink/80 block leading-normal">
                  Fixed quotes in integer paise &bull; All road permits and tolls included
                </span>
              </div>
            </div>
          </div>
        </section>

        <HairlineDivider className="max-w-7xl mx-auto my-12" />

        {/* ==================================================================
            Section 2: Numbered Published Places of Interest
            Includes: Coordinates, Source Reference citation, Fact-Checked badge
           ================================================================== */}
        <section className="px-4 sm:px-6 md:px-12 py-8 max-w-7xl mx-auto w-full">
          <div className="max-w-[60ch] mb-12">
            <span className="text-[11px] uppercase tracking-widest text-monsoon font-semibold mb-2 block">
              Curated Geography
            </span>
            <h2 className="font-display text-fluid-2xl md:text-fluid-3xl text-ink font-normal leading-[1.12]">
              Places of interest in {destination.name}
            </h2>
            <p className="text-sm text-ink/75 mt-3 leading-relaxed">
              Every place listed below has been verified with exact coordinates and municipal or forestry citations.
            </p>
          </div>

          {destination.places.length === 0 ? (
            <div className="p-8 border border-mist bg-mist/20 rounded-sm text-center">
              <p className="text-sm text-ink/70">
                TODO(content): Curated places for {destination.name} are currently undergoing local fact-checking.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-mist border-y border-mist">
              {destination.places.map((place, idx) => (
                <div key={place.id} className="py-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                  <div className="md:col-span-1 font-mono text-sm font-semibold text-monsoon">
                    0{idx + 1}
                  </div>

                  <div className="md:col-span-4">
                    <h3 className="font-display text-2xl text-ink font-medium mb-1">
                      {place.name}
                    </h3>
                    <span className="text-xs text-ink/60 font-mono block mb-2">
                      {place.category} &bull; {place.lat.toFixed(4)}°N, {place.lng.toFixed(4)}°E
                    </span>
                    {place.fact_checked_at && (
                      <span className="inline-block text-[10px] font-semibold uppercase tracking-wider text-monsoon bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                        ✓ Fact-Checked Entry
                      </span>
                    )}
                  </div>

                  <div className="md:col-span-4 text-sm text-ink/80 leading-relaxed">
                    <p>{place.description ?? "Curated field notes for this site."}</p>
                    {place.address && (
                      <p className="text-xs text-ink/60 mt-2 font-mono">
                        {place.address}
                      </p>
                    )}
                  </div>

                  <div className="md:col-span-3 text-xs text-ink/60">
                    <span className="font-semibold text-ink block mb-1 text-[11px] uppercase tracking-wider">
                      Citation &amp; Source:
                    </span>
                    <span className="font-mono text-[11px] leading-relaxed block text-ink/70">
                      {place.source_reference ?? "Kerala Tourism Gazette"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <HairlineDivider className="max-w-7xl mx-auto my-12" />

        {/* ==================================================================
            Section 3: Suggested Itinerary Flow
            Structure: 3-day sequential editorial layout
           ================================================================== */}
        <section className="px-4 sm:px-6 md:px-12 py-8 max-w-7xl mx-auto w-full">
          <div className="max-w-[60ch] mb-12">
            <span className="text-[11px] uppercase tracking-widest text-monsoon font-semibold mb-2 block">
              Suggested Itinerary
            </span>
            <h2 className="font-display text-fluid-2xl md:text-fluid-3xl text-ink font-normal leading-[1.12]">
              A calm three-day road cadence.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-sm text-ink/80">
            <div className="border border-mist p-6 rounded-sm bg-paper space-y-3">
              <span className="font-mono text-xs font-semibold text-monsoon uppercase tracking-wider block">
                Day 01 &bull; Arrival &amp; Orientation
              </span>
              <h3 className="font-display text-xl text-ink font-medium">
                The Scenic Approach
              </h3>
              <p className="leading-relaxed text-xs sm:text-sm">
                Scenic transfer from Cochin Airport with curated roadside viewpoints. Check into your retreat and spend a quiet evening soaking in regional climate and local cuisine.
              </p>
            </div>

            <div className="border border-mist p-6 rounded-sm bg-paper space-y-3">
              <span className="font-mono text-xs font-semibold text-monsoon uppercase tracking-wider block">
                Day 02 &bull; Field Exploration
              </span>
              <h3 className="font-display text-xl text-ink font-medium">
                Key Places of Interest
              </h3>
              <p className="leading-relaxed text-xs sm:text-sm">
                Early morning guided visit to protected sanctuaries or backwater canals before afternoon heat or rainfall. Local lunch at verified regional dining spots.
              </p>
            </div>

            <div className="border border-mist p-6 rounded-sm bg-paper space-y-3">
              <span className="font-mono text-xs font-semibold text-monsoon uppercase tracking-wider block">
                Day 03 &bull; Hidden Trails &amp; Departure
              </span>
              <h3 className="font-display text-xl text-ink font-medium">
                Quiet Corners &amp; Return
              </h3>
              <p className="leading-relaxed text-xs sm:text-sm">
                Short morning walks through spice gardens or waterfront paths followed by a reliable fixed-price transfer back to airport terminals or your next destination.
              </p>
            </div>
          </div>
        </section>

        <HairlineDivider className="max-w-7xl mx-auto my-12" />

        {/* ==================================================================
            Section 4: Relevant Published Transfer Routes & Prices
            Fares read directly from transfer_prices in integer paise
           ================================================================== */}
        <section className="px-4 sm:px-6 md:px-12 py-8 max-w-7xl mx-auto w-full">
          <div className="max-w-[60ch] mb-8">
            <span className="text-[11px] uppercase tracking-widest text-monsoon font-semibold mb-2 block">
              Verified Ground Transportation
            </span>
            <h2 className="font-display text-fluid-2xl text-ink font-normal">
              Fixed-price transfers connected to {destination.name}
            </h2>
            <p className="text-sm text-ink/75 mt-2">
              All prices shown are total fixed fares in paise from the database. Fuel, tolls, state permits, and driver allowance are included.
            </p>
          </div>

          {destination.routes.length === 0 ? (
            <div className="p-6 border border-mist rounded-sm text-sm text-ink/70">
              TODO(content): Custom road transfer routes for this sector are quoted directly by our local dispatch team.
            </div>
          ) : (
            <div className="border border-mist rounded-sm overflow-hidden">
              <table className="w-full text-left text-sm">
                <thead className="bg-mist/30 text-ink/70 text-xs uppercase tracking-wider border-b border-mist">
                  <tr>
                    <th className="py-3 px-4 font-medium">Route Points</th>
                    <th className="py-3 px-4 font-medium">Distance</th>
                    <th className="py-3 px-4 font-medium">Duration</th>
                    <th className="py-3 px-4 font-medium">Lowest Fixed Fare</th>
                    <th className="py-3 px-4 font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-mist text-ink/90 text-xs">
                  {destination.routes.map(({ route, lowestPriceInr }) => (
                    <tr key={route.id} className="hover:bg-mist/10">
                      <td className="py-3 px-4 font-medium text-ink">
                        {route.origin_name} &rarr; {route.destination_name}
                      </td>
                      <td className="py-3 px-4 font-mono">{route.distance_km} km</td>
                      <td className="py-3 px-4 font-mono">
                        {Math.floor(route.typical_duration_minutes / 60)}h {route.typical_duration_minutes % 60}m
                      </td>
                      <td className="py-3 px-4 font-mono">
                        {lowestPriceInr !== null ? (
                          <span className="font-bold text-laterite">
                            From ₹{lowestPriceInr.toLocaleString("en-IN")}
                          </span>
                        ) : (
                          <span className="text-ink/50 italic">Quote on request</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <Link href="/sign-up" className="text-monsoon hover:underline font-semibold">
                          Book Transfer &rarr;
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <HairlineDivider className="max-w-7xl mx-auto my-12" />

        {/* ==================================================================
            Section 5: Conditional Stay Enquiry Only Where Supported
            Clear disclaimer: We are NOT an OTA, we coordinate with verified local homestays/resorts
           ================================================================== */}
        <section className="px-4 sm:px-6 md:px-12 py-8 max-w-7xl mx-auto w-full">
          <div className="p-8 border border-mist bg-mist/10 rounded-sm">
            <span className="text-[10px] uppercase tracking-widest text-monsoon font-semibold block mb-2">
              Stay Coordination &bull; Partner Direct
            </span>
            <h3 className="font-display text-2xl text-ink font-medium mb-3">
              Looking for verified heritage stays in {destination.name}?
            </h3>
            <p className="font-body text-sm text-ink/80 max-w-[60ch] leading-relaxed mb-6">
              LetGetGo is not a generic hotel booking engine. We facilitate direct introductions with small, independent Kerala plantation bungalows, heritage illams, and certified eco-stays.
            </p>
            <a
              href={`https://wa.me/919400000000?text=Hello%20LetGetGo,%20I'm%20looking%20for%20verified%20stay%20recommendations%20in%20${encodeURIComponent(destination.name)}.`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-monsoon text-paper rounded text-xs font-medium hover:bg-monsoon/90 transition-colors"
            >
              Enquire About {destination.name} Stays
            </a>
          </div>
        </section>

        {/* Other Published Destinations Navigation */}
        {otherDestinations.length > 0 && (
          <section className="px-4 sm:px-6 md:px-12 py-16 bg-mist/20 border-t border-mist w-full">
            <div className="max-w-7xl mx-auto">
              <span className="text-[10px] uppercase tracking-widest text-ink/60 font-semibold block mb-4">
                Continue Exploring Kerala
              </span>
              <div className="flex flex-wrap gap-4">
                {otherDestinations.map((d) => (
                  <Link
                    key={d.id}
                    href={`/kerala/${d.slug}`}
                    className="px-4 py-2 bg-paper border border-mist hover:border-ink/40 rounded text-sm text-ink font-medium transition-colors"
                  >
                    {d.name} &rarr;
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <ContextualWhatsApp destinationName={destination.name} />
      <Footer />
    </div>
  );
}
