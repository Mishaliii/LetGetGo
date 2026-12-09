"use client";

import React, { useEffect, useState } from "react";
import { ImageIcon, ChevronLeft, ChevronRight, X } from "lucide-react";
import { ResponsivePhoto } from "./responsive-photo";
import {
  formatGalleryCredit,
  GALLERY_HERO_SIZES,
  PHOTO_BLUR_DATA_URL,
  type GalleryPhotoItem
} from "../lib/photo-manifest";

interface PhotoGalleryLightboxModalProps {
  photos: GalleryPhotoItem[];
  title: string;
  activeIndex: number | null;
  onClose: () => void;
  onSelectIndex: (nextIndex: number) => void;
}

export function PhotoGalleryLightboxModal({
  photos,
  title,
  activeIndex,
  onClose,
  onSelectIndex
}: PhotoGalleryLightboxModalProps) {
  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowLeft" && photos.length > 1) {
        onSelectIndex((activeIndex - 1 + photos.length) % photos.length);
      } else if (e.key === "ArrowRight" && photos.length > 1) {
        onSelectIndex((activeIndex + 1) % photos.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, onClose, onSelectIndex, photos.length]);

  if (activeIndex === null || !photos[activeIndex]) return null;
  const active = photos[activeIndex];
  const credit = formatGalleryCredit(active);
  const hasMultiple = photos.length > 1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${title} photo lightbox`}
      data-testid="gallery-lightbox"
      className="fixed inset-0 z-50 bg-ink flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl bg-white rounded-2xl border border-line shadow-lg overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-line bg-white">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-xs font-mono font-bold text-navy shrink-0">
              {`${activeIndex + 1} / ${photos.length}`}
            </span>
            <span className="text-sm font-semibold text-navy truncate">
              {active.title || active.caption || title}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close photo lightbox"
            data-testid="lightbox-close"
            className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-line bg-ground text-navy hover:bg-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="relative w-full h-[52vh] min-h-[260px] max-h-[540px] bg-ground">
          <ResponsivePhoto
            src={active.src}
            alt={active.alt || active.title || `${title} photograph`}
            fill
            placeholder="blur"
            blurDataURL={PHOTO_BLUR_DATA_URL}
            sizes={GALLERY_HERO_SIZES}
            className="object-contain"
          />

          {hasMultiple && (
            <>
              <button
                type="button"
                aria-label="Previous lightbox photo"
                data-testid="lightbox-prev"
                onClick={() => onSelectIndex((activeIndex - 1 + photos.length) % photos.length)}
                className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/95 text-navy border border-line shadow-xs hover:bg-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
              >
                <ChevronLeft className="w-5 h-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Next lightbox photo"
                data-testid="lightbox-next"
                onClick={() => onSelectIndex((activeIndex + 1) % photos.length)}
                className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/95 text-navy border border-line shadow-xs hover:bg-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
              >
                <ChevronRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </>
          )}
        </div>

        <div className="px-4 py-3 border-t border-line bg-white flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
          <span>{active.caption || title}</span>
          {credit && (
            <span className="font-mono text-[11px]">
              {credit}
              {active.sourceUrl && (
                <>
                  {" "}
                  <a
                    href={active.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline text-navy"
                  >
                    Source
                  </a>
                </>
              )}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

interface PhotoGalleryGridSectionProps {
  photos: GalleryPhotoItem[];
  title: string;
}

export function PhotoGalleryGridSection({
  photos,
  title
}: PhotoGalleryGridSectionProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  return (
    <section
      id="photos-tab"
      data-testid="section-gallery"
      className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 space-y-5"
    >
      <div className="border-b border-line pb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ImageIcon className="w-5 h-5 text-navy" aria-hidden="true" />
          <h2 className="text-2xl font-bold text-navy">Photos</h2>
          <span className="text-xs font-mono text-muted bg-ground px-2 py-0.5 rounded-full border border-line">
            {photos.length}
          </span>
        </div>
        <span className="text-xs text-muted">Click any photo to view full size</span>
      </div>

      {photos.length === 0 ? (
        <div className="bg-white rounded-2xl border border-line p-8 text-center text-xs text-muted shadow-xs">
          Details coming soon
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {photos.map((photo, index) => {
            const credit = formatGalleryCredit(photo);
            return (
              <figure
                key={`grid-${photo.id}`}
                className="bg-white rounded-2xl border border-line overflow-hidden shadow-xs flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => setLightboxIndex(index)}
                  aria-label={`Open ${photo.title || photo.caption || title} photo ${index + 1} in lightbox`}
                  data-testid={`gallery-grid-item-${index}`}
                  className="relative h-52 w-full bg-ground text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue group"
                >
                  <ResponsivePhoto
                    src={photo.src}
                    alt={photo.alt || photo.title || `${title} photograph`}
                    fill
                    placeholder="blur"
                    blurDataURL={PHOTO_BLUR_DATA_URL}
                    sizes="(max-width: 767px) 360px, (max-width: 1023px) 360px, 420px"
                    className="object-cover transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none group-hover:scale-[1.03]"
                  />
                </button>
                <figcaption className="px-4 py-2.5 text-xs text-ink flex items-center justify-between gap-2 border-t border-line">
                  <span className="truncate font-medium">
                    {photo.title || photo.caption || title}
                  </span>
                  {credit && (
                    <span className="text-[10px] text-muted shrink-0 truncate max-w-[55%]">
                      {credit}
                    </span>
                  )}
                </figcaption>
              </figure>
            );
          })}
        </div>
      )}

      <PhotoGalleryLightboxModal
        photos={photos}
        title={title}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onSelectIndex={setLightboxIndex}
      />
    </section>
  );
}
