"use client";

import React from "react";
import Link from "next/link";
import type { HotelProperty } from "@letgetgo/db";
import { LabelledPlaceholder } from "./labelled-placeholder";
import { getApprovedPhotoByPath } from "../lib/photo-manifest";
import { CheckCircle2, MapPin } from "lucide-react";

export interface StaysResultCardProps {
  property: HotelProperty;
  nights: number;
  isSelected: boolean;
  queryString: string;
  onSelect: () => void;
}

export function StaysResultCard({
  property,
  nights,
  isSelected,
  queryString,
  onSelect
}: StaysResultCardProps) {
  const detailHref = `/stays/${property.slug}${queryString ? `?${queryString}` : ""}`;
  const bookHref = `/stays/${property.slug}/book${queryString ? `?${queryString}` : ""}`;
  const totalStayInr = property.startingPriceInr * nights;
  const hasRealReviews = property.hasReviews && property.reviewCount > 0;

  return (
    <article
      data-testid="stay-card"
      onClick={onSelect}
      className={`bg-white rounded-md border transition-colors cursor-pointer p-4 flex flex-col sm:flex-row gap-4 shadow-xs ${
        isSelected ? "border-navy ring-1 ring-navy/20" : "border-line hover:border-navy/50"
      }`}
    >
      {/* Left: Image with Property Type Badge */}
      <div className="relative w-full sm:w-52 h-44 sm:h-auto rounded-md overflow-hidden shrink-0">
        <LabelledPlaceholder
          title={property.name}
          category={property.propertyType}
          src={property.heroImage}
          isDemo={property.isDemo}
          caption={property.heroImage?.includes("/photos/") ? "Illustrative photo" : undefined}
          alt={getApprovedPhotoByPath(property.heroImage)?.alt || property.name}
          aspect="h-full min-h-[168px]"
          sizes="(max-width: 640px) 100vw, 208px"
        />
      </div>

      {/* Middle: Name, Area, Amenities */}
      <div className="flex-1 flex flex-col justify-between gap-3 min-w-0">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-navy bg-ground px-2 py-0.5 rounded-sm">
              {property.propertyType}
            </span>
            <span className="text-xs text-muted flex items-center gap-1 min-w-0 truncate">
              <MapPin className="w-3.5 h-3.5 text-red shrink-0" aria-hidden="true" />
              <span className="truncate">{`${property.area}, ${property.destination}`}</span>
            </span>
          </div>

          <h2 className="text-base sm:text-lg font-bold text-navy leading-snug">
            {property.name}
          </h2>

          <p className="text-xs text-ink/75 line-clamp-2">{property.tagline}</p>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-[11px] text-ink/85">
            {property.amenities.slice(0, 3).map((amenity) => (
              <span key={amenity} className="inline-flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-navy shrink-0" aria-hidden="true" />
                <span>{amenity}</span>
              </span>
            ))}
            {property.amenities.length > 3 && (
              <span className="font-semibold text-navy">
                {`+ ${property.amenities.length - 3} More`}
              </span>
            )}
          </div>
        </div>

        {/* Review status: never show rating box or stars unless real review rows exist */}
        <div className="text-xs pt-2 border-t border-line/70 flex flex-wrap items-center justify-between gap-2">
          {hasRealReviews ? (
            <div className="flex items-center gap-2">
              {typeof property.ratingScore === "number" && (
                <span className="px-2 py-0.5 rounded-sm bg-navy text-white font-bold font-mono">
                  {property.ratingScore.toFixed(1)}
                </span>
              )}
              <span className="text-muted">
                {`${property.reviewCount} ${property.reviewCount === 1 ? "review" : "reviews"}`}
              </span>
            </div>
          ) : (
            <span className="text-muted font-medium">No reviews yet</span>
          )}
        </div>
      </div>

      {/* Right: Nightly INR Price (Sample in demo) + Details & Book buttons */}
      <div
        className="sm:w-44 shrink-0 pt-3 sm:pt-0 sm:pl-4 border-t sm:border-t-0 sm:border-l border-line flex sm:flex-col items-center sm:items-end justify-between gap-2"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sm:text-right">
          <div className="flex items-baseline sm:justify-end gap-1.5">
            <span className="text-xl font-extrabold text-red font-mono">
              ₹{property.startingPriceInr.toLocaleString("en-IN")}
            </span>
            {property.isDemo && (
              <span className="text-[10px] font-mono bg-navy text-white px-1.5 py-0.5 rounded">
                Sample
              </span>
            )}
          </div>
          <span className="text-[11px] text-muted block">per night</span>
          {nights > 1 && (
            <span className="text-[11px] text-ink/80 block mt-0.5 font-mono">
              {`₹${totalStayInr.toLocaleString("en-IN")} / ${nights} nights`}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 sm:w-full">
          <Link
            href={detailHref}
            className="flex-1 inline-flex items-center justify-center rounded-full border border-navy bg-white px-3.5 py-2 text-xs font-semibold text-navy hover:bg-ground transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
          >
            Details
          </Link>
          <Link
            href={bookHref}
            className="flex-1 inline-flex items-center justify-center rounded-full bg-gradient-brand px-4 py-2 text-xs font-bold text-white hover:opacity-95 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
          >
            Book
          </Link>
        </div>
      </div>
    </article>
  );
}
