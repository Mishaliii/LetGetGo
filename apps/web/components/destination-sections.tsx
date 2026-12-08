import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Compass,
  UtensilsCrossed,
  Sparkles,
  Star,
  ArrowRight,
  Building2,
  Package,
  Car
} from "lucide-react";
import { PillButton } from "@letgetgo/ui";
import { LabelledPlaceholder } from "./labelled-placeholder";
import {
  buildPlaceGalleryPhotos,
  formatGalleryCredit,
  getApprovedPhotoByPath,
  getDestinationManifestPhotos,
  getPhotoAttribution,
  PHOTO_BLUR_DATA_URL
} from "../lib/photo-manifest";
import type { DestinationWithPlaces, PlaceWithDetails } from "../lib/catalogue";

export function stripDestinationTodo(text: string | null | undefined): string {
  if (!text) return "";
  return text.replace(/\s*TODO\(content\):[^.]*\.?/gi, "").trim();
}

export function renderPlaceRatingBadge(
  place: Pick<PlaceWithDetails, "editors_pick" | "rating">,
  minReviewsForBest: number
) {
  const count = place.rating?.published_review_count || 0;
  const bayesian = place.rating?.bayesian_score;
  const qualifiesForBest = count >= minReviewsForBest && Boolean(bayesian);
  const showEditorsPick = place.editors_pick && count < minReviewsForBest;

  return { count, bayesian, qualifiesForBest, showEditorsPick };
}

export function DestinationPlacesSection({
  title,
  emptyTitle,
  kind,
  destinationSlug,
  destinationName,
  places,
  minReviewsForBest,
  basePath = "/destinations"
}: {
  title: string;
  emptyTitle: string;
  kind: "attraction" | "food_spot";
  destinationSlug: string;
  destinationName?: string;
  places: PlaceWithDetails[];
  minReviewsForBest: number;
  basePath?: string;
}) {
  const hasOsmSource = places.some((p) =>
    (p.source_note || "").toLowerCase().includes("openstreetmap")
  );

  return (
    <section
      data-testid={`section-${kind}`}
      className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 space-y-5"
    >
      <div className="border-b border-line pb-3 flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex items-center gap-2">
          {kind === "food_spot" ? (
            <UtensilsCrossed className="w-5 h-5 text-navy" aria-hidden="true" />
          ) : (
            <Compass className="w-5 h-5 text-navy" aria-hidden="true" />
          )}
          <h2 className="text-2xl font-bold text-navy">{title}</h2>
        </div>
        {hasOsmSource && (
          <span className="text-[11px] font-mono text-muted">
            Map data OpenStreetMap contributors
          </span>
        )}
      </div>

      {places.length === 0 ? (
        <div className="bg-white rounded-2xl border border-line p-8 text-center space-y-2 shadow-xs">
          <p className="text-sm font-bold text-navy">{emptyTitle}</p>
          <p className="text-xs text-muted">Details coming soon</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {places.map((place) => {
            const { count, bayesian, qualifiesForBest, showEditorsPick } =
              renderPlaceRatingBadge(place, minReviewsForBest);
            const cleanDesc = stripDestinationTodo(place.description);
            const cardPhoto = buildPlaceGalleryPhotos({
              destinationSlug,
              destinationName: destinationName || destinationSlug,
              placeSlug: place.slug,
              placeName: place.name,
              dbMedia: place.media
            })[0];
            const cardCredit = cardPhoto ? formatGalleryCredit(cardPhoto) : null;

            return (
              <article
                key={place.id}
                data-testid={`place-card-${place.slug}`}
                className="bg-white rounded-2xl border border-line overflow-hidden shadow-xs flex flex-col justify-between hover:border-navy/40 transition-colors"
              >
                {cardPhoto && (
                  <div className="relative h-44 w-full bg-ground border-b border-line shrink-0">
                    <Image
                      src={cardPhoto.src}
                      alt={cardPhoto.alt || place.name}
                      fill
                      placeholder="blur"
                      blurDataURL={PHOTO_BLUR_DATA_URL}
                      sizes="(max-width: 767px) 360px, 420px"
                      className="object-cover"
                    />
                    {cardPhoto.isDestinationFallback && (
                      <span
                        data-testid="destination-photo-badge"
                        className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-white/95 text-navy border border-line text-[10px] font-mono font-semibold"
                      >
                        Destination photo
                      </span>
                    )}
                    {cardCredit && (
                      <span className="sr-only">{cardCredit}</span>
                    )}
                  </div>
                )}
                <div className="p-6 flex flex-col justify-between flex-1 space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] uppercase tracking-wider font-semibold text-muted font-mono">
                      {place.category || (kind === "food_spot" ? "Food spot" : "Attraction")}
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {qualifiesForBest && (
                        <span className="text-[10px] font-mono font-bold bg-navy text-white px-2 py-0.5 rounded-full">
                          Best
                        </span>
                      )}
                      {showEditorsPick && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold text-red bg-red/10 px-2 py-0.5 rounded-full border border-red/20">
                          <Sparkles className="w-3 h-3 text-red" aria-hidden="true" />
                          <span>Editor&apos;s pick</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-navy leading-snug">{place.name}</h3>
                    {place.name_ml && (
                      <span className="text-xs text-muted block mt-0.5">{place.name_ml}</span>
                    )}
                  </div>

                  <p className="text-xs text-ink/80 leading-relaxed line-clamp-3">
                    {cleanDesc || "Details coming soon"}
                  </p>

                  {kind === "food_spot" && (
                    <div className="space-y-1.5 text-xs pt-1">
                      <div className="text-[11px] text-muted font-mono">
                        Cuisine:{" "}
                        <strong className="text-ink font-semibold">
                          {place.cuisine || "Details coming soon"}
                        </strong>
                      </div>
                      <div className="text-[11px] text-muted font-mono">
                        Signature dishes:{" "}
                        <strong className="text-ink font-semibold">
                          {place.signature_dishes && place.signature_dishes.length > 0
                            ? place.signature_dishes.join(", ")
                            : "Details coming soon"}
                        </strong>
                      </div>
                      <div className="text-[11px] font-mono">
                        <span className="text-muted">Editor estimate:</span>{" "}
                        <strong className="text-navy font-bold">
                          {place.price_band || "Details coming soon"}
                        </strong>
                      </div>
                    </div>
                  )}

                  <div className="pt-2 border-t border-line flex items-center justify-between text-xs">
                    {qualifiesForBest && bayesian ? (
                      <span className="inline-flex items-center gap-1 font-mono font-bold text-navy">
                        <Star className="w-3.5 h-3.5 fill-red text-red" aria-hidden="true" />
                        <span>{bayesian}</span>
                        <span className="text-[10px] text-muted font-normal">
                          ({count} reviews)
                        </span>
                      </span>
                    ) : (
                      <span className="text-muted font-mono">No reviews yet</span>
                    )}
                    {place.area && (
                      <span className="text-[11px] text-muted font-mono truncate max-w-[130px]">
                        {place.area}
                      </span>
                    )}
                  </div>
                </div>

                <Link
                  href={`${basePath}/${destinationSlug}/places/${place.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy hover:text-red transition-colors"
                >
                  <span>View place details</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
                {cardCredit && (
                  <p className="text-[10px] font-mono text-muted pt-1 truncate">
                    {cardCredit}
                  </p>
                )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export function DestinationBookablesSection({
  destination
}: {
  destination: DestinationWithPlaces;
}) {
  const stays = destination.stays || [];
  const packages = destination.packages || [];
  const routes = destination.routes || [];

  return (
    <div className="space-y-10">
      {/* Stays near here */}
      <section
        data-testid="section-stays-near"
        className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 space-y-5"
      >
        <div className="border-b border-line pb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-navy" aria-hidden="true" />
            <h2 className="text-2xl font-bold text-navy">Stays near here</h2>
          </div>
          <Link
            href={`/stays?destination=${encodeURIComponent(destination.name)}`}
            className="text-xs font-semibold text-navy hover:underline"
          >
            All stays in {destination.name} &rarr;
          </Link>
        </div>

        {stays.length === 0 ? (
          <div className="bg-white rounded-2xl border border-line p-8 text-center text-xs text-muted shadow-xs">
            Details coming soon
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {stays.slice(0, 3).map((stay) => {
              const hasStayHero =
                Boolean(stay.heroImage) &&
                !stay.heroImage.startsWith("/images/placeholders/");
              const fallbackDest = getDestinationManifestPhotos(destination.slug)[0];
              const staySrc = hasStayHero ? stay.heroImage : fallbackDest?.path || stay.heroImage;
              const isDestFallback = !hasStayHero && Boolean(fallbackDest?.path);
              const photoManifest = getApprovedPhotoByPath(staySrc) || fallbackDest || null;
              const credit = getPhotoAttribution(photoManifest) || photoManifest?.credit || null;
              return (
                <article
                  key={stay.id}
                  className="bg-white rounded-2xl border border-line overflow-hidden shadow-xs flex flex-col justify-between"
                >
                  <div className="relative h-44 bg-ground">
                    <LabelledPlaceholder
                      title={stay.name}
                      category={stay.propertyType}
                      src={staySrc}
                      alt={photoManifest?.alt || stay.name}
                      isDemo={stay.isDemo}
                      caption={
                        isDestFallback
                          ? "Destination photo"
                          : credit
                            ? `Photo: ${credit}`
                            : undefined
                      }
                      aspect="h-full"
                      sizes="(max-width: 767px) 360px, 420px"
                    />
                  </div>
                  <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="text-[11px] font-mono text-muted">
                        {stay.propertyType} &bull; {stay.area}
                      </span>
                      <h3 className="text-base font-bold text-navy mt-0.5">{stay.name}</h3>
                    </div>
                    <div className="pt-3 border-t border-line flex items-center justify-between gap-2">
                      <div>
                        <span className="text-base font-bold text-navy">
                          &#8377;{stay.startingPriceInr.toLocaleString("en-IN")}
                        </span>
                        <span className="text-[11px] text-muted"> / night</span>
                        {stay.isDemo && (
                          <span className="ml-1.5 text-[10px] font-bold text-red">Sample</span>
                        )}
                      </div>
                      <Link
                        href={`/stays/${stay.slug}`}
                        className="px-4 py-1.5 rounded-full bg-navy text-white text-xs font-semibold"
                      >
                        View Stay
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Packages */}
      <section
        data-testid="section-packages"
        className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 space-y-5"
      >
        <div className="border-b border-line pb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Package className="w-5 h-5 text-navy" aria-hidden="true" />
            <h2 className="text-2xl font-bold text-navy">Packages</h2>
          </div>
          <Link
            href={`/packages?loc=${encodeURIComponent(destination.slug)}`}
            className="text-xs font-semibold text-navy hover:underline"
          >
            See all packages &rarr;
          </Link>
        </div>

        {packages.length === 0 ? (
          <div className="bg-white rounded-2xl border border-line p-8 text-center text-xs text-muted shadow-xs">
            Details coming soon
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {packages.slice(0, 4).map((pkg) => {
              const fallbackDest = getDestinationManifestPhotos(destination.slug)[0];
              const pkgSrc = pkg.heroImageUrl || fallbackDest?.path || null;
              const isDestFallback = !pkg.heroImageUrl && Boolean(fallbackDest?.path);
              const photoManifest = getApprovedPhotoByPath(pkgSrc) || fallbackDest || null;
              const credit = getPhotoAttribution(photoManifest) || photoManifest?.credit || null;
              return (
                <article
                  key={pkg.id}
                  className="bg-white rounded-2xl border border-line overflow-hidden shadow-xs flex flex-col justify-between"
                >
                  <div className="h-40 bg-ground">
                    <LabelledPlaceholder
                      title={pkg.title}
                      category={pkg.duration}
                      src={pkgSrc}
                      alt={photoManifest?.alt || pkg.title}
                      isDemo={pkg.isDemo}
                      caption={
                        isDestFallback
                          ? "Destination photo"
                          : credit
                            ? `Photo: ${credit}`
                            : undefined
                      }
                      aspect="h-full"
                      sizes="(max-width: 767px) 360px, 420px"
                    />
                  </div>
                  <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-navy line-clamp-2">{pkg.title}</h3>
                      <p className="text-xs text-muted mt-1 line-clamp-2">{pkg.description}</p>
                    </div>
                    <div className="pt-2 border-t border-line flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-navy">{pkg.priceText}</span>
                      <Link href={pkg.targetUrl} className="text-navy font-semibold hover:underline">
                        Explore
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Connecting Road Routes (Transfers) */}
      <section
        data-testid="section-transfers"
        className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 space-y-5"
      >
        <div className="border-b border-line pb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Car className="w-5 h-5 text-navy" aria-hidden="true" />
            <h2 className="text-2xl font-bold text-navy">Connecting Road Routes</h2>
          </div>
          <Link href="/transfers" className="text-xs font-semibold text-navy hover:underline">
            All transfers &rarr;
          </Link>
        </div>

        {routes.length === 0 ? (
          <div className="bg-white rounded-2xl border border-line p-8 text-center text-xs text-muted shadow-xs">
            Details coming soon
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {routes.map(({ route, lowestPriceInr, priceIsDemo }) => (
              <article
                key={route.id}
                data-testid="transfer-route-card"
                className="bg-white rounded-2xl border border-line p-6 shadow-xs flex flex-col justify-between space-y-4"
              >
                <div>
                  <h3 className="text-lg font-bold text-navy">
                    {route.origin_name} &rarr; {route.destination_name}
                  </h3>
                  <div className="flex gap-4 text-xs font-mono text-muted mt-1">
                    {route.distance_km && <span>{route.distance_km} km</span>}
                    {route.typical_duration_minutes && (
                      <span>~{Math.round(route.typical_duration_minutes / 60)} hrs travel</span>
                    )}
                  </div>
                </div>
                <div className="pt-3 border-t border-line flex items-center justify-between">
                  <div>
                    {lowestPriceInr !== null ? (
                      <div>
                        <span className="text-xs text-muted">From </span>
                        <span className="text-lg font-bold text-navy">
                          &#8377;{lowestPriceInr.toLocaleString("en-IN")}
                        </span>
                        {priceIsDemo && (
                          <span className="ml-1.5 text-[10px] font-bold text-red">Sample</span>
                        )}
                      </div>
                    ) : (
                      <span className="text-xs text-muted font-mono">Ask for a quote</span>
                    )}
                  </div>
                  <Link href={`/transfers/book?route=${encodeURIComponent(route.slug || route.id)}`}>
                    <PillButton variant="primary" size="sm">
                      Reserve Transfer
                    </PillButton>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
