import React from "react";
import Link from "next/link";
import { Header, CategoryPills, Footer, PillButton } from "@letgetgo/ui";
import { getPublishedDestinations } from "../../lib/catalogue";
import { KeralaIndexClient } from "./kerala-client";
import { ContextualWhatsApp } from "../../components/contextual-whatsapp";

export default async function KeralaDestinationsPage() {
  const destinations = await getPublishedDestinations();

  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between selection:bg-navy selection:text-white w-full overflow-x-hidden font-poppins">
      {/* Legacy Header & Category Pills */}
      <Header variant="inner" activePath="/kerala" />
      <CategoryPills activeCategory="stays" />

      <main className="w-full flex-1">
        {/* ==================================================================
            Header Hero / Destination Index Title
           ================================================================== */}
        <section className="bg-white border-b border-line px-4 sm:px-6 md:px-12 py-10 md:py-14 w-full">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-[62ch]">
              <span className="text-xs uppercase tracking-widest text-muted font-semibold mb-2 block">
                Kerala Field Directory
              </span>
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-navy leading-tight mb-3">
                Where in Kerala next?
              </h1>
              <p className="text-sm md:text-base text-ink/80 leading-relaxed max-w-[55ch]">
                From cloud-forested high ranges to tranquil coastal backwaters — explore destinations with verified ground transfers and curated local places.
              </p>
            </div>

            <div>
              <Link href="/sign-up">
                <PillButton
                  variant="primary"
                  size="md"
                  className="shadow-sm font-semibold"
                >
                  Plan a Kerala Journey
                </PillButton>
              </Link>
            </div>
          </div>
        </section>

        {/* ==================================================================
            Interactive Map & Directory Section
           ================================================================== */}
        <section className="px-4 sm:px-6 md:px-12 py-10 max-w-7xl mx-auto w-full">
          <KeralaIndexClient destinations={destinations} />
        </section>

        {/* ==================================================================
            Seasonal Travel Notes Section
           ================================================================== */}
        <section className="bg-white border-t border-b border-line px-4 sm:px-6 md:px-12 py-12 max-w-full w-full">
          <div className="max-w-7xl mx-auto">
            <div className="max-w-[60ch] mb-8">
              <span className="text-xs uppercase tracking-widest text-muted font-semibold mb-2 block">
                Seasonal Travel Calendar
              </span>
              <h2 className="text-2xl md:text-3xl font-bold text-navy leading-tight">
                Kerala changes character with each wind and monsoon.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 text-sm text-ink/80">
              <div className="bg-ground rounded-xl p-6 border border-line space-y-2">
                <span className="text-xs font-semibold text-navy block uppercase tracking-wider">
                  June – August
                </span>
                <h3 className="text-lg font-bold text-navy">
                  The South-West Monsoon (Edavappathi)
                </h3>
                <p className="leading-relaxed text-xs sm:text-sm text-ink/80">
                  Heavy rhythmic rain, roaring mountain waterfalls at Cheeyappara, and lush green plantations. Optimal period for authentic Ayurvedic rejuvenation and quiet retreats.
                </p>
              </div>

              <div className="bg-ground rounded-xl p-6 border border-line space-y-2">
                <span className="text-xs font-semibold text-navy block uppercase tracking-wider">
                  September – March
                </span>
                <h3 className="text-lg font-bold text-navy">
                  Highland Winter &amp; Clear Skies
                </h3>
                <p className="leading-relaxed text-xs sm:text-sm text-ink/80">
                  Crisp 12°C mornings in Munnar, active wildlife sightings at Eravikulam, and calm waters across Vembanad Lake. Prime season for road journeys and group travel.
                </p>
              </div>

              <div className="bg-ground rounded-xl p-6 border border-line space-y-2">
                <span className="text-xs font-semibold text-navy block uppercase tracking-wider">
                  October – May
                </span>
                <h3 className="text-lg font-bold text-navy">
                  Coastal Backwaters &amp; Festivals
                </h3>
                <p className="leading-relaxed text-xs sm:text-sm text-ink/80">
                  Warm tropical days, coastal evening breezes in Fort Kochi, vibrant temple Theyyam rituals in the north, and peaceful overnight kettuvallam canal cruises.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Planning CTA */}
        <section className="px-4 sm:px-6 md:px-12 py-12 w-full text-center">
          <div className="max-w-xl mx-auto bg-white rounded-2xl border border-line p-8 shadow-xs">
            <h2 className="text-2xl font-bold text-navy mb-3">
              Ready to lock in your road transfers?
            </h2>
            <p className="text-sm text-ink/80 leading-relaxed mb-6">
              Create a Trip Space to invite friends, vote on stops, and reserve verified local drivers at fixed prices in paise.
            </p>
            <Link href="/sign-up">
              <PillButton variant="primary" size="md" className="font-semibold shadow-sm">
                Start Planning in Trip Space
              </PillButton>
            </Link>
          </div>
        </section>
      </main>

      <ContextualWhatsApp />
      <Footer />
    </div>
  );
}
