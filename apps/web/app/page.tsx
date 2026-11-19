import React from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { Navigation, Footer, Button, HairlineDivider } from "@letgetgo/ui";
import { getHeroDestinations, getPublishedDestinations } from "../lib/catalogue";
import { HeroDestinationCrossfade } from "../components/hero-destination-crossfade";
import { ContextualWhatsApp } from "../components/contextual-whatsapp";

export default async function HomePage() {
  const heroDestinations = await getHeroDestinations();
  const allDestinations = await getPublishedDestinations();

  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col justify-between selection:bg-mist selection:text-ink w-full overflow-x-hidden">
      {/* Top Navigation */}
      <Navigation
        brandName="LetGetGo"
        action={
          <div className="flex items-center gap-3">
            <Link
              href="/kerala"
              className="text-xs uppercase tracking-wider text-ink/80 hover:text-ink font-medium hidden sm:inline"
            >
              Destinations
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
            Section 1: Hero Pattern
            Oversized serif headline, live DB fixed-price line, single primary Laterite action,
            and at most 3 destination selector cards (the sole card grid on the page).
           ================================================================== */}
        <section>
          <HeroDestinationCrossfade destinations={heroDestinations} />
        </section>

        {/* ==================================================================
            Section 2: Fixed-Price Verified Transfers
            Structure: Full-width editorial row layout (title on left, detail on right).
            No bento boxes or stat-tile rows.
           ================================================================== */}
        <section className="px-4 sm:px-6 md:px-12 py-[clamp(96px,14vh,200px)] max-w-7xl mx-auto w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-start">
            <div className="lg:col-span-5 max-w-[55ch]">
              <span className="text-[11px] uppercase tracking-widest text-monsoon font-semibold mb-2 block">
                01 &bull; Upfront Road Pricing
              </span>
              <h2 className="font-display text-fluid-2xl md:text-fluid-3xl text-ink font-normal leading-[1.12] mb-6">
                Fixed fares. Verified drivers. Zero surge at the airport.
              </h2>
              <p className="font-body text-base text-ink/80 leading-relaxed">
                We price the journey before the engine starts. Whether winding up the high ranges to Munnar or boarding a boat in Alappuzha, your fare is locked in paise with state permits, driver allowances, and tolls fully covered.
              </p>
            </div>

            <div className="lg:col-span-7 border-t border-mist lg:border-t-0 lg:border-l lg:border-mist lg:pl-12 space-y-8">
              <div className="space-y-3 max-w-[60ch]">
                <h3 className="font-display text-xl text-ink font-medium">
                  What is included in every road quote
                </h3>
                <ul className="space-y-3 text-sm text-ink/80">
                  <li className="flex items-start gap-3">
                    <Check className="w-4 h-4 text-monsoon shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <strong className="text-ink font-semibold">Tolls, parking &amp; permits included:</strong> No unexpected cash requests at state checkposts or highland ghat tolls.
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check className="w-4 h-4 text-monsoon shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <strong className="text-ink font-semibold">Experienced highland drivers:</strong> Vehicles operated by verified local drivers experienced on hairpin curves and monsoon rain.
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check className="w-4 h-4 text-monsoon shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <strong className="text-ink font-semibold">24-hour calm cancellation:</strong> Plans shift. Full refunds back to your UPI or card if cancelled a day prior.
                    </div>
                  </li>
                </ul>
              </div>

              <div className="pt-4">
                <Link href="/kerala">
                  <Button variant="primary" className="bg-laterite hover:bg-laterite/90 text-paper px-6 py-3 text-sm">
                    View Published Route Fares
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        <HairlineDivider className="max-w-7xl mx-auto" />

        {/* ==================================================================
            Section 3: Curated Regional Destinations Directory
            Structure: Full-width numbered editorial rows.
           ================================================================== */}
        <section className="px-4 sm:px-6 md:px-12 py-[clamp(96px,14vh,200px)] max-w-7xl mx-auto w-full">
          <div className="max-w-[60ch] mb-12">
            <span className="text-[11px] uppercase tracking-widest text-monsoon font-semibold mb-2 block">
              02 &bull; Regional Grounding
            </span>
            <h2 className="font-display text-fluid-2xl md:text-fluid-3xl text-ink font-normal leading-[1.12]">
              Three pilot regions, meticulously mapped on the ground.
            </h2>
            <p className="font-body text-base text-ink/80 mt-4 leading-relaxed">
              We focus deep on Kerala rather than broad across a continent. Each destination is verified by local coordinators with factual citations and real coordinates.
            </p>
          </div>

          <div className="divide-y divide-mist border-y border-mist">
            {allDestinations.map((dest, idx) => (
              <div
                key={dest.id}
                className="py-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-baseline group"
              >
                <div className="md:col-span-1 font-mono text-sm text-monsoon font-semibold">
                  0{idx + 1}
                </div>

                <div className="md:col-span-4">
                  <Link href={`/kerala/${dest.slug}`} className="group-hover:text-laterite transition-colors">
                    <h3 className="font-display text-2xl text-ink font-medium">
                      {dest.name}
                    </h3>
                  </Link>
                  <span className="text-xs uppercase tracking-wider text-ink/50 mt-1 block font-mono">
                    {dest.district} District &bull; {dest.tagline ?? "High-trust retreat"}
                  </span>
                </div>

                <div className="md:col-span-5 max-w-[50ch] text-sm text-ink/75 leading-relaxed">
                  {dest.description ?? "Curated places of interest, tea trails, and verified transfer routes."}
                </div>

                <div className="md:col-span-2 text-left md:text-right">
                  <Link
                    href={`/kerala/${dest.slug}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-monsoon hover:text-laterite transition-colors"
                  >
                    Explore Guide &rarr;
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        <HairlineDivider className="max-w-7xl mx-auto" />

        {/* ==================================================================
            Section 4: Collaborative Trip Space (One Idea Per Viewport)
            Structure: Asymmetric editorial text column with generous whitespace (>25% open).
           ================================================================== */}
        <section className="px-4 sm:px-6 md:px-12 py-[clamp(96px,14vh,200px)] max-w-7xl mx-auto w-full">
          <div className="max-w-[60ch]">
            <span className="text-[11px] uppercase tracking-widest text-monsoon font-semibold mb-2 block">
              03 &bull; Collaborative Group Space
            </span>
            <h2 className="font-display text-fluid-2xl md:text-fluid-3xl text-ink font-normal leading-[1.12] mb-6">
              One shared space for the road.
            </h2>
            <p className="font-body text-base text-ink/80 leading-relaxed mb-8">
              Put your whole travel group on the exact same page. Share itineraries, run polls for morning stops, track shared fuel and meal expenses in integer paise, and agree on the road without group chat chaos.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link href="/sign-up">
                <Button variant="primary" className="bg-laterite hover:bg-laterite/90 text-paper px-7 py-3">
                  Start a Free Trip Space
                </Button>
              </Link>
              <Link href="/sign-in" className="text-xs font-semibold text-ink/80 hover:text-ink underline">
                Sign in to existing space
              </Link>
            </div>
          </div>
        </section>

        <HairlineDivider className="max-w-7xl mx-auto" />

        {/* ==================================================================
            Section 5: High-Trust Enquiry & Verification
            Structure: Centered calm editorial closing with direct WhatsApp access.
           ================================================================== */}
        <section className="px-4 sm:px-6 md:px-12 py-[clamp(96px,14vh,200px)] max-w-5xl mx-auto w-full text-center">
          <div className="max-w-[54ch] mx-auto">
            <span className="text-[11px] uppercase tracking-widest text-monsoon font-semibold mb-2 block">
              Direct Local Assistance
            </span>
            <h2 className="font-display text-fluid-2xl md:text-fluid-3xl text-ink font-normal leading-[1.12] mb-6">
              Need advice on Kerala roads or monsoon timing?
            </h2>
            <p className="font-body text-base text-ink/80 leading-relaxed mb-8">
              Chat directly with our Cochin desk. We check live road conditions, calculate customized multi-destination quotes, and coordinate trusted drivers across the state.
            </p>
            <div className="flex justify-center">
              <a
                href="https://wa.me/919400000000?text=Hello%20LetGetGo,%20I'm%20planning%20a%20Kerala%20trip%20and%20would%20like%20local%20advice."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-8 py-3.5 bg-monsoon hover:bg-monsoon/90 text-paper font-medium text-sm rounded shadow transition-all"
              >
                <span>Talk with Kerala Desk on WhatsApp</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Floating Contextual WhatsApp on Mobile */}
      <ContextualWhatsApp />

      {/* Brand Editorial Footer */}
      <Footer />
    </div>
  );
}
