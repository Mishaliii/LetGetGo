"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Header, CategoryPills, Breadcrumb, Footer } from "@letgetgo/ui";
import { DemoBanner } from "../../../../components/demo-banner";
import { ContextualWhatsApp } from "../../../../components/contextual-whatsapp";
import {
  getApprovedPhotoByPath,
  getPhotoAttribution,
  PHOTO_BLUR_DATA_URL
} from "../../../../lib/photo-manifest";
import type { HotelProperty } from "@letgetgo/db";
import { ArrowLeft, X, ChevronLeft, ChevronRight } from "lucide-react";

interface PhotosClientProps {
  property: HotelProperty;
}

export function PhotosClient({ property }: PhotosClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [activeMediaIndex, setActiveMediaIndex] = useState<number | null>(null);

  const mediaList = property.media;
  const filteredMedia =
    selectedCategory === "all"
      ? mediaList
      : mediaList.filter((m) => m.category === selectedCategory);

  const activeMedia =
    activeMediaIndex !== null ? filteredMedia[activeMediaIndex] : null;

  const goToPrev = useCallback(() => {
    if (filteredMedia.length === 0) return;
    setActiveMediaIndex((prev) => {
      if (prev === null) return 0;
      return prev > 0 ? prev - 1 : filteredMedia.length - 1;
    });
  }, [filteredMedia.length]);

  const goToNext = useCallback(() => {
    if (filteredMedia.length === 0) return;
    setActiveMediaIndex((prev) => {
      if (prev === null) return 0;
      return prev < filteredMedia.length - 1 ? prev + 1 : 0;
    });
  }, [filteredMedia.length]);

  useEffect(() => {
    if (activeMediaIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveMediaIndex(null);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goToPrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goToNext();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [activeMediaIndex, goToPrev, goToNext]);

  const activeManifest = getApprovedPhotoByPath(activeMedia?.url);
  const activeCredit = getPhotoAttribution(activeManifest);

  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between selection:bg-navy selection:text-white w-full overflow-x-hidden font-poppins">
      <Header variant="inner" activePath="/stays" />
      <CategoryPills activeCategory="hotels" />

      {property.isDemo && (
        <DemoBanner itemType="stay media or availability" />
      )}

      {/* Breadcrumb row */}
      <div className="bg-white border-b border-line px-4 sm:px-6 lg:px-10 py-3">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-muted">
          <Breadcrumb
            items={[
              { label: "Home", href: "/" },
              { label: "Stays", href: "/stays" },
              { label: property.name, href: `/stays/${property.slug}` },
              { label: "Photo Gallery" }
            ]}
          />
          <Link
            href={`/stays/${property.slug}`}
            className="text-navy font-semibold hover:underline inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to {property.name}</span>
          </Link>
        </div>
      </div>

      <main className="w-full flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-8 space-y-6">
        {/* Gallery Title & Category Filter Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-line shadow-xs">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-navy">
              {property.name} &bull; Photo Gallery
            </h1>
            <p className="text-xs text-muted mt-1">
              {filteredMedia.length} {filteredMedia.length === 1 ? "photo" : "photos"} &bull;{" "}
              {property.isDemo
                ? "Illustrative sample photos and placeholders"
                : "Verified property photos"}
            </p>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
            {[
              { key: "all", label: "All Photos" },
              { key: "exterior", label: "Exterior" },
              { key: "room", label: "Rooms" },
              { key: "dining", label: "Dining" },
              { key: "grounds", label: "Grounds" }
            ].map((cat) => (
              <button
                key={cat.key}
                type="button"
                aria-pressed={selectedCategory === cat.key}
                onClick={() => {
                  setSelectedCategory(cat.key);
                  setActiveMediaIndex(null);
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  selectedCategory === cat.key
                    ? "bg-navy text-white"
                    : "bg-ground text-navy hover:bg-line"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Accessible Photos Grid */}
        {filteredMedia.length === 0 ? (
          <div className="bg-white rounded-2xl border border-line p-8 text-center space-y-3 shadow-xs">
            <p className="text-sm font-bold text-navy">No photos in this category.</p>
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className="px-4 py-2 rounded-full bg-navy text-white text-xs font-semibold cursor-pointer"
            >
              Show all photos
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredMedia.map((media, idx) => {
              const manifest = getApprovedPhotoByPath(media.url);
              const credit = getPhotoAttribution(manifest);
              const altText = manifest?.alt || media.caption || property.name;
              return (
                <button
                  key={media.id}
                  type="button"
                  data-testid={`gallery-grid-item-${idx}`}
                  onClick={() => setActiveMediaIndex(idx)}
                  aria-label={`Open photo ${idx + 1}: ${altText}`}
                  className="group relative h-64 w-full text-left bg-ground rounded-2xl border border-line overflow-hidden shadow-xs hover:shadow-md transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-blue"
                >
                  <Image
                    src={media.url}
                    alt={altText}
                    fill
                    unoptimized={media.url.endsWith(".svg")}
                    placeholder="blur"
                    blurDataURL={PHOTO_BLUR_DATA_URL}
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                    sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 25vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy/85 via-transparent to-transparent p-4 flex flex-col justify-end">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-navy border border-white/30 text-white w-max mb-1 uppercase tracking-wider">
                      {media.category}
                    </span>
                    <p className="text-xs text-white font-medium line-clamp-2">
                      {media.caption}
                    </p>
                    {credit && (
                      <p className="text-[10px] text-white/80 mt-0.5 truncate">
                        Photo: {credit}
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Back Link CTA */}
        <div className="p-6 bg-white rounded-2xl border border-line text-center space-y-3 shadow-xs">
          <p className="text-sm font-bold text-navy">Ready to choose your room?</p>
          <p className="text-xs text-muted max-w-md mx-auto">
            Review room options, included amenities, and cancellation terms on the property details page.
          </p>
          <Link
            href={`/stays/${property.slug}?tab=rooms`}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-navy text-white font-semibold text-xs hover:opacity-95 shadow-xs transition-opacity"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Return to {property.name}</span>
          </Link>
        </div>
      </main>

      {/* Keyboard-Accessible Lightbox Modal */}
      {activeMedia && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${property.name} photo viewer`}
          data-testid="photo-lightbox"
          onClick={() => setActiveMediaIndex(null)}
          className="fixed inset-0 z-[100] bg-navy/95 flex items-center justify-center p-4 sm:p-8"
        >
          <button
            type="button"
            onClick={() => setActiveMediaIndex(null)}
            aria-label="Close photo lightbox"
            className="absolute top-4 right-4 p-2 text-white/90 hover:text-white bg-white/15 hover:bg-white/25 rounded-full transition-colors cursor-pointer"
          >
            <X className="w-6 h-6" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goToPrev();
            }}
            aria-label="Previous photo"
            className="absolute left-3 sm:left-6 p-3 text-white/90 hover:text-white bg-white/15 hover:bg-white/25 rounded-full transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-6 h-6" aria-hidden="true" />
          </button>

          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-4xl max-h-[85vh] flex flex-col items-center space-y-3"
          >
            <div className="relative w-[82vw] max-w-4xl h-[58vh] rounded-2xl overflow-hidden bg-navy">
              <Image
                src={activeMedia.url}
                alt={activeManifest?.alt || activeMedia.caption || property.name}
                fill
                unoptimized={activeMedia.url.endsWith(".svg")}
                placeholder="blur"
                blurDataURL={PHOTO_BLUR_DATA_URL}
                className="object-contain"
                sizes="(max-width: 767px) 360px, 720px"
              />
            </div>
            <div className="text-center text-white space-y-1">
              <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-white/20 uppercase">
                {activeMedia.category}
              </span>
              <p className="text-sm font-semibold">{activeMedia.caption}</p>
              {activeCredit && (
                <p className="text-[11px] text-white/80">Photo: {activeCredit}</p>
              )}
              <p className="text-xs text-white/75">
                Photo {activeMediaIndex! + 1} of {filteredMedia.length} &bull; Use ArrowLeft, ArrowRight, or Escape
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goToNext();
            }}
            aria-label="Next photo"
            className="absolute right-3 sm:right-6 p-3 text-white/90 hover:text-white bg-white/15 hover:bg-white/25 rounded-full transition-colors cursor-pointer"
          >
            <ChevronRight className="w-6 h-6" aria-hidden="true" />
          </button>
        </div>
      )}

      <ContextualWhatsApp destinationName={property.destination} />
      <Footer />
    </div>
  );
}
