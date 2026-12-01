"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Header, Breadcrumb, Footer } from "@letgetgo/ui";
import { DemoBanner } from "../../../../components/demo-banner";
import { ContextualWhatsApp } from "../../../../components/contextual-whatsapp";
import { getApprovedPhotoByPath } from "../../../../lib/photo-manifest";
import type { HotelProperty } from "@letgetgo/db";
import {
  ArrowLeft,
  X,
  ChevronLeft,
  ChevronRight
} from "lucide-react";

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

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (activeMediaIndex !== null && activeMediaIndex > 0) {
      setActiveMediaIndex(activeMediaIndex - 1);
    } else if (activeMediaIndex === 0) {
      setActiveMediaIndex(filteredMedia.length - 1);
    }
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (activeMediaIndex !== null && activeMediaIndex < filteredMedia.length - 1) {
      setActiveMediaIndex(activeMediaIndex + 1);
    } else {
      setActiveMediaIndex(0);
    }
  };

  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between selection:bg-navy selection:text-white w-full overflow-x-hidden font-poppins">
      <Header variant="inner" activePath="/stays" />

      {property.isDemo && (
        <DemoBanner itemType="stay media or availability" />
      )}

      {/* Breadcrumb row */}
      <div className="bg-white border-b border-line px-4 sm:px-6 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between text-xs text-muted">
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
            className="text-navy font-semibold hover:underline flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Property Details</span>
          </Link>
        </div>
      </div>

      <main className="w-full flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Gallery Title & Category Filter Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-line shadow-sm">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-navy">
              {property.name} &bull; Photo Gallery
            </h1>
            <p className="text-xs text-muted mt-1">
              {filteredMedia.length} photos &bull; Illustrative sample photos and placeholders
            </p>
          </div>

          {/* Category Filter Chips */}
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
                onClick={() => {
                  setSelectedCategory(cat.key);
                  setActiveMediaIndex(null);
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedCategory === cat.key
                    ? "bg-navy text-white shadow-sm"
                    : "bg-ground text-navy hover:bg-slate-200"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Photos Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredMedia.map((media, idx) => (
            <div
              key={media.id}
              onClick={() => setActiveMediaIndex(idx)}
              className="group relative h-64 bg-white rounded-2xl border border-line overflow-hidden shadow-sm hover:shadow-md transition-all cursor-pointer"
            >
              <Image
                src={media.url}
                alt={getApprovedPhotoByPath(media.url)?.alt || media.caption}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-300"
                sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 25vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy/80 via-transparent to-transparent opacity-90 group-hover:opacity-100 transition-opacity p-4 flex flex-col justify-end">
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-navy border border-white/30 text-white w-max mb-1 uppercase tracking-wider">
                  {media.category}
                </span>
                <p className="text-xs text-white font-medium line-clamp-2">
                  {media.caption}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Back Link CTA */}
        <div className="p-6 bg-white rounded-2xl border border-line text-center space-y-3 shadow-sm">
          <p className="text-sm font-bold text-navy">Ready to choose your room?</p>
          <p className="text-xs text-muted max-w-md mx-auto">
            Review room options, included amenities, and cancellation terms on the property details page.
          </p>
          <Link
            href={`/stays/${property.slug}`}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-navy text-white font-bold text-xs hover:bg-navy/90 shadow transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to {property.name}</span>
          </Link>
        </div>
      </main>

      {/* Lightbox Modal */}
      {activeMedia && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveMediaIndex(null)}
          className="fixed inset-0 z-[100] bg-navy/95 flex items-center justify-center p-4 sm:p-8"
        >
          {/* Close button */}
          <button
            type="button"
            onClick={() => setActiveMediaIndex(null)}
            aria-label="Close photo lightbox"
            className="absolute top-4 right-4 p-2 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 rounded-full transition-all"
          >
            <X className="w-6 h-6" />
          </button>

          {/* Navigation: Prev */}
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous photo"
            className="absolute left-4 p-3 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 rounded-full transition-all"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          {/* Center Content */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-4xl max-h-[85vh] flex flex-col items-center space-y-3"
          >
            <div className="relative w-[85vw] max-w-4xl h-[60vh] rounded-2xl overflow-hidden bg-black/40">
              <Image
                src={activeMedia.url}
                alt={activeMedia.caption}
                fill
                className="object-contain"
                sizes="85vw"
              />
            </div>
            <div className="text-center text-white space-y-1">
              <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-white/20 uppercase">
                {activeMedia.category}
              </span>
              <p className="text-sm font-semibold">{activeMedia.caption}</p>
              <p className="text-xs text-white/60">
                Photo {activeMediaIndex! + 1} of {filteredMedia.length} &bull; Labelled Sample Artwork
              </p>
            </div>
          </div>

          {/* Navigation: Next */}
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next photo"
            className="absolute right-4 p-3 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 rounded-full transition-all"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      )}

      <ContextualWhatsApp destinationName={property.destination} />
      <Footer />
    </div>
  );
}
