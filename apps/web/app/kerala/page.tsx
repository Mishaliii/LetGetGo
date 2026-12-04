import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Header, CategoryPills, Footer, PillButton } from "@letgetgo/ui";
import { getPublishedDestinationsWithSource } from "../../lib/catalogue";
import { getApprovedPhoto, getPhotoAttribution } from "../../lib/photo-manifest";
import { KeralaMapSection, KeralaIndexClient } from "./kerala-client";
import { ContextualWhatsApp } from "../../components/contextual-whatsapp";

export const revalidate = 60;

export default async function KeralaDestinationsPage() {
  const { data: rawDestinations, source } = await getPublishedDestinationsWithSource();
  const destinations = rawDestinations.filter(
    (d) => !d.name.toLowerCase().includes("test")
  );

  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between selection:bg-navy selection:text-white w-full overflow-x-hidden font-poppins">
      {/* Notice whenever data source is fallback in every environment (including production) */}
      {source === "fallback" && (
        <div
          data-testid="data-source-indicator"
          className="bg-amber-50 text-amber-950 border-b border-amber-200 px-4 py-2 text-xs font-mono font-medium flex items-center justify-between"
        >
          <span>Sample data: database not connected</span>
          <span className="text-amber-800 hidden sm:inline">Local fallback catalog active</span>
        </div>
      )}

      {/* Developer Data Source Indicator when database is connected (development only) */}
      {process.env.NODE_ENV === "development" && source === "database" && (
        <div
          data-testid="data-source-indicator"
          className="bg-emerald-50 text-emerald-900 border-b border-emerald-200 px-4 py-1.5 text-xs font-mono font-medium flex items-center justify-between"
        >
          <span>Data Source: <strong>database</strong></span>
          <span>✓ Real Supabase dev database</span>
        </div>
      )}

      {/* Sub-page Header & Category Pills */}
      <Header variant="inner" activePath="/kerala" />
      <CategoryPills activeCategory="destinations" />

      <main className="w-full flex-1">
        {/* ==================================================================
            Header Hero / Destination Index Title
           ================================================================== */}
        <section className="bg-white border-b border-line px-4 sm:px-6 md:px-12 py-10 md:py-14 w-full">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-[62ch]">
              <span className="text-xs uppercase tracking-widest text-muted font-semibold mb-2 block font-mono">
                Kerala Field Directory
              </span>
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-navy leading-tight mb-3">
                Where in Kerala next?
              </h1>
              <p className="text-sm md:text-base text-ink/80 leading-relaxed max-w-[55ch]">
                From cloud-forested high ranges to tranquil coastal backwaters — explore Kerala destinations with fixed-price road transfers and local place guides.
              </p>
            </div>

            <div>
              <Link href="/plan">
                <PillButton
                  variant="primary"
                  size="md"
                  className="shadow-xs font-semibold"
                >
                  Create Trip with AI
                </PillButton>
              </Link>
            </div>
          </div>
        </section>

        {/* ==================================================================
            Regional Directory Cards (Pure Server Component for instant LCP)
           ================================================================== */}
        <section className="px-4 sm:px-6 md:px-12 py-10 max-w-7xl mx-auto w-full space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between border-b border-line pb-4 gap-2">
            <h2 className="text-2xl font-bold text-navy">
              Pilot Destinations Directory
            </h2>
            <span className="text-xs text-muted font-mono font-medium">
              {destinations.length} Pilot Regions
            </span>
          </div>

          {destinations.length === 0 ? (
            <KeralaIndexClient destinations={[]} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {destinations.map((d) => {
                const photo =
                  getApprovedPhoto(`${d.slug}-card`) || getApprovedPhoto(`${d.slug}-hero`);
                const attribution = getPhotoAttribution(photo);
                return (
                  <div
                    key={d.id}
                    className="bg-white rounded-2xl border border-line hover:border-navy transition-all shadow-xs flex flex-col justify-between overflow-hidden"
                  >
                    {photo?.path && (
                      <Link
                        href={`/kerala/${d.slug}`}
                        className="relative w-full h-44 bg-ground block overflow-hidden group"
                      >
                        <Image
                          src={photo.path}
                          alt={photo.alt || `${d.name}, Kerala`}
                          fill
                          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        {(attribution || photo.credit) && (
                          <span className="absolute bottom-2 right-2 bg-navy text-white text-[10px] px-2 py-0.5 rounded-full">
                            Photo &bull; {attribution || photo.credit}
                          </span>
                        )}
                      </Link>
                    )}

                    <div className="p-6 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-baseline mb-2">
                          <span className="text-[11px] uppercase tracking-widest text-navy/80 font-semibold font-mono">
                            {d.district} District
                          </span>
                          <span className="text-[10px] font-mono text-navy font-semibold bg-ground px-2 py-0.5 rounded-full border border-line">
                            Pilot
                          </span>
                        </div>

                        <h3 className="text-xl font-bold text-navy mb-2">
                          {d.name}
                        </h3>

                        <p className="text-xs text-ink/80 leading-relaxed line-clamp-3 mb-6">
                          {d.description ?? "Curated highland tea plantations, colonial harbor heritage, and backwaters."}
                        </p>
                      </div>

                      <div className="pt-4 border-t border-line flex items-center justify-between">
                        <Link
                          href={`/kerala/${d.slug}`}
                          className="text-xs font-semibold text-red hover:underline"
                          aria-label={`View destination guide for ${d.name}`}
                        >
                          View Destination Guide &rarr;
                        </Link>
                        <Link
                          href={`/kerala/${d.slug}`}
                          className="text-xs font-mono text-ink/80 hover:text-navy"
                          aria-label={`Read guide dossier for ${d.name}`}
                        >
                          Guide Dossier
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* ==================================================================
            Interactive Road Geometry & MapLibre Section
           ================================================================== */}
        <section className="px-4 sm:px-6 md:px-12 pb-10 max-w-7xl mx-auto w-full">
          <KeralaMapSection destinations={destinations} />
        </section>

        {/* ==================================================================
            Seasonal Travel Notes Section
           ================================================================== */}
        <section className="bg-white border-t border-b border-line px-4 sm:px-6 md:px-12 py-12 max-w-full w-full">
          <div className="max-w-7xl mx-auto">
            <div className="max-w-[60ch] mb-8">
              <span className="text-xs uppercase tracking-widest text-muted font-semibold mb-2 block font-mono">
                Seasonal Travel Calendar
              </span>
              <h2 className="text-2xl md:text-3xl font-bold text-navy leading-tight">
                Kerala changes character with each wind and monsoon.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 text-sm text-ink/80">
              <div className="bg-ground rounded-xl p-6 border border-line space-y-2">
                <span className="text-xs font-semibold text-navy block uppercase tracking-wider font-mono">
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
                <span className="text-xs font-semibold text-navy block uppercase tracking-wider font-mono">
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
                <span className="text-xs font-semibold text-navy block uppercase tracking-wider font-mono">
                  October – May
                </span>
                <h3 className="text-lg font-bold text-navy">
                  Coastal Backwaters &amp; Festivals
                </h3>
                <p className="leading-relaxed text-xs sm:text-sm text-ink/80">
                  Pleasant coastal breezes along Marari, traditional Theyyam rituals in North Malabar, and quiet inland canal navigation.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <ContextualWhatsApp />
      <Footer />
    </div>
  );
}
