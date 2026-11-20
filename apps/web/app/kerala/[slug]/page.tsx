import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header, CategoryPills, Footer, PillButton, Breadcrumb } from "@letgetgo/ui";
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
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between selection:bg-navy selection:text-white w-full overflow-x-hidden font-poppins">
      <Header variant="inner" activePath="/kerala" />
      <CategoryPills activeCategory="stays" />

      <main className="w-full flex-1">
        {/* Breadcrumb row */}
        <div className="bg-white border-b border-line px-4 sm:px-6 md:px-12 py-3">
          <div className="max-w-7xl mx-auto">
            <Breadcrumb
              items={[
                { label: "Home", href: "/" },
                { label: "Kerala", href: "/kerala" },
                { label: destination.name }
              ]}
            />
          </div>
        </div>

        {/* Section 1: Hero & Overview */}
        <section className="bg-white border-b border-line px-4 sm:px-6 md:px-12 py-10 md:py-14 max-w-full w-full">
          <div className="max-w-7xl mx-auto">
            <div className="max-w-[62ch]">
              <div className="flex items-center gap-2 mb-2">
                <Link href="/kerala" className="text-xs uppercase tracking-widest text-muted font-semibold hover:underline">
                  Kerala Field Guides
                </Link>
                <span className="text-muted">&bull;</span>
                <span className="text-xs uppercase tracking-widest text-navy font-semibold font-mono">
                  {destination.district} District
                </span>
              </div>

              <h1 className="text-3xl md:text-5xl font-bold text-navy leading-tight mb-4">
                {destination.name}
              </h1>

              <p className="text-base text-ink/80 leading-relaxed mb-6">
                {destination.tagline ?? "High-trust Kerala destination mapped with verified road transfers."}
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <Link href="/sign-up">
                  <PillButton variant="primary" size="md" className="font-semibold shadow-sm">
                    Plan Trip to {destination.name}
                  </PillButton>
                </Link>
                {destination.routes[0]?.lowestPriceInr && (
                  <div className="text-xs font-mono text-ink/80 bg-ground px-3 py-2 rounded-full border border-line">
                    Transfers from <strong className="text-navy font-bold">₹{destination.routes[0].lowestPriceInr.toLocaleString("en-IN")}</strong> fixed total
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Media Container */}
        <section className="px-4 sm:px-6 md:px-12 py-8 max-w-7xl mx-auto w-full">
          <div className="relative w-full h-[40vh] sm:h-[50vh] rounded-2xl overflow-hidden bg-navy border border-line shadow-xs">
            {heroMedia ? (
              <div
                className="w-full h-full bg-cover bg-center"
                style={{ backgroundImage: `url('${heroMedia.storage_path}')` }}
              >
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 flex flex-col sm:flex-row sm:items-end justify-between text-xs text-white gap-2">
                  <div>
                    <span className="font-medium text-white block text-sm">{heroMedia.caption ?? destination.name}</span>
                    <span className="text-[11px] text-white/80 font-mono">Photo &bull; {heroMedia.photographer_credit ?? "TODO(content): Licensed photographer name"}</span>
                  </div>
                  {heroMedia.licence_reference && (
                    <span className="text-[10px] font-mono text-white/70 bg-black/40 px-2 py-1 rounded">
                      {heroMedia.licence_reference}
                    </span>
                  )}
                </div>
              </div>
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-ground text-center p-6">
                <div className="space-y-2">
                  <span className="text-xs uppercase tracking-widest text-muted font-mono block">
                    Verified Destination Photography
                  </span>
                  <p className="text-sm text-ink/70">
                    High-resolution licensed photography for {destination.name} is being catalogued.
                  </p>
                  <span className="text-[11px] font-mono text-muted block">
                    TODO(content): Add verified license photography for {destination.slug}
                  </span>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Section 2: Verified Places */}
        {destination.places.length > 0 && (
          <section className="px-4 sm:px-6 md:px-12 py-8 max-w-7xl mx-auto w-full">
            <div className="mb-6">
              <span className="text-xs uppercase tracking-widest text-muted font-semibold block mb-1">
                Local Discoveries
              </span>
              <h2 className="text-2xl font-bold text-navy">
                Verified Places in {destination.name}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {destination.places.map((place) => (
                <div
                  key={place.id}
                  className="bg-white rounded-2xl border border-line p-6 shadow-xs space-y-3"
                >
                  <div className="flex justify-between items-baseline">
                    <span className="text-[11px] uppercase tracking-wider font-semibold text-muted">
                      {place.category}
                    </span>
                    <span className="text-[10px] font-mono text-navy font-semibold bg-ground px-2 py-0.5 rounded-full">
                      Verified
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-navy">
                    {place.name}
                  </h3>
                  <p className="text-xs text-ink/75 leading-relaxed">
                    {place.description ?? "Curated spot with verified access notes."}
                  </p>
                  {place.address && (
                    <div className="text-xs text-muted pt-2 border-t border-line">
                      {place.address}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Section 3: Verified Routes */}
        {destination.routes.length > 0 && (
          <section className="px-4 sm:px-6 md:px-12 py-8 max-w-7xl mx-auto w-full">
            <div className="mb-6">
              <span className="text-xs uppercase tracking-widest text-muted font-semibold block mb-1">
                Fixed-Price Ground Transfers
              </span>
              <h2 className="text-2xl font-bold text-navy">
                Connecting Road Routes
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {destination.routes.map(({ route, lowestPriceInr }) => (
                <div
                  key={route.id}
                  className="bg-white rounded-2xl border border-line p-6 shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <h3 className="text-lg font-bold text-navy mb-2">
                      {route.origin_name} &rarr; {route.destination_name}
                    </h3>
                    <div className="flex gap-4 text-xs font-mono text-muted mb-4">
                      {route.distance_km && <span>{route.distance_km} km</span>}
                      {route.typical_duration_minutes && <span>~{Math.round(route.typical_duration_minutes / 60)} hrs travel</span>}
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-line flex items-center justify-between">
                    <div>
                      {lowestPriceInr ? (
                        <div>
                          <span className="text-xs text-muted">From </span>
                          <span className="text-lg font-bold text-navy">₹{lowestPriceInr.toLocaleString("en-IN")}</span>
                        </div>
                      ) : (
                        <span className="text-xs text-muted font-mono">₹ ---- Sample — TODO(content)</span>
                      )}
                    </div>
                    <Link href="/sign-up">
                      <PillButton variant="primary" size="sm">
                        Reserve Transfer
                      </PillButton>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Other destinations */}
        {otherDestinations.length > 0 && (
          <section className="px-4 sm:px-6 md:px-12 py-10 max-w-7xl mx-auto w-full">
            <h2 className="text-xl font-bold text-navy mb-4">
              Explore More Regions
            </h2>
            <div className="flex flex-wrap gap-3">
              {otherDestinations.map((d) => (
                <Link
                  key={d.id}
                  href={`/kerala/${d.slug}`}
                  className="bg-white border border-line rounded-full px-5 py-2.5 text-xs font-semibold text-navy hover:bg-ground transition-colors shadow-xs"
                >
                  {d.name} &rarr;
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>

      <ContextualWhatsApp />
      <Footer />
    </div>
  );
}
