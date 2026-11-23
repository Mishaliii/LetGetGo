"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface DeckCardItem {
  id: string;
  title: string;
  priceText: string;
  description: string;
  category: string;
  imageUrl?: string;
  targetUrl: string;
  isDemo?: boolean;
}

interface LandingSectionDeckProps {
  title: string;
  chips: string[];
  cards: DeckCardItem[];
  viewMoreUrl: string;
}

export function LandingSectionDeck({
  title,
  chips,
  cards,
  viewMoreUrl
}: LandingSectionDeckProps) {
  const [activeChip, setActiveChip] = useState<string>(chips[0] || "");

  // Filter cards by category if matches chip, else show all
  const filteredCards = cards.filter(
    (card) => !activeChip || card.category.toLowerCase() === activeChip.toLowerCase()
  );

  const displayCards = filteredCards.length > 0 ? filteredCards : cards;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10 w-full">
      {/* Header Row: Title on Left, Chips + View More + Arrows on Right */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-line pb-4 mb-6">
        <h2 className="text-xl sm:text-2xl font-bold text-navy shrink-0">
          {title}
        </h2>

        <div className="flex flex-wrap items-center gap-2 sm:gap-4">
          {/* Category Chips */}
          <div className="flex flex-wrap items-center gap-1.5">
            {chips.map((chip) => {
              const isActive = activeChip.toLowerCase() === chip.toLowerCase();
              return (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setActiveChip(chip)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-all cursor-pointer ${
                    isActive
                      ? "bg-navy text-white shadow-2xs"
                      : "bg-white text-ink/80 border border-line hover:border-navy"
                  }`}
                >
                  {chip}
                </button>
              );
            })}
          </div>

          {/* View More Link */}
          <Link
            href={viewMoreUrl}
            className="text-xs font-semibold text-navy hover:text-red transition-colors whitespace-nowrap ml-1"
          >
            View more &rarr;
          </Link>

          {/* Prev / Next Buttons */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              className="w-6 h-6 rounded-full border border-line bg-white flex items-center justify-center text-muted hover:text-navy hover:border-navy transition-colors"
              aria-label="Previous items"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              className="w-6 h-6 rounded-full border border-line bg-white flex items-center justify-center text-muted hover:text-navy hover:border-navy transition-colors"
              aria-label="Next items"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* 4 Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {displayCards.slice(0, 4).map((card) => (
          <div
            key={card.id}
            className="bg-white rounded-2xl border border-line overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
          >
            {/* Image Thumbnail / Placeholder */}
            <div className="w-full aspect-4/3 bg-ground relative flex items-center justify-center overflow-hidden border-b border-line">
              <div className="text-center p-4">
                <span className="text-[11px] font-bold text-navy/60 uppercase tracking-widest block">
                  {card.title}
                </span>
                <span className="text-[9px] text-muted block mt-1">
                  TODO(content): Kerala photography
                </span>
              </div>
              {card.isDemo && (
                <span className="absolute top-2.5 right-2.5 bg-navy/80 text-white text-[9px] font-mono px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Sample
                </span>
              )}
            </div>

            {/* Card Body */}
            <div className="p-4 sm:p-5 flex flex-col flex-1 justify-between space-y-3">
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-sm sm:text-base font-bold text-red truncate">
                    {card.title}
                  </h3>
                  <span className="text-xs sm:text-sm font-bold text-navy font-mono shrink-0">
                    {card.priceText}
                  </span>
                </div>
                <p className="text-xs text-muted line-clamp-1 mt-1">
                  {card.description}
                </p>
              </div>

              <div>
                <Link
                  href={card.targetUrl}
                  className="inline-block border border-line rounded-full px-4 py-1.5 text-xs font-semibold text-navy hover:bg-navy hover:text-white transition-colors"
                >
                  Book now
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
