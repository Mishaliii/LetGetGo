import React from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Tag } from "lucide-react";

export interface OfferItem {
  id: string;
  title: string;
  subtitle: string;
  badgeText: string;
  targetUrl: string;
}

interface LandingOffersCarouselProps {
  offers?: OfferItem[];
}

export function LandingOffersCarousel({ offers = [] }: LandingOffersCarouselProps) {
  // Hide section completely when no active offers exist (AGENTS.md §0b.3)
  if (!offers || offers.length === 0) {
    return null;
  }

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg sm:text-xl font-bold text-red">
          Check Out Your Offers
        </h2>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            className="w-7 h-7 rounded-full border border-line bg-white flex items-center justify-center text-muted hover:text-navy hover:border-navy transition-colors"
            aria-label="Previous offers"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            className="w-7 h-7 rounded-full border border-line bg-white flex items-center justify-center text-muted hover:text-navy hover:border-navy transition-colors"
            aria-label="Next offers"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {offers.map((offer) => (
          <Link
            key={offer.id}
            href={offer.targetUrl}
            className="group block relative rounded-2xl border border-line bg-ground overflow-hidden p-5 shadow-xs hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red text-white uppercase tracking-wider">
                <Tag className="w-2.5 h-2.5" />
                {offer.badgeText}
              </span>
              <span className="text-[10px] text-muted uppercase font-mono">Sample</span>
            </div>
            <h3 className="text-sm font-bold text-navy group-hover:text-red transition-colors line-clamp-1">
              {offer.title}
            </h3>
            <p className="text-xs text-muted mt-1 line-clamp-2">
              {offer.subtitle}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
