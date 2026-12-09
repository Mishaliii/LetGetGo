import React from "react";
import Link from "next/link";
import { Header, CategoryPills, Footer, PillButton } from "@letgetgo/ui";
import { ResponsivePhoto } from "../../components/responsive-photo";
import { getPublishedDestinationsWithSource } from "../../lib/catalogue";
import {
  getApprovedPhoto,
  getPhotoAttribution,
  PHOTO_BLUR_DATA_URL
} from "../../lib/photo-manifest";
import { ContextualWhatsApp } from "../../components/contextual-whatsapp";

export const revalidate = 60;

export default async function DestinationsIndexPage() {
  const { data: rawDestinations } = await getPublishedDestinationsWithSource();
  const destinations = rawDestinations.filter(
    (d) => !d.name.toLowerCase().includes("test")
  );

  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between selection:bg-navy selection:text-white w-full overflow-x-hidden font-poppins">
      <Header variant="inner" activePath="/destinations" />
      <CategoryPills activeCategory="destinations" />

      <main className="w-full flex-1">
        <section className="bg-white border-b border-line px-4 sm:px-6 md:px-12 py-10 md:py-14">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-[62ch]">
              <span className="text-xs uppercase tracking-widest text-muted font-semibold mb-2 block font-mono">
                Kerala Destinations
              </span>
              <h1 className="text-3xl md:text-4xl font-bold text-navy leading-tight mb-3">
                Explore Kerala by Destination
              </h1>
              <p className="text-sm md:text-base text-ink/80 leading-relaxed">
                Browse Munnar, Kochi &amp; Fort Kochi, Alappuzha, Wayanad, Varkala, Kumarakom, and Kovalam guides.
              </p>
            </div>
            <Link href="/plan">
              <PillButton variant="primary" size="md" className="font-semibold">
                Create Trip with AI
              </PillButton>
            </Link>
          </div>
        </section>

        <section className="px-4 sm:px-6 md:px-12 py-10 max-w-7xl mx-auto">
          {destinations.length === 0 ? (
            <div className="bg-white rounded-2xl border border-line p-8 text-center text-xs text-muted">
              Details coming soon
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {destinations.map((d) => {
                const photo =
                  getApprovedPhoto(`${d.slug}-card`) ||
                  getApprovedPhoto(`${d.slug}-hero`);
                const attribution = getPhotoAttribution(photo);
                const rawHeroUrl = d.hero_image_url || "";
                const verifiedHeroUrl =
                  !rawHeroUrl.startsWith("/images/destinations/") && rawHeroUrl
                    ? rawHeroUrl
                    : null;
                const imgSrc = verifiedHeroUrl || photo?.path || null;

                return (
                  <article
                    key={d.id}
                    className="bg-white rounded-2xl border border-line hover:border-navy transition-colors shadow-xs flex flex-col justify-between overflow-hidden"
                  >
                    {imgSrc && (
                      <Link
                        href={`/destinations/${d.slug}`}
                        className="relative w-full h-44 bg-ground block overflow-hidden group"
                      >
                        <ResponsivePhoto
                          src={imgSrc}
                          alt={photo?.alt || `${d.name}, Kerala`}
                          fill
                          placeholder="blur"
                          blurDataURL={PHOTO_BLUR_DATA_URL}
                          sizes="(max-width: 767px) 360px, (max-width: 1023px) 480px, 420px"
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        {(attribution || photo?.credit) && (
                          <span className="absolute bottom-2 right-2 bg-navy text-white text-[10px] px-2 py-0.5 rounded-full">
                            Photo: {attribution || photo?.credit}
                          </span>
                        )}
                      </Link>
                    )}
                    <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                      <div>
                        <span className="text-[11px] uppercase tracking-widest text-navy/80 font-semibold font-mono block mb-1">
                          {d.district} District
                        </span>
                        <h2 className="text-xl font-bold text-navy">{d.name}</h2>
                        {d.name_ml && (
                          <span className="text-xs text-muted block mt-0.5">{d.name_ml}</span>
                        )}
                        <p className="text-xs text-ink/80 leading-relaxed line-clamp-3 mt-2">
                          {d.tagline || "Details coming soon"}
                        </p>
                      </div>
                      <Link
                        href={`/destinations/${d.slug}`}
                        className="text-xs font-semibold text-navy hover:text-red pt-3 border-t border-line"
                      >
                        Explore {d.name} &rarr;
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <ContextualWhatsApp destinationName="Kerala" />
      <Footer />
    </div>
  );
}
