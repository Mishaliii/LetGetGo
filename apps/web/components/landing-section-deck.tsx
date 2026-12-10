"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { LabelledPlaceholder } from "./labelled-placeholder";
import { getResponsivePhotoSrcSet } from "./responsive-photo";
import { getApprovedPhotoByPath } from "../lib/photo-manifest";
import { useCarouselScroll } from "../lib/use-carousel-scroll";

export interface DeckCardItem {
  id: string;
  title: string;
  priceText: string;
  description: string;
  category: string;
  imageUrl?: string;
  targetUrl: string;
  isDemo?: boolean;
  caption?: string;
  ctaLabel?: string;
}

const DESTINATION_CATEGORIES = new Set([
  "alappuzha",
  "kochi",
  "fort kochi",
  "kochi and fort kochi",
  "kovalam",
  "kumarakom",
  "munnar",
  "varkala",
  "wayanad"
]);

export function resolveDeckCardCaption(card: DeckCardItem): string | undefined {
  if (card.caption) return card.caption;
  if (DESTINATION_CATEGORIES.has(card.category.trim().toLowerCase())) {
    return `${card.category}, Kerala`;
  }
  return card.isDemo && card.imageUrl ? "Illustrative photo" : undefined;
}

interface LandingSectionDeckProps {
  title: string;
  chips: string[];
  cards: DeckCardItem[];
  viewMoreUrl: string;
  paramKey?: string;
  initialLoc?: string;
  surface?: "white" | "ground";
}

interface DeckViewProps extends LandingSectionDeckProps {
  activeChip: string;
  onChipClick?: (chip: string) => void;
}

/**
 * Ensures no photo repeats inside a single visible row.
 * Any duplicate photo within the row falls back cleanly to a LabelledPlaceholder card.
 */
export function ensureUniqueRowPhotos(cards: DeckCardItem[]): DeckCardItem[] {
  const seen = new Set<string>();
  return cards.map((card) => {
    if (!card.imageUrl) return card;
    if (seen.has(card.imageUrl)) {
      return { ...card, imageUrl: undefined };
    }
    seen.add(card.imageUrl);
    return card;
  });
}

function LandingSectionDeckView({
  title,
  chips,
  cards,
  viewMoreUrl,
  activeChip,
  onChipClick,
  surface = "white"
}: DeckViewProps) {
  const displayCards = useMemo(() => {
    if (!cards || cards.length === 0) return [];
    const filtered = cards.filter((card) => {
      if (!activeChip) return true;
      const chipNorm = activeChip.toLowerCase();
      const catNorm = card.category.toLowerCase();
      return catNorm.includes(chipNorm) || chipNorm.includes(catNorm);
    });
    return ensureUniqueRowPhotos(filtered);
  }, [cards, activeChip]);

  const {
    railRef,
    canScroll,
    canScrollPrev,
    canScrollNext,
    scrollByDirection,
    handleKeyDown
  } = useCarouselScroll(`${activeChip}-${displayCards.length}`);

  const chipsRef = useRef<HTMLDivElement>(null);
  const [chipsOverflow, setChipsOverflow] = useState(false);

  useEffect(() => {
    const el = chipsRef.current;
    if (!el) return;
    const check = () => {
      setChipsOverflow(el.scrollWidth - el.clientWidth > 4);
    };
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, [chips]);

  // Preload the first photo of every other tab so switching tabs renders immediately
  useEffect(() => {
    if (typeof window === "undefined" || !chips.length || !cards.length) return;
    const sizes = "(max-width: 640px) 264px, (max-width: 1024px) 45vw, 280px";
    for (const chip of chips) {
      if (chip.toLowerCase() === activeChip.toLowerCase()) continue;
      const chipNorm = chip.toLowerCase();
      const firstMatch = cards.find((c) => {
        const catNorm = c.category.toLowerCase();
        return Boolean(c.imageUrl) && (catNorm.includes(chipNorm) || chipNorm.includes(catNorm));
      });
      if (!firstMatch?.imageUrl) continue;
      const img = new window.Image();
      const srcSet = getResponsivePhotoSrcSet(firstMatch.imageUrl);
      if (srcSet) {
        img.sizes = sizes;
        img.srcset = srcSet;
      }
      img.src = firstMatch.imageUrl;
    }
  }, [chips, cards, activeChip]);

  if (!cards || cards.length === 0) {
    return null;
  }

  return (
    <section
      className={`w-full ${surface === "ground" ? "bg-ground" : "bg-white"} border-b border-line py-12 md:py-16`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        {/* Header Row: Title on Left, Single-Row Chips + View More + Carousel Prev/Next Arrows on Right */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4 border-b border-line pb-4 mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-ink md:shrink-0">
            {title}
          </h2>

          <div className="flex items-center justify-between md:justify-end gap-2 sm:gap-4 min-w-0 flex-1">
            <div className="flex items-center gap-1 min-w-0 flex-1 md:flex-initial">
              {chipsOverflow ? (
                <button
                  type="button"
                  aria-label={`Scroll ${title} categories left`}
                  onClick={() => chipsRef.current?.scrollBy({ left: -160, behavior: "smooth" })}
                  className="w-6 h-6 rounded-full border border-line bg-white flex items-center justify-center text-ink hover:text-navy hover:border-navy shrink-0 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              ) : null}

              <div
                ref={chipsRef}
                data-testid="section-chips"
                className="flex items-center gap-1.5 overflow-x-auto no-scrollbar min-w-0 py-0.5"
              >
                {chips.map((chip) => {
                  const isActive = activeChip.toLowerCase() === chip.toLowerCase();
                  const inactiveClass =
                    surface === "ground"
                      ? "bg-white text-ink border border-line hover:border-navy"
                      : "bg-ground text-ink border border-line hover:border-navy";
                  return (
                    <button
                      key={chip}
                      type="button"
                      data-testid={`chip-${chip.toLowerCase()}`}
                      onClick={() => onChipClick?.(chip)}
                      className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy ${
                        isActive ? "bg-navy text-white shadow-2xs" : inactiveClass
                      }`}
                    >
                      {chip}
                    </button>
                  );
                })}
              </div>

              {chipsOverflow ? (
                <button
                  type="button"
                  aria-label={`Scroll ${title} categories right`}
                  onClick={() => chipsRef.current?.scrollBy({ left: 160, behavior: "smooth" })}
                  className="w-6 h-6 rounded-full border border-line bg-white flex items-center justify-center text-ink hover:text-navy hover:border-navy shrink-0 cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              ) : null}
            </div>

            <Link
              href={viewMoreUrl}
              className="text-xs font-semibold text-navy hover:text-red transition-colors whitespace-nowrap shrink-0 ml-1"
            >
              View more &rarr;
            </Link>

            {displayCards.length > 0 && canScroll ? (
              <div className="flex items-center gap-1.5 ml-auto md:ml-0 shrink-0">
                <button
                  type="button"
                  disabled={!canScrollPrev}
                  onClick={() => scrollByDirection("prev")}
                  className="w-7 h-7 rounded-full border border-line bg-white flex items-center justify-center text-ink hover:text-navy hover:border-navy disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:text-ink disabled:hover:border-line transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
                  aria-label={`Previous items in ${title}`}
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  disabled={!canScrollNext}
                  onClick={() => scrollByDirection("next")}
                  className="w-7 h-7 rounded-full border border-line bg-white flex items-center justify-center text-ink hover:text-navy hover:border-navy disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:text-ink disabled:hover:border-line transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
                  aria-label={`Next items in ${title}`}
                >
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <div
                aria-hidden="true"
                className="hidden md:block w-[62px] h-7 shrink-0"
              />
            )}
          </div>
        </div>

        {/* Legacy .blog-wrap Carousel Row: rounded image, bold title, small grey text */}
        {displayCards.length > 0 ? (
          <div
            ref={railRef}
            data-testid="carousel-rail"
            tabIndex={0}
            onKeyDown={handleKeyDown}
            aria-label={`${title} carousel`}
            className="flex gap-4 sm:gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-3 no-scrollbar focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy rounded-xl"
          >
            {displayCards.map((card, cardIdx) => (
              <div
                key={card.id}
                data-testid="deck-card"
                className="bg-white rounded-2xl border border-line overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between snap-start shrink-0 w-[264px] sm:w-[calc(50%-0.75rem)] lg:w-[calc(25%-1.125rem)]"
              >
                <div className="w-full shrink-0 p-2 pb-0">
                  <div className="rounded-xl overflow-hidden">
                    <LabelledPlaceholder
                      title={card.title}
                      category={card.category}
                      src={card.imageUrl}
                      isDemo={card.isDemo}
                      priority={cardIdx < 4}
                      caption={resolveDeckCardCaption(card)}
                      alt={getApprovedPhotoByPath(card.imageUrl)?.alt || card.title}
                      aspect="aspect-[4/3]"
                      sizes="(max-width: 640px) 264px, (max-width: 1024px) 45vw, 280px"
                    />
                  </div>
                </div>

                <div className="p-4 flex flex-col flex-1 justify-between space-y-3">
                  <div className="space-y-1.5">
                    <h3 className="text-sm sm:text-base font-bold text-ink line-clamp-2 min-h-[2.75rem] leading-snug">
                      {card.title}
                    </h3>
                    <p className="text-xs sm:text-sm font-bold text-navy font-poppins">
                      {card.priceText}
                    </p>
                    <p className="text-xs text-muted line-clamp-2">
                      {card.description}
                    </p>
                  </div>

                  <div className="pt-1">
                    {card.targetUrl.startsWith("https://") ? (
                      <a
                        href={card.targetUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block border border-line rounded-full px-4 py-1.5 text-xs font-semibold text-navy hover:bg-navy hover:text-white transition-colors"
                      >
                        {card.ctaLabel || "Book now"}
                      </a>
                    ) : (
                      <Link
                        href={card.targetUrl}
                        className="inline-block border border-line rounded-full px-4 py-1.5 text-xs font-semibold text-navy hover:bg-navy hover:text-white transition-colors"
                      >
                        {card.ctaLabel || "Book now"}
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div
            data-testid="deck-empty-state"
            className="bg-ground rounded-2xl border border-line p-8 text-center space-y-3 w-full"
          >
            <h3 className="text-base font-bold text-navy">
              No published items for {activeChip ? `"${activeChip}"` : "this category"} yet
            </h3>
            <p className="text-xs text-muted max-w-md mx-auto leading-relaxed">
              We only list curated options with confirmed routes. For custom coordination in {activeChip || "Kerala"}, connect with our local desk on WhatsApp.
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <Link
                href={`/plan?destination=${encodeURIComponent(activeChip || "Kerala")}`}
                className="px-4 py-2 rounded-full bg-navy text-white text-xs font-semibold hover:bg-navy/90 transition-colors"
              >
                Plan {activeChip || "Kerala"} trip with AI
              </Link>
              <Link
                href={viewMoreUrl}
                className="px-4 py-2 rounded-full border border-line bg-white text-navy text-xs font-semibold hover:border-navy transition-colors"
              >
                View all listings &rarr;
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export function LandingSectionDeck(props: LandingSectionDeckProps) {
  const { chips, initialLoc } = props;
  const [selectedChip, setSelectedChip] = useState<string>(initialLoc || chips[0] || "");

  const handleChipClick = (chip: string) => {
    setSelectedChip(chip);
  };

  return (
    <LandingSectionDeckView
      {...props}
      activeChip={selectedChip}
      onChipClick={handleChipClick}
    />
  );
}
