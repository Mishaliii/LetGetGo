"use client";

import React, { useState } from "react";
import { ResponsivePhoto } from "./responsive-photo";
import {
  getApprovedPhotoByPath,
  getPhotoAttribution,
  PHOTO_BLUR_DATA_URL
} from "../lib/photo-manifest";

interface LabelledPlaceholderProps {
  title: string;
  category?: string;
  isDemo?: boolean;
  src?: string | null;
  aspect?: string; // e.g. "aspect-4/3", "h-full", etc.
  className?: string;
  sizes?: string;
  priority?: boolean;
  caption?: string | null;
  alt?: string;
}

export function LabelledPlaceholder({
  title,
  category,
  isDemo = true,
  src,
  aspect = "aspect-[4/3]",
  className = "",
  sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 320px",
  priority = false,
  caption,
  alt
}: LabelledPlaceholderProps) {
  const [erroredSrc, setErroredSrc] = useState<string | null>(null);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);

  const imageError = Boolean(src && erroredSrc === src);
  const isLoaded = Boolean(src && loadedSrc === src);

  // If a valid image URL is provided (not an SVG placeholder or demo URL) and has not errored:
  const hasRealPhoto = Boolean(
    src &&
    !imageError &&
    !src.includes("/images/placeholders/") &&
    !src.includes("placeholder")
  );

  const containerStyle: React.CSSProperties =
    aspect === "aspect-[4/3]" || aspect === "aspect-4/3"
      ? { aspectRatio: "4 / 3" }
      : aspect === "aspect-video" || aspect === "aspect-[16/9]"
      ? { aspectRatio: "16 / 9" }
      : {};

  const manifestMeta = getApprovedPhotoByPath(src);
  const resolvedAlt = alt || manifestMeta?.alt || title;
  const resolvedAttribution = getPhotoAttribution(manifestMeta);
  const resolvedCaption =
    caption !== undefined
      ? caption
      : isDemo
      ? "Illustrative photo"
      : null;

  if (hasRealPhoto && src) {
    return (
      <div
        style={containerStyle}
        className={`relative w-full overflow-hidden bg-skeleton flex flex-col ${aspect} ${className}`}
      >
        <div className="relative flex-1 min-h-[108px] w-full bg-skeleton">
          {!isLoaded && (
            <div
              data-testid="photo-skeleton"
              aria-hidden="true"
              className="absolute inset-0 z-[5] bg-skeleton motion-safe:animate-pulse"
            />
          )}
          <ResponsivePhoto
            src={src}
            alt={resolvedAlt}
            fill
            priority={priority}
            loading={priority ? undefined : "eager"}
            sizes={sizes}
            placeholder="blur"
            blurDataURL={PHOTO_BLUR_DATA_URL}
            className="object-cover"
            onLoad={() => setLoadedSrc(src)}
            onError={() => setErroredSrc(src)}
          />
          {(category || isDemo) && (
            <div className="absolute top-2 inset-x-2 z-10 flex items-start justify-between gap-1.5 pointer-events-none">
              {category ? (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-navy text-white shadow-xs min-w-0 truncate max-w-[68%]">
                  {category}
                </span>
              ) : (
                <span />
              )}
              {isDemo && (
                <span className="bg-navy text-white text-[9px] font-mono px-2 py-0.5 rounded-full uppercase tracking-wider shrink-0">
                  Sample
                </span>
              )}
            </div>
          )}
        </div>
        {(resolvedCaption || resolvedAttribution) && (
          <div className="bg-navy text-white px-2.5 py-1 text-[10px] font-medium shrink-0 leading-tight flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 min-w-0">
            <span className="truncate">{resolvedCaption || ""}</span>
            {resolvedAttribution && (
              <span
                data-testid="photo-attribution"
                className="text-white/85 text-[9px] leading-tight shrink-0"
                title={`Photo: ${resolvedAttribution}`}
              >
                Photo: {resolvedAttribution}
              </span>
            )}
          </div>
        )}
      </div>
    );
  }

  // Consistent labelled placeholder component matching packages with zero badge overlap
  return (
    <div
      style={containerStyle}
      className={`relative w-full overflow-hidden bg-ground flex flex-col justify-between p-2.5 text-center border-b border-line select-none ${aspect} ${className}`}
    >
      <div className="flex items-start justify-between gap-1.5 w-full shrink-0">
        {category ? (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-navy text-white shadow-xs min-w-0 truncate max-w-[68%]">
            {category}
          </span>
        ) : (
          <span />
        )}
        {isDemo && (
          <span className="bg-navy text-white text-[9px] font-mono px-2 py-0.5 rounded-full uppercase tracking-wider shrink-0">
            Sample
          </span>
        )}
      </div>
      <div className="space-y-1 my-auto py-1 px-1">
        <span className="text-[11px] font-bold text-navy/70 uppercase tracking-widest block line-clamp-1">
          {title}
        </span>
        {/* TODO(content): Kerala photography */}
        <span className="text-[10px] text-muted block">
          Photo coming soon
        </span>
      </div>
      <div className="h-2 shrink-0" aria-hidden="true" />
    </div>
  );
}
