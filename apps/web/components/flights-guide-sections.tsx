"use client";

import React from "react";
import Link from "next/link";
import { PillButton } from "@letgetgo/ui";
import { ResponsivePhoto } from "./responsive-photo";
import type { SamplePackageItem } from "@letgetgo/db";
import type { DestinationRow } from "../lib/catalogue";
import {
  getApprovedPhoto,
  getApprovedPhotoByPath,
  getPhotoAttribution,
  PHOTO_BLUR_DATA_URL
} from "../lib/photo-manifest";
import { useCarouselScroll } from "../lib/use-carousel-scroll";
import { KERALA_AIRPORT_GATEWAYS } from "../lib/flights-gateways";
import { MapLibreOverview } from "./maplibre-overview";
import {
  ChevronLeft,
  ChevronRight,
  Sun,
  Car,
  Landmark,
  Lightbulb,
  ArrowUpRight,
  Plane
} from "lucide-react";

interface TravelAdviceItem {
  id: string;
  title: string;
  summary: string;
  href: string;
  icon: "sun" | "car" | "customs" | "tips";
}

// TODO(content): Replace /flights Travel Advice copy with CMS-authored Kerala editorial articles.
const TRAVEL_ADVICE_ITEMS: TravelAdviceItem[] = [
  {
    id: "best-time",
    title: "Best time to visit",
    summary: "October to March brings clear skies across hills and backwaters; June to August brings monsoon greenery.",
    href: "/destinations",
    icon: "sun"
  },
  {
    id: "getting-around",
    title: "Getting around",
    summary: "Compare fixed-price airport cars to Munnar, Alappuzha, Kovalam, and Wayanad without meter guesswork.",
    href: "/transfers",
    icon: "car"
  },
  {
    id: "local-customs",
    title: "Local customs",
    summary: "Remove footwear at sacred sites and dress modestly outside beaches; Malayalam and English are widely spoken.",
    href: "/destinations",
    icon: "customs"
  },
  {
    id: "tips",
    title: "Tips",
    summary: "Allow extra mountain-drive time after afternoon showers and carry ID for domestic check-in counters.",
    href: "/plan",
    icon: "tips"
  }
];

function AdviceIcon({ kind }: { kind: TravelAdviceItem["icon"] }) {
  switch (kind) {
    case "sun":
      return <Sun className="w-6 h-6 text-navy" aria-hidden="true" />;
    case "car":
      return <Car className="w-6 h-6 text-navy" aria-hidden="true" />;
    case "customs":
      return <Landmark className="w-6 h-6 text-navy" aria-hidden="true" />;
    case "tips":
      return <Lightbulb className="w-6 h-6 text-navy" aria-hidden="true" />;
  }
}

export interface FlightsGuideSectionsProps {
  destinations: DestinationRow[];
  samplePackages: SamplePackageItem[];
  defaultDate: string;
  showDemoSamplePackages?: boolean;
}

export function FlightsGuideSections({
  destinations,
  samplePackages,
  defaultDate,
  showDemoSamplePackages = true
}: FlightsGuideSectionsProps) {
  const cleanDestinations = destinations.filter(
    (d) =>
      !d.slug.toLowerCase().includes("test") &&
      !d.name.toLowerCase().includes("test")
  );

  // Deduplicate sample packages by image so no two cards in the visible row repeat the same photo
  const uniqueSamplePackages: SamplePackageItem[] = [];
  const seenUrls = new Set<string>();
  for (const pkg of samplePackages) {
    if (pkg.imageUrl && !seenUrls.has(pkg.imageUrl)) {
      seenUrls.add(pkg.imageUrl);
      uniqueSamplePackages.push(pkg);
    }
    if (uniqueSamplePackages.length >= 6) break;
  }

  const {
    railRef: essentialRailRef,
    canScroll: canScrollEssential,
    canScrollPrev: canScrollEssentialPrev,
    canScrollNext: canScrollEssentialNext,
    scrollByDirection: scrollEssential,
    handleKeyDown: handleEssentialKeyDown
  } = useCarouselScroll(cleanDestinations.length);

  const {
    railRef: sampleRailRef,
    canScroll: canScrollSample,
    canScrollPrev: canScrollSamplePrev,
    canScrollNext: canScrollSampleNext,
    scrollByDirection: scrollSample,
    handleKeyDown: handleSampleKeyDown
  } = useCarouselScroll(uniqueSamplePackages.length);

  const primaryBanner = getApprovedPhoto("munnar-hero");
  const secondaryBanner = getApprovedPhoto("alappuzha-hero");

  const regionNames =
    cleanDestinations.length > 0
      ? cleanDestinations.map((d) => d.name).join(", ")
      : "Kochi, Munnar, Alappuzha, Wayanad, Varkala, Kumarakom, and Kovalam";

  return (
    <div className="w-full">
      {/* 1. Explore Kerala — Two-Image Header Row (legacy #explore) */}
      <section className="bg-white px-4 sm:px-6 lg:px-10 pt-8 pb-6 w-full">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-light text-navy mb-5">
            Explore Kerala
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-8 relative h-56 sm:h-72 lg:h-80 rounded-xl overflow-hidden bg-ground border border-line">
              {primaryBanner?.path ? (
                <ResponsivePhoto
                  src={primaryBanner.path}
                  alt={primaryBanner.alt || "Munnar tea hills in Kerala"}
                  fill
                  sizes="(max-width: 767px) 360px, (max-width: 1023px) 600px, 720px"
                  className="object-cover transition-transform duration-500 motion-safe:hover:scale-105"
                  priority
                />
              ) : null}
              {primaryBanner?.credit && (
                <span className="absolute bottom-2.5 right-2.5 bg-navy/90 text-white text-[10px] px-2 py-0.5 rounded-full">
                  Photo &bull; {primaryBanner.credit}
                </span>
              )}
            </div>

            <div className="md:col-span-4 relative h-56 sm:h-72 lg:h-80 rounded-xl overflow-hidden bg-ground border border-line">
              {secondaryBanner?.path ? (
                <ResponsivePhoto
                  src={secondaryBanner.path}
                  alt={secondaryBanner.alt || "Backwaters canal in Alappuzha, Kerala"}
                  fill
                  sizes="(max-width: 767px) 360px, (max-width: 1023px) 480px, 420px"
                  className="object-cover transition-transform duration-500 motion-safe:hover:scale-105"
                />
              ) : null}
              {secondaryBanner?.credit && (
                <span className="absolute bottom-2.5 right-2.5 bg-navy/90 text-white text-[10px] px-2 py-0.5 rounded-full">
                  Photo &bull; {secondaryBanner.credit}
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Intro + Travel Notice + Interactive MapLibre Map (legacy #map) */}
      <section className="bg-white px-4 sm:px-6 lg:px-10 py-6 w-full">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-2.5">
              {/* TODO(content): Replace /flights editorial intro heading with CMS copy */}
              <h2 className="text-xl sm:text-2xl font-semibold text-navy">
                Coastlines, backwater canals, and misty Western Ghats
              </h2>
              {/* TODO(content): Replace /flights Kerala overview copy with CMS-managed guide intro */}
              <p className="text-sm text-ink/80 leading-relaxed max-w-2xl">
                Fly into Kochi, Thiruvananthapuram, Kozhikode, or Kannur to explore Kerala across {regionNames}.
                Compare flight schedules above, then connect your arrival airport with fixed-price road transfers and local place guides.
              </p>
            </div>

            <div className="lg:col-span-5">
              <div className="bg-notice-bg border border-line rounded-xl flex overflow-hidden">
                <div className="w-1.5 shrink-0 bg-notice-accent" aria-hidden="true" />
                <div className="p-4 space-y-2">
                  <h3 className="text-sm font-bold text-ink">Travel Notice:</h3>
                  {/* TODO(content): Replace placeholder travel notice when live notices exist */}
                  <p className="text-xs text-ink/80 leading-relaxed">
                    Check airline and airport notices before you travel.
                  </p>
                  <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold text-navy pt-1">
                    <li>
                      <Link href="/transfers" className="inline-flex items-center gap-0.5 hover:underline">
                        <span>Airport transfers</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                    </li>
                    <li>
                      <Link href="/destinations" className="inline-flex items-center gap-0.5 hover:underline">
                        <span>Kerala field guide</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <MapLibreOverview destinations={cleanDestinations} />
        </div>
      </section>

      {/* 3. Travel Advice Row of 4 Cards (legacy .travel-advice) */}
      <section className="bg-white px-4 sm:px-6 lg:px-10 py-8 border-t border-line w-full">
        <div className="max-w-7xl mx-auto space-y-4">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-xl sm:text-2xl font-semibold text-navy">Travel Advice</h2>
            <Link href="/destinations" className="text-xs font-semibold text-navy hover:underline">
              See all
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {TRAVEL_ADVICE_ITEMS.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                className="flex items-center gap-3.5 p-4 rounded-xl bg-white border-2 border-line hover:border-navy transition-colors group"
              >
                <div className="w-12 h-12 rounded-xl bg-ground flex items-center justify-center shrink-0">
                  <AdviceIcon kind={item.icon} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-ink group-hover:text-navy">{item.title}</h3>
                  <p className="text-xs text-muted mt-0.5 line-clamp-2">{item.summary}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Essential Kerala & Sample Trip Carousels with Prev/Next Arrows */}
      <section className="bg-ground px-4 sm:px-6 lg:px-10 py-10 border-t border-line w-full">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h2 className="text-xl sm:text-2xl font-semibold text-navy">Essential Kerala</h2>
              {canScrollEssential && (
                <div className="flex items-center gap-2 ml-auto">
                  <button
                    type="button"
                    disabled={!canScrollEssentialPrev}
                    onClick={() => scrollEssential("prev")}
                    aria-label="Previous Essential Kerala items"
                    className="w-9 h-9 rounded-full bg-white border border-line text-navy hover:bg-navy hover:text-white disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:text-navy transition-colors flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={!canScrollEssentialNext}
                    onClick={() => scrollEssential("next")}
                    aria-label="Next Essential Kerala items"
                    className="w-9 h-9 rounded-full bg-white border border-line text-navy hover:bg-navy hover:text-white disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:text-navy transition-colors flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
                  >
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-3 space-y-2">
                <h3 className="text-lg font-semibold text-ink">Go Explore</h3>
                {/* TODO(content): Replace /flights Essential Kerala sidebar intro copy with CMS copy */}
                <p className="text-xs sm:text-sm text-muted leading-relaxed">
                  Published Kerala destinations in our guide directory — pick a region to plan arrival transfers and places to visit.
                </p>
              </div>

              <div className="lg:col-span-9 overflow-hidden">
                {cleanDestinations.length === 0 ? (
                  <div className="bg-white rounded-xl border border-line p-6 text-xs text-muted">
                    No published Kerala destinations loaded yet.
                  </div>
                ) : (
                  <div
                    ref={essentialRailRef}
                    tabIndex={0}
                    onKeyDown={handleEssentialKeyDown}
                    aria-label="Essential Kerala carousel"
                    data-testid="flights-essential-carousel"
                    className="flex gap-4 overflow-x-auto no-scrollbar scroll-smooth pb-2 snap-x focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy rounded-xl"
                  >
                    {cleanDestinations.map((dest) => {
                      const cardPhoto =
                        getApprovedPhoto(`${dest.slug}-card`) ||
                        getApprovedPhoto(`${dest.slug}-hero`) ||
                        getApprovedPhoto("kochi-card");
                      const cardAttribution = getPhotoAttribution(cardPhoto);
                      return (
                        <Link
                          key={dest.id}
                          href={`/destinations/${dest.slug}`}
                          className="shrink-0 w-64 sm:w-72 rounded-xl bg-white border border-line hover:border-navy transition-colors overflow-hidden snap-start group"
                        >
                          <div className="relative w-full h-40 bg-ground">
                            {cardPhoto?.path && (
                                <ResponsivePhoto
                                src={cardPhoto.path}
                                alt={cardPhoto.alt || `${dest.name}, Kerala`}
                                fill
                                sizes="288px"
                                placeholder="blur"
                                blurDataURL={PHOTO_BLUR_DATA_URL}
                                className="object-cover transition-transform duration-300 motion-safe:group-hover:scale-105"
                              />
                            )}
                            {cardAttribution && (
                              <span
                                data-testid="photo-attribution"
                                className="absolute bottom-2 right-2 bg-navy/90 text-white text-[10px] px-2 py-0.5 rounded-full"
                              >
                                Photo: {cardAttribution}
                              </span>
                            )}
                          </div>
                          <div className="p-3.5 space-y-1">
                            <h4 className="text-sm font-semibold text-navy group-hover:underline">{dest.name}</h4>
                            <p className="text-xs text-muted line-clamp-2">
                              {dest.tagline || `${dest.district}, Kerala`}
                            </p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>

          {showDemoSamplePackages && uniqueSamplePackages.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-line pb-3">
                <h2 className="text-xl sm:text-2xl font-semibold text-navy">Kerala Trip Ideas</h2>
                {canScrollSample && (
                  <div className="flex items-center gap-2 ml-auto">
                    <button
                      type="button"
                      disabled={!canScrollSamplePrev}
                      onClick={() => scrollSample("prev")}
                      aria-label="Previous Kerala Trip Ideas"
                      className="w-9 h-9 rounded-full bg-white border border-line text-navy hover:bg-navy hover:text-white disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:text-navy transition-colors flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
                    >
                      <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={!canScrollSampleNext}
                      onClick={() => scrollSample("next")}
                      aria-label="Next Kerala Trip Ideas"
                      className="w-9 h-9 rounded-full bg-white border border-line text-navy hover:bg-navy hover:text-white disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:text-navy transition-colors flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
                    >
                      <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>

              <div
                ref={sampleRailRef}
                tabIndex={0}
                onKeyDown={handleSampleKeyDown}
                aria-label="Kerala Trip Ideas carousel"
                data-testid="flights-packages-carousel"
                className="flex gap-4 overflow-x-auto no-scrollbar scroll-smooth pb-2 snap-x focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy rounded-xl"
              >
                {uniqueSamplePackages.map((pkg) => {
                  const pkgMeta = getApprovedPhotoByPath(pkg.imageUrl);
                  const pkgAttribution = getPhotoAttribution(pkgMeta);
                  return (
                    <Link
                      key={pkg.id}
                      href={pkg.targetUrl || "/packages"}
                      className="shrink-0 w-64 sm:w-72 rounded-xl bg-white border border-line hover:border-navy transition-colors overflow-hidden snap-start group"
                    >
                      <div className="relative w-full h-40 bg-ground">
                        {pkg.imageUrl && (
                          <ResponsivePhoto
                            src={pkg.imageUrl}
                            alt={pkgMeta?.alt || pkg.title}
                            fill
                            sizes="288px"
                            placeholder="blur"
                            blurDataURL={PHOTO_BLUR_DATA_URL}
                            className="object-cover transition-transform duration-300 motion-safe:group-hover:scale-105"
                          />
                        )}
                        <span className="absolute top-2.5 right-2.5 bg-navy text-white text-[10px] font-semibold px-2 py-0.5 rounded-full">
                          Sample
                        </span>
                        {pkgAttribution && (
                          <span
                            data-testid="photo-attribution"
                            className="absolute bottom-2 right-2 bg-navy/90 text-white text-[10px] px-2 py-0.5 rounded-full"
                          >
                            Photo: {pkgAttribution}
                          </span>
                        )}
                      </div>
                      <div className="p-3.5 space-y-1">
                        <h3 className="text-sm font-semibold text-navy group-hover:underline">{pkg.title}</h3>
                        <p className="text-xs font-semibold text-ink">{pkg.priceText}</p>
                        <p className="text-xs text-muted line-clamp-2">{pkg.description}</p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 5. Single Kerala Airport Gateways Section (Real airport data, zero prices) */}
      <section className="bg-white border-t border-line px-4 sm:px-6 lg:px-10 py-10 w-full">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between border-b border-line pb-3 gap-2">
            <div className="flex items-center gap-2.5">
              <Plane className="w-5 h-5 text-navy shrink-0" aria-hidden="true" />
              <div>
                <h2 className="text-xl font-bold text-navy">Kerala Airport Gateways</h2>
                <p className="text-xs text-muted mt-0.5">
                  Choose the closest international airport to your Kerala itinerary.
                </p>
              </div>
            </div>
            <span className="text-xs font-mono text-muted">4 International Airports</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {KERALA_AIRPORT_GATEWAYS.map((gateway) => (
              <div
                key={gateway.code}
                className="bg-ground/40 rounded-2xl border border-line p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <span className="text-xs font-mono font-bold text-navy bg-white px-2.5 py-1 rounded-md border border-line inline-block mb-2">
                    {gateway.code}
                  </span>
                  <h3 className="text-base font-bold text-navy">{gateway.city}</h3>
                  <p className="text-xs text-muted mt-0.5">{gateway.airport}</p>
                  <p className="text-xs text-ink/80 mt-2 leading-relaxed">{gateway.hubFor}</p>
                </div>

                <Link
                  href={`/flights/results?from=DEL&to=${gateway.code}&date=${defaultDate}&pax=1&trip=oneway`}
                >
                  <PillButton variant="outline" size="sm" className="text-xs w-full">
                    Search DEL &rarr; {gateway.code}
                  </PillButton>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
