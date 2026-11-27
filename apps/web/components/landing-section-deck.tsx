"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { LabelledPlaceholder } from "./labelled-placeholder";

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
  paramKey?: string;
  initialLoc?: string;
  surface?: "white" | "ground";
}

interface DeckViewProps extends LandingSectionDeckProps {
  activeChip: string;
  onChipClick?: (chip: string) => void;
}

function LandingSectionDeckView({
  title,
  chips,
  cards,
  viewMoreUrl,
  paramKey = "loc",
  activeChip,
  onChipClick,
  surface = "white"
}: DeckViewProps) {
  // If zero rows in section, cleanly hide per AGENTS.md / requirements
  if (!cards || cards.length === 0) {
    return null;
  }

  // Filter cards by category if matches chip, else show all
  const filteredCards = cards.filter((card) => {
    if (!activeChip) return true;
    const chipNorm = activeChip.toLowerCase();
    const catNorm = card.category.toLowerCase();
    return catNorm.includes(chipNorm) || chipNorm.includes(catNorm);
  });

  const displayCards = filteredCards;

  // Calculate matching viewMoreUrl including the active filter
  const targetViewMoreUrl = activeChip
    ? `${viewMoreUrl}${viewMoreUrl.includes("?") ? "&" : "?"}${paramKey}=${encodeURIComponent(activeChip.toLowerCase())}`
    : viewMoreUrl;

  // Hide arrows when there is nothing to scroll (e.g. displayCards <= 4)
  const showScrollArrows = displayCards.length > 4;

  return (
    <section className={`w-full ${surface === "ground" ? "bg-ground" : "bg-white"} border-b border-line py-12 md:py-16`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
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
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-all cursor-pointer ${
                      isActive
                        ? "bg-navy text-white shadow-2xs"
                        : inactiveClass
                    }`}
                  >
                    {chip}
                  </button>
                );
              })}
            </div>

            {/* View More Link */}
            <Link
              href={targetViewMoreUrl}
              className="text-xs font-semibold text-navy hover:text-red transition-colors whitespace-nowrap ml-1"
            >
              View more &rarr;
            </Link>

            {/* Prev / Next Buttons (Hidden when nothing to scroll) */}
            {showScrollArrows && (
              <div className="hidden sm:flex items-center gap-1">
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
            )}
          </div>
        </div>

      {/* Cards: Single Horizontal Swipe Row with Scroll Snap on Mobile, 4-Col Grid on sm+ */}
      {displayCards.length > 0 ? (
        <div className="flex sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 overflow-x-auto sm:overflow-visible snap-x snap-mandatory pb-4 sm:pb-0 scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0">
          {displayCards.slice(0, 4).map((card) => (
            <div
              key={card.id}
              data-testid="deck-card"
              className="bg-white rounded-2xl border border-line overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between snap-start shrink-0 w-[280px] sm:w-auto h-full"
            >
              {/* Image Thumbnail / Labelled Placeholder */}
              <div className="w-full shrink-0">
                <LabelledPlaceholder
                  title={card.title}
                  category={card.category}
                  src={card.imageUrl}
                  isDemo={card.isDemo}
                  caption={card.isDemo && card.imageUrl ? "Illustrative photo" : undefined}
                  alt={card.imageUrl ? "Modern hotel room with twin beds, crisp white linens, and contemporary decor" : card.title}
                  aspect="aspect-[4/3]"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 280px"
                />
              </div>

              {/* Card Body: Title wraps to up to 2 lines, Price on its own line, Equal Card Heights */}
              <div className="p-4 sm:p-5 flex flex-col flex-1 justify-between space-y-3">
                <div className="space-y-1.5">
                  <h3 className="text-sm sm:text-base font-bold text-red line-clamp-2 min-h-[2.5rem] leading-snug">
                    {card.title}
                  </h3>
                  <div className="pt-0.5">
                    <span className="text-xs sm:text-sm font-bold text-navy font-mono block">
                      {card.priceText}
                    </span>
                  </div>
                  <p className="text-xs text-muted line-clamp-2 mt-1">
                    {card.description}
                  </p>
                </div>

                <div className="pt-2">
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
      ) : (
        /* Empty State Message: Tapping any chip never shows a blank or broken section */
        <div
          data-testid="deck-empty-state"
          className="bg-ground rounded-2xl border border-line p-8 text-center space-y-3 w-full"
        >
          <h3 className="text-base font-bold text-navy">
            No published items for {activeChip ? `"${activeChip}"` : "this category"} yet
          </h3>
          <p className="text-xs text-muted max-w-md mx-auto leading-relaxed">
            We only list verified options with confirmed local rates. For custom coordination in {activeChip || "Kerala"}, connect with our local desk on WhatsApp.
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

function LandingSectionDeckInner(props: LandingSectionDeckProps) {
  const { chips, paramKey = "loc", initialLoc } = props;
  const searchParams = useSearchParams();
  const queryChip = searchParams?.get(paramKey) || initialLoc;

  const matchedQueryChip = queryChip
    ? chips.find((c) => c.toLowerCase() === queryChip.toLowerCase()) || queryChip
    : null;

  const [selectedChip, setSelectedChip] = useState<string>(initialLoc || chips[0] || "");
  const activeChip = matchedQueryChip || selectedChip || chips[0] || "";

  React.useEffect(() => {
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      const curQuery = params.get(paramKey);
      if (curQuery) {
        const found = chips.find((c) => c.toLowerCase() === curQuery.toLowerCase());
        if (found) setSelectedChip(found);
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [chips, paramKey]);

  const handleChipClick = (chip: string) => {
    setSelectedChip(chip);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set(paramKey, chip.toLowerCase());
      window.history.replaceState(null, "", url.toString());
    }
  };

  return (
    <LandingSectionDeckView
      {...props}
      activeChip={activeChip}
      onChipClick={handleChipClick}
    />
  );
}

function LandingSectionDeckFallback(props: LandingSectionDeckProps) {
  return (
    <LandingSectionDeckView
      {...props}
      activeChip={props.initialLoc || props.chips[0] || ""}
    />
  );
}

export function LandingSectionDeck(props: LandingSectionDeckProps) {
  return (
    <Suspense fallback={<LandingSectionDeckFallback {...props} />}>
      <LandingSectionDeckInner {...props} />
    </Suspense>
  );
}

