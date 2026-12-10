"use client";

import React, { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Expand } from "lucide-react";
import {
  formatGalleryCredit,
  GALLERY_HERO_SIZES,
  PHOTO_BLUR_DATA_URL,
  type GalleryPhotoItem
} from "../lib/photo-manifest";
import {
  getResponsivePhotoSrcSet,
  ResponsivePhoto
} from "./responsive-photo";

interface SwipeablePhotoGalleryProps {
  photos: GalleryPhotoItem[];
  title: string;
  testId?: string;
  emptyLabel?: string;
  priorityFirst?: boolean;
  onExpandIndex?: (index: number) => void;
}

export function SwipeablePhotoGallery({
  photos,
  title,
  testId = "swipeable-photo-gallery",
  emptyLabel = "Details coming soon",
  priorityFirst = true,
  onExpandIndex
}: SwipeablePhotoGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [slideDir, setSlideDir] = useState<"next" | "prev" | null>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const thumbStripRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktopMq = window.matchMedia("(min-width: 768px)");

    const update = () => {
      setPrefersReducedMotion(motionMq.matches);
      setIsDesktop(desktopMq.matches);
    };
    update();

    motionMq.addEventListener("change", update);
    desktopMq.addEventListener("change", update);
    return () => {
      motionMq.removeEventListener("change", update);
      desktopMq.removeEventListener("change", update);
    };
  }, []);

  const safeIndex = photos.length > 0 ? Math.min(activeIndex, photos.length - 1) : 0;

  // Preload next and previous gallery photos so slide transitions do not stall
  useEffect(() => {
    if (typeof window === "undefined" || photos.length <= 1) return;
    const neighborIndices = [
      (safeIndex + 1) % photos.length,
      (safeIndex - 1 + photos.length) % photos.length
    ];
    for (const idx of neighborIndices) {
      const target = photos[idx];
      if (!target?.src) continue;
      const preloader = new window.Image();
      const srcSet = getResponsivePhotoSrcSet(target.src);
      if (srcSet) {
        preloader.sizes = GALLERY_HERO_SIZES;
        preloader.srcset = srcSet;
      }
      preloader.src = target.src;
    }
  }, [photos, safeIndex]);

  if (photos.length === 0) {
    return (
      <div
        data-testid={testId}
        className="w-full h-64 sm:h-72 rounded-2xl bg-ground border border-line flex flex-col items-center justify-center p-6 text-center space-y-2"
      >
        <span className="text-[11px] uppercase tracking-widest text-muted font-mono font-semibold">
          {title}
        </span>
        <span className="text-xs text-muted">{emptyLabel}</span>
      </div>
    );
  }

  const activePhoto = photos[safeIndex]!;
  const hasMultiple = photos.length > 1;
  const creditText = formatGalleryCredit(activePhoto);

  const selectIndex = (nextIdx: number, direction: "next" | "prev") => {
    if (!hasMultiple) return;
    const wrapped = (nextIdx + photos.length) % photos.length;
    setSlideDir(direction);
    setActiveIndex(wrapped);
    const container = thumbStripRef.current;
    const child = container?.children.item(wrapped) as HTMLElement | null;
    if (child && typeof child.scrollIntoView === "function") {
      child.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (!hasMultiple) return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      selectIndex(safeIndex - 1, "prev");
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      selectIndex(safeIndex + 1, "next");
    }
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    const touch = e.changedTouches[0];
    touchStartRef.current = null;
    if (!start || !touch || !hasMultiple) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) {
        selectIndex(safeIndex + 1, "next");
      } else {
        selectIndex(safeIndex - 1, "prev");
      }
    }
  };

  const animClass =
    prefersReducedMotion || !slideDir
      ? ""
      : slideDir === "next"
        ? "gallery-slide-next"
        : "gallery-slide-prev";

  return (
    <figure
      aria-label={`${title} photo gallery`}
      aria-roledescription="carousel"
      data-testid={testId}
      data-reduced-motion={prefersReducedMotion ? "true" : "false"}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className="w-full space-y-2.5 outline-none focus-visible:ring-2 focus-visible:ring-blue rounded-2xl"
    >
      <div
        className="relative w-full aspect-[16/10] rounded-2xl overflow-hidden bg-ground border border-line shadow-xs select-none"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div key={`${activePhoto.id}-${safeIndex}`} className={`relative w-full h-full ${animClass}`}>
          <ResponsivePhoto
            src={activePhoto.src}
            alt={activePhoto.alt || activePhoto.title || `${title} photograph`}
            fill
            priority={priorityFirst && safeIndex === 0}
            placeholder="blur"
            blurDataURL={PHOTO_BLUR_DATA_URL}
            sizes={GALLERY_HERO_SIZES}
            className="object-cover"
          />
        </div>

        <span
          data-testid="gallery-counter"
          className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-full bg-navy text-white text-[11px] font-mono font-semibold shadow-xs"
        >
          {`${safeIndex + 1} / ${photos.length}`}
        </span>

        {activePhoto.isDestinationFallback && (
          <span
            data-testid="destination-photo-badge"
            className="absolute top-3 right-3 z-10 px-2.5 py-1 rounded-full bg-white text-navy border border-line text-[10px] font-mono font-semibold shadow-xs"
          >
            Destination photo
          </span>
        )}

        {onExpandIndex && (
          <button
            type="button"
            onClick={() => onExpandIndex(safeIndex)}
            aria-label={`Open photo ${safeIndex + 1} in lightbox`}
            className={`absolute ${activePhoto.isDestinationFallback ? "bottom-3 right-3" : "top-3 right-3"} z-10 inline-flex items-center justify-center w-8 h-8 rounded-full bg-navy text-white hover:bg-mid-blue transition-colors shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white`}
          >
            <Expand className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}

        {hasMultiple && (
          <>
            <button
              type="button"
              data-testid="gallery-prev"
              onClick={() => selectIndex(safeIndex - 1, "prev")}
              aria-label="Previous photo"
              className="absolute left-3 top-1/2 -translate-y-1/2 z-10 inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/95 text-navy border border-line shadow-xs hover:bg-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              data-testid="gallery-next"
              onClick={() => selectIndex(safeIndex + 1, "next")}
              aria-label="Next photo"
              className="absolute right-3 top-1/2 -translate-y-1/2 z-10 inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/95 text-navy border border-line shadow-xs hover:bg-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <div
              role="tablist"
              aria-label="Gallery slide indicators"
              data-testid="gallery-dots"
              className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-navy shadow-xs"
            >
              {photos.map((photo, idx) => (
                <button
                  key={photo.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === safeIndex}
                  aria-label={`View photo ${idx + 1} of ${photos.length}`}
                  onClick={() => selectIndex(idx, idx >= safeIndex ? "next" : "prev")}
                  className={`h-2 rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                    idx === safeIndex ? "w-5 bg-white" : "w-2 bg-white/55 hover:bg-white/85"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      <figcaption
        data-testid="gallery-credit"
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-2 px-1 text-[11px] text-muted h-12 sm:h-11 overflow-hidden"
      >
        <span className="font-medium text-ink truncate w-full sm:w-auto sm:max-w-[48%]">
          {activePhoto.title || activePhoto.caption || title}
        </span>
        {creditText && (
          <span className="font-mono text-[10px] text-muted truncate w-full sm:w-auto sm:max-w-[50%]">
            {creditText}
            {activePhoto.sourceUrl && (
              <>
                {" "}
                <a
                  href={activePhoto.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-navy"
                >
                  Source
                </a>
              </>
            )}
          </span>
        )}
      </figcaption>

      {isDesktop && hasMultiple && (
        <div
          ref={thumbStripRef}
          data-testid="gallery-thumbnails"
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
        >
          {photos.map((photo, idx) => (
            <button
              key={`thumb-${photo.id}`}
              type="button"
              aria-label={`Select photo ${idx + 1}: ${photo.title || title}`}
              aria-pressed={idx === safeIndex}
              onClick={() => selectIndex(idx, idx >= safeIndex ? "next" : "prev")}
              className={`relative shrink-0 w-16 h-12 rounded-lg overflow-hidden border transition-colors bg-ground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue ${
                idx === safeIndex ? "border-navy ring-2 ring-navy/40" : "border-line opacity-80 hover:opacity-100"
              }`}
            >
              <ResponsivePhoto
                src={photo.src}
                alt=""
                fill
                placeholder="blur"
                blurDataURL={PHOTO_BLUR_DATA_URL}
                sizes="120px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </figure>
  );
}
