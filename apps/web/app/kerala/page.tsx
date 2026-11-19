import React from "react";
import Link from "next/link";
import { Navigation, Footer, Button, HairlineDivider } from "@letgetgo/ui";
import { getPublishedDestinations } from "../../lib/catalogue";
import { KeralaIndexClient } from "./kerala-client";
import { ContextualWhatsApp } from "../../components/contextual-whatsapp";

export default async function KeralaDestinationsPage() {
  const destinations = await getPublishedDestinations();

  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col justify-between selection:bg-mist selection:text-ink w-full overflow-x-hidden">
      {/* Navigation */}
      <Navigation
        brandName="LetGetGo"
        action={
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-xs uppercase tracking-wider text-ink/80 hover:text-ink font-medium hidden sm:inline"
            >
              Home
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
            Header Hero / One Idea Per Viewport
            Headline: "Where in Kerala next?"
            Single primary action: #B8371F Laterite
           ================================================================== */}
        <section className="px-4 sm:px-6 md:px-12 pt-[clamp(80px,12vh,160px)] pb-[clamp(48px,8vh,96px)] max-w-7xl mx-auto w-full">
          <div className="max-w-[62ch]">
            <span className="text-[11px] uppercase tracking-widest text-monsoon font-semibold mb-3 block">
              Page 3 &bull; Destination Index
            </span>
            <h1 className="font-display text-fluid-3xl md:text-fluid-hero font-normal text-ink leading-[1.08] tracking-tight mb-6">
              Where in Kerala next?
            </h1>
            <p className="font-body text-fluid-base text-ink/80 leading-relaxed mb-8 max-w-[55ch]">
              From cloud-forested high ranges to tranquil coastal backwaters — explore destinations with verified ground transfers and curated local places.
            </p>

            <div>
              <Link href="/sign-up">
                <Button
                  variant="primary"
                  className="bg-laterite hover:bg-laterite/90 text-paper px-8 py-3.5 text-sm font-medium"
                >
                  Plan a Kerala Journey
                </Button>
              </Link>
            </div>
          </div>
        </section>

        <HairlineDivider className="max-w-7xl mx-auto" />

        {/* ==================================================================
            Interactive Map & Directory Section
           ================================================================== */}
        <section className="px-4 sm:px-6 md:px-12 py-[clamp(64px,10vh,120px)] max-w-7xl mx-auto w-full">
          <KeralaIndexClient destinations={destinations} />
        </section>

        <HairlineDivider className="max-w-7xl mx-auto" />

        {/* ==================================================================
            Seasonal Travel Notes Section
            Structure: Full-width editorial 3-column rows without box clutter.
           ================================================================== */}
        <section className="px-4 sm:px-6 md:px-12 py-[clamp(64px,10vh,120px)] max-w-7xl mx-auto w-full">
          <div className="max-w-[60ch] mb-12">
            <span className="text-[11px] uppercase tracking-widest text-monsoon font-semibold mb-2 block">
              Seasonal Travel Calendar
            </span>
            <h2 className="font-display text-fluid-2xl md:text-fluid-3xl text-ink font-normal leading-[1.12]">
              Kerala changes character with each wind and monsoon.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-mist pt-8 text-sm text-ink/80">
            <div className="space-y-2 max-w-[45ch]">
              <span className="font-mono text-xs font-semibold text-monsoon block">
                June – August
              </span>
              <h3 className="font-display text-xl text-ink font-medium">
                The South-West Monsoon (Edavappathi)
              </h3>
              <p className="leading-relaxed text-xs sm:text-sm">
                Heavy rhythmic rain, roaring mountain waterfalls at Cheeyappara, and lush green plantations. Optimal period for authentic Ayurvedic rejuvenation and quiet retreats.
              </p>
            </div>

            <div className="space-y-2 max-w-[45ch]">
              <span className="font-mono text-xs font-semibold text-monsoon block">
                September – March
              </span>
              <h3 className="font-display text-xl text-ink font-medium">
                Highland Winter &amp; Clear Skies
              </h3>
              <p className="leading-relaxed text-xs sm:text-sm">
                Crisp 12°C mornings in Munnar, active wildlife sightings at Eravikulam, and calm waters across Vembanad Lake. Prime season for road journeys and group travel.
              </p>
            </div>

            <div className="space-y-2 max-w-[45ch]">
              <span className="font-mono text-xs font-semibold text-monsoon block">
                October – May
              </span>
              <h3 className="font-display text-xl text-ink font-medium">
                Coastal Backwaters &amp; Festivals
              </h3>
              <p className="leading-relaxed text-xs sm:text-sm">
                Warm tropical days, coastal evening breezes in Fort Kochi, vibrant temple Theyyam rituals in the north, and peaceful overnight kettuvallam canal cruises.
              </p>
            </div>
          </div>
        </section>

        {/* Planning CTA */}
        <section className="px-4 sm:px-6 md:px-12 py-[clamp(64px,10vh,120px)] bg-mist/20 border-t border-mist w-full text-center">
          <div className="max-w-xl mx-auto">
            <h2 className="font-display text-2xl sm:text-3xl text-ink font-normal mb-4">
              Ready to lock in your road transfers?
            </h2>
            <p className="text-sm text-ink/75 leading-relaxed mb-6">
              Create a Trip Space to invite friends, vote on stops, and reserve verified local drivers at fixed prices in paise.
            </p>
            <Link href="/sign-up">
              <Button variant="primary" className="bg-laterite hover:bg-laterite/90 text-paper px-8 py-3 text-sm">
                Start Planning in Trip Space
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <ContextualWhatsApp />
      <Footer />
    </div>
  );
}
