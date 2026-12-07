import React from "react";
import Link from "next/link";
import Image from "next/image";
import { PillButton } from "@letgetgo/ui";
import {
  Calendar,
  Car,
  Train,
  Plane,
  Compass,
  ImageIcon,
  MessageSquare,
  Star,
  CheckCircle2,
  MapPin
} from "lucide-react";
import {
  getApprovedPhoto,
  getPhotoAttribution,
  PHOTO_BLUR_DATA_URL
} from "../lib/photo-manifest";
import {
  DestinationPlacesSection,
  DestinationBookablesSection,
  stripDestinationTodo
} from "./destination-sections";
import { MapLibrePlacesMap } from "./maplibre-places-map";
import type { DestinationWithPlaces } from "../lib/catalogue";

interface DestinationGuideViewProps {
  destination: DestinationWithPlaces;
  otherDestinations: Array<{ id: string; slug: string; name: string }>;
  minReviewsForBest: number;
  basePath?: string;
}

export function DestinationGuideView({
  destination,
  otherDestinations,
  minReviewsForBest,
  basePath = "/destinations"
}: DestinationGuideViewProps) {
  const heroMedia =
    destination.media.find((m) => m.is_primary) || destination.media[0] || null;
  const manifestHero =
    getApprovedPhoto(`${destination.slug}-hero`) ||
    getApprovedPhoto(`${destination.slug}-card`);
  const manifestCredit = getPhotoAttribution(manifestHero);

  const rawHeroUrl = destination.hero_image_url || "";
  const isLegacyMissingPath = rawHeroUrl.startsWith("/images/destinations/");
  const verifiedHeroUrl =
    !isLegacyMissingPath && rawHeroUrl
      ? rawHeroUrl
      : null;

  const heroImageSrc =
    heroMedia?.storage_path || verifiedHeroUrl || manifestHero?.path || null;
  const heroImageAlt =
    heroMedia?.alt_text ||
    heroMedia?.caption ||
    manifestHero?.alt ||
    `${destination.name}, Kerala`;
  const heroImageCredit =
    heroMedia?.photographer_credit || manifestCredit || manifestHero?.credit || null;

  const attractions = destination.places.filter(
    (p) =>
      p.place_type === "attraction" ||
      (p.place_type !== "food_spot" &&
        p.category?.toLowerCase() !== "food" &&
        p.category?.toLowerCase() !== "restaurant")
  );
  const foodSpots = destination.places.filter(
    (p) =>
      p.place_type === "food_spot" ||
      p.category?.toLowerCase() === "food" ||
      p.category?.toLowerCase() === "restaurant"
  );

  const overviewText = stripDestinationTodo(destination.description);
  const overviewMlText = stripDestinationTodo(destination.description_ml);
  const galleryPhotos = destination.media.filter((m) => m.kind === "photo" && m.storage_path);
  const publishedReviews = destination.publishedReviews || [];
  const hasOsmPlaces = destination.places.some((p) =>
    (p.source_note || "").toLowerCase().includes("openstreetmap")
  );

  return (
    <div className="w-full space-y-12 pb-16">
      {/* 1. Hero Photo + English & Malayalam Name */}
      <section
        data-testid="section-hero"
        className="bg-white border-b border-line px-4 sm:px-6 md:px-12 py-8 md:py-12"
      >
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-4 max-w-[62ch]">
            <span className="text-xs uppercase tracking-widest text-navy font-semibold font-mono bg-ground px-2.5 py-1 rounded-md border border-line inline-block">
              {destination.district} District
            </span>

            <div>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-navy leading-tight">
                {destination.name}
              </h1>
              {destination.name_ml && (
                <p
                  data-testid="destination-name-ml"
                  className="text-lg sm:text-xl text-muted mt-1"
                >
                  {destination.name_ml}
                </p>
              )}
            </div>

            <p className="text-sm sm:text-base text-ink/80 leading-relaxed">
              {stripDestinationTodo(destination.tagline) || overviewText || "Details coming soon"}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Link href={`/plan?destination=${encodeURIComponent(destination.slug)}`}>
                <PillButton variant="primary" size="md" className="font-semibold shadow-xs">
                  Create Trip with AI
                </PillButton>
              </Link>
              <Link
                href={`/stays?destination=${encodeURIComponent(destination.name)}`}
                className="px-4 py-2 rounded-full border border-line bg-ground text-xs font-semibold text-navy hover:bg-white transition-colors"
              >
                Explore Stays
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 w-full">
            <div className="relative w-full h-64 sm:h-72 rounded-2xl overflow-hidden bg-ground border border-line shadow-xs flex flex-col">
              {heroImageSrc ? (
                <>
                  <div className="relative flex-1 w-full bg-ground">
                    <Image
                      src={heroImageSrc}
                      alt={heroImageAlt}
                      fill
                      priority
                      placeholder="blur"
                      blurDataURL={PHOTO_BLUR_DATA_URL}
                      sizes="(max-width: 767px) 360px, (max-width: 1023px) 640px, 520px"
                      className="object-cover"
                    />
                  </div>
                  <div className="bg-navy text-white px-4 py-2 text-xs flex items-center justify-between gap-2 shrink-0">
                    <span className="font-semibold truncate">{destination.name}</span>
                    {heroImageCredit && (
                      <span className="text-[10px] text-white/85 shrink-0">
                        Photo: {heroImageCredit}
                      </span>
                    )}
                  </div>
                </>
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center space-y-2 bg-ground">
                  <ImageIcon className="w-8 h-8 text-muted" aria-hidden="true" />
                  <p className="text-xs font-medium text-muted">Details coming soon</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2 & 3. Overview + Best Time to Visit */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div
          data-testid="section-overview"
          className="lg:col-span-7 bg-white rounded-2xl border border-line p-6 shadow-xs space-y-3"
        >
          <div className="flex items-center gap-2 text-navy">
            <Compass className="w-5 h-5 text-navy" aria-hidden="true" />
            <h2 className="text-xl font-bold text-navy">Overview</h2>
          </div>
          <p className="text-sm text-ink/85 leading-relaxed">
            {overviewText || "Details coming soon"}
          </p>
          {overviewMlText && (
            <p className="text-sm text-muted leading-relaxed pt-2 border-t border-line">
              {overviewMlText}
            </p>
          )}
        </div>

        <div
          data-testid="section-best-time"
          className="lg:col-span-5 bg-white rounded-2xl border border-line p-6 shadow-xs space-y-3"
        >
          <div className="flex items-center gap-2 text-navy">
            <Calendar className="w-5 h-5 text-navy" aria-hidden="true" />
            <h2 className="text-xl font-bold text-navy">Best time to visit</h2>
          </div>
          <p className="text-sm text-ink/85 leading-relaxed">
            {destination.best_time_to_visit?.trim() || "Details coming soon"}
          </p>
        </div>
      </section>

      {/* 4. How to reach (Road, Rail, Air) */}
      <section
        data-testid="section-how-to-reach"
        className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 space-y-5"
      >
        <div className="border-b border-line pb-3">
          <h2 className="text-2xl font-bold text-navy">How to reach</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              key: "road",
              label: "By Road",
              icon: <Car className="w-4 h-4 text-navy" aria-hidden="true" />,
              value: destination.how_to_reach_road
            },
            {
              key: "rail",
              label: "By Rail",
              icon: <Train className="w-4 h-4 text-navy" aria-hidden="true" />,
              value: destination.how_to_reach_rail
            },
            {
              key: "air",
              label: "By Air",
              icon: <Plane className="w-4 h-4 text-navy" aria-hidden="true" />,
              value: destination.how_to_reach_air
            }
          ].map((mode) => (
            <div
              key={mode.key}
              className="bg-white rounded-2xl border border-line p-6 shadow-xs space-y-2"
            >
              <div className="flex items-center gap-2 text-navy font-bold text-base">
                {mode.icon}
                <h3>{mode.label}</h3>
              </div>
              <p className="text-xs sm:text-sm text-ink/80 leading-relaxed">
                {mode.value?.trim() || "Details coming soon"}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Places to see */}
      <DestinationPlacesSection
        title="Places to see"
        emptyTitle={`Attractions in ${destination.name}`}
        kind="attraction"
        destinationSlug={destination.slug}
        places={attractions}
        minReviewsForBest={minReviewsForBest}
        basePath={basePath}
      />

      {/* 6. Where to eat */}
      <DestinationPlacesSection
        title="Where to eat"
        emptyTitle={`Food spots in ${destination.name}`}
        kind="food_spot"
        destinationSlug={destination.slug}
        places={foodSpots}
        minReviewsForBest={minReviewsForBest}
        basePath={basePath}
      />

      {/* 7, 8 & 9. Stays near here, Packages, Transfers */}
      <DestinationBookablesSection destination={destination} />

      {/* 10. MapLibre map with pins for places */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 space-y-5">
        <div className="border-b border-line pb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-red" aria-hidden="true" />
            <h2 className="text-2xl font-bold text-navy">Map &amp; Place Pins</h2>
          </div>
          {hasOsmPlaces && (
            <span className="text-[11px] font-mono text-muted">
              Map data OpenStreetMap contributors
            </span>
          )}
        </div>
        <MapLibrePlacesMap
          destinationName={destination.name}
          destinationSlug={destination.slug}
          centerCoords={
            destination.lat !== null && destination.lng !== null
              ? [destination.lng, destination.lat]
              : null
          }
          places={destination.places.map((p) => ({
            id: p.id,
            slug: p.slug,
            name: p.name,
            name_ml: p.name_ml,
            category: p.category,
            place_type: p.place_type,
            lat: p.lat,
            lng: p.lng
          }))}
          basePath={basePath}
        />
      </section>

      {/* 11. Photo gallery */}
      <section
        data-testid="section-gallery"
        className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 space-y-5"
      >
        <div className="border-b border-line pb-3 flex items-center gap-2">
          <ImageIcon className="w-5 h-5 text-navy" aria-hidden="true" />
          <h2 className="text-2xl font-bold text-navy">Photo gallery</h2>
        </div>

        {galleryPhotos.length === 0 ? (
          <div className="bg-white rounded-2xl border border-line p-8 text-center text-xs text-muted shadow-xs">
            Details coming soon
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {galleryPhotos.map((m) => (
              <figure
                key={m.id}
                className="bg-white rounded-2xl border border-line overflow-hidden shadow-xs flex flex-col"
              >
                <div className="relative h-52 w-full bg-ground">
                  <Image
                    src={m.storage_path}
                    alt={m.alt_text || m.caption || `${destination.name} photograph`}
                    fill
                    placeholder="blur"
                    blurDataURL={PHOTO_BLUR_DATA_URL}
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                  />
                </div>
                <figcaption className="px-4 py-2.5 text-xs text-ink flex items-center justify-between gap-2 border-t border-line">
                  <span className="truncate font-medium">
                    {m.caption || destination.name}
                  </span>
                  {m.photographer_credit && (
                    <span className="text-[10px] text-muted shrink-0">
                      {m.photographer_credit}
                    </span>
                  )}
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </section>

      {/* 12. Reviews (strictly real DB rows; "No reviews yet" and zero stars when none) */}
      <section
        data-testid="section-reviews"
        className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 space-y-5"
      >
        <div className="border-b border-line pb-3 flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-navy" aria-hidden="true" />
          <h2 className="text-2xl font-bold text-navy">Reviews</h2>
        </div>

        {publishedReviews.length === 0 ? (
          <div
            data-testid="destination-reviews-empty"
            className="bg-white rounded-2xl border border-line p-8 text-center space-y-2 shadow-xs"
          >
            <p className="text-base font-bold text-navy">No reviews yet</p>
            <p className="text-xs text-muted max-w-md mx-auto">
              Verified traveller reviews appear here only after a stay or booking visit is reviewed and moderated.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {publishedReviews.map((rev) => (
              <article
                key={rev.id}
                className="bg-white rounded-2xl border border-line p-6 shadow-xs space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <Link
                    href={`${basePath}/${destination.slug}/places/${rev.place_slug}`}
                    className="font-bold text-navy hover:underline"
                  >
                    {rev.place_name}
                  </Link>
                  <span className="inline-flex items-center gap-1 font-mono font-bold text-navy">
                    <Star className="w-3.5 h-3.5 fill-red text-red" aria-hidden="true" />
                    {rev.rating}/5
                  </span>
                </div>
                {rev.verified_visit && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-ground text-navy border border-line">
                    <CheckCircle2 className="w-3 h-3 text-navy" aria-hidden="true" />
                    Visited through LetGetGo
                  </span>
                )}
                <p className="text-xs sm:text-sm text-ink/85 leading-relaxed">{rev.body}</p>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Other Kerala Destinations */}
      {otherDestinations.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 space-y-4">
          <h2 className="text-lg font-bold text-navy">Explore other Kerala destinations</h2>
          <div className="flex flex-wrap gap-2.5">
            {otherDestinations.map((d) => (
              <Link
                key={d.id}
                href={`${basePath}/${d.slug}`}
                className="bg-white border border-line rounded-full px-4 py-2 text-xs font-semibold text-navy hover:bg-ground hover:border-navy transition-colors shadow-xs"
              >
                {d.name} &rarr;
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
