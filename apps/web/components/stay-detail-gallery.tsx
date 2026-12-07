"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ImageIcon } from "lucide-react";
import type { StayMedia } from "@letgetgo/db";
import { LabelledPlaceholder } from "./labelled-placeholder";
import {
  getApprovedPhotoByPath,
  getPhotoAttribution
} from "../lib/photo-manifest";

interface StayDetailGalleryProps {
  slug: string;
  propertyName: string;
  media: StayMedia[];
  isDemo: boolean;
}

export function StayDetailGallery({
  slug,
  propertyName,
  media,
  isDemo
}: StayDetailGalleryProps) {
  const safeMedia: StayMedia[] =
    media.length > 0
      ? media
      : [
          {
            id: `${slug}-fallback`,
            url: "/images/placeholders/stay-grounds.svg",
            caption: `${propertyName} — photo coming soon`,
            category: "grounds",
            isPlaceholder: true
          }
        ];

  const [activeIndex, setActiveIndex] = useState(0);
  const thumbListRef = useRef<HTMLDivElement>(null);

  const boundedIndex = Math.min(activeIndex, safeMedia.length - 1);
  const activeItem = safeMedia[boundedIndex]!;
  const activeManifest = getApprovedPhotoByPath(activeItem.url);
  const activeCredit = getPhotoAttribution(activeManifest);
  const activeAlt =
    activeManifest?.alt || activeItem.caption || `${propertyName} photo`;

  const scrollThumbIntoView = (idx: number) => {
    const container = thumbListRef.current;
    if (!container) return;
    const child = container.children.item(idx) as HTMLElement | null;
    if (child && typeof child.scrollIntoView === "function") {
      child.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    }
  };

  const selectIndex = (nextIdx: number) => {
    const wrapped = (nextIdx + safeMedia.length) % safeMedia.length;
    setActiveIndex(wrapped);
    scrollThumbIntoView(wrapped);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      selectIndex(boundedIndex - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      selectIndex(boundedIndex + 1);
    }
  };

  return (
    <section
      aria-label={`${propertyName} photo gallery`}
      data-testid="stay-detail-gallery"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className="bg-white rounded-2xl border border-line p-4 sm:p-5 space-y-3 shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-blue"
    >
      {/* Featured primary photo (matches legacy .room_gallery .feature) */}
      <div className="relative w-full h-64 sm:h-96 lg:h-[430px] rounded-xl overflow-hidden bg-ground">
        <LabelledPlaceholder
          key={activeItem.id}
          title={propertyName}
          category={activeItem.category}
          src={activeItem.url}
          alt={activeAlt}
          isDemo={isDemo}
          caption={
            activeItem.url.includes("/photos/")
              ? activeItem.caption || "Illustrative photo"
              : activeItem.caption
          }
          aspect="h-full"
          priority
          sizes="(max-width: 767px) 360px, (max-width: 1023px) 640px, 720px"
        />

        {activeCredit && (
          <div className="absolute bottom-3 left-3 z-20 px-2.5 py-1 rounded bg-white/90 text-navy text-[10px] font-medium border border-line shadow-xs">
            Photo: {activeCredit}
          </div>
        )}

        <Link
          href={`/stays/${slug}/photos`}
          className="absolute bottom-3 right-3 z-20 px-3.5 py-2 rounded-full bg-navy/95 hover:bg-navy text-white text-xs font-semibold flex items-center gap-1.5 shadow-md transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
          <span>View all photos ({safeMedia.length})</span>
        </Link>
      </div>

      {/* Thumbnail strip + prev/next controls (matches legacy .gallery-wrapper + .controls) */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => selectIndex(boundedIndex - 1)}
          aria-label="Previous gallery photo"
          className="w-9 h-9 rounded-full border border-line bg-white hover:bg-ground text-navy flex items-center justify-center shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blue"
        >
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
        </button>

        <div
          ref={thumbListRef}
          role="listbox"
          aria-label="Gallery thumbnails"
          className="flex-1 flex items-center gap-2.5 overflow-x-auto py-1 scroll-smooth"
        >
          {safeMedia.map((item, idx) => {
            const manifest = getApprovedPhotoByPath(item.url);
            const isSelected = idx === boundedIndex;
            return (
              <button
                key={item.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                aria-label={`Show photo ${idx + 1} of ${safeMedia.length}: ${
                  manifest?.alt || item.caption
                }`}
                data-testid={`gallery-thumb-${idx}`}
                onClick={() => selectIndex(idx)}
                className={`relative shrink-0 w-24 sm:w-28 h-16 sm:h-20 rounded-lg overflow-hidden border transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-blue ${
                  isSelected
                    ? "ring-2 ring-navy border-navy opacity-100"
                    : "border-line opacity-75 hover:opacity-100"
                }`}
              >
                <LabelledPlaceholder
                  title={`${propertyName} thumbnail ${idx + 1}`}
                  category={item.category}
                  src={item.url}
                  alt={manifest?.alt || item.caption}
                  isDemo={isDemo}
                  aspect="h-full"
                  sizes="120px"
                />
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => selectIndex(boundedIndex + 1)}
          aria-label="Next gallery photo"
          className="w-9 h-9 rounded-full border border-line bg-white hover:bg-ground text-navy flex items-center justify-center shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blue"
        >
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
