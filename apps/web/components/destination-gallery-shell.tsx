"use client";

import React, { useState } from "react";
import { BookOpen, ImageIcon } from "lucide-react";
import { SwipeablePhotoGallery } from "./photo-gallery";
import type { GalleryPhotoItem } from "../lib/photo-manifest";
import {
  PhotoGalleryGridSection,
  PhotoGalleryLightboxModal
} from "./photo-gallery-section";

interface DestinationHeroGalleryProps {
  destinationName: string;
  photos: GalleryPhotoItem[];
}

export function DestinationHeroGallery({
  destinationName,
  photos
}: DestinationHeroGalleryProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  return (
    <>
      <SwipeablePhotoGallery
        photos={photos}
        title={destinationName}
        testId="destination-hero-gallery"
        onExpandIndex={setLightboxIndex}
      />
      <PhotoGalleryLightboxModal
        photos={photos}
        title={destinationName}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onSelectIndex={setLightboxIndex}
      />
    </>
  );
}

interface DestinationGuideTabsProps {
  destinationName: string;
  photos: GalleryPhotoItem[];
  children: React.ReactNode;
}

export function DestinationGuideTabs({
  destinationName,
  photos,
  children
}: DestinationGuideTabsProps) {
  const [activeTab, setActiveTab] = useState<"guide" | "photos">("guide");

  return (
    <div className="space-y-8">
      <div className="bg-white border-b border-line px-4 sm:px-6 md:px-12">
        <div
          role="tablist"
          aria-label={`${destinationName} sections`}
          className="max-w-7xl mx-auto flex items-center gap-2 py-2.5 overflow-x-auto no-scrollbar"
        >
          <button
            type="button"
            role="tab"
            id="dest-tab-guide"
            aria-selected={activeTab === "guide"}
            onClick={() => setActiveTab("guide")}
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold border transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue ${
              activeTab === "guide"
                ? "bg-navy text-white border-navy"
                : "bg-ground text-navy border-line hover:bg-white"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Overview &amp; Guide</span>
          </button>

          <button
            type="button"
            role="tab"
            id="dest-tab-photos"
            data-testid="destination-tab-photos"
            aria-selected={activeTab === "photos"}
            onClick={() => setActiveTab("photos")}
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold border transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue ${
              activeTab === "photos"
                ? "bg-navy text-white border-navy"
                : "bg-ground text-navy border-line hover:bg-white"
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Photos ({photos.length})</span>
          </button>
        </div>
      </div>

      {activeTab === "guide" ? (
        children
      ) : (
        <PhotoGalleryGridSection photos={photos} title={destinationName} />
      )}
    </div>
  );
}
