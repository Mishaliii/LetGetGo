"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search, ArrowRight, X, Compass, Plane, Car, MapPin } from "lucide-react";
import { PillButton } from "@letgetgo/ui";
import type { IntentResponse } from "../lib/intent-router";

const SAMPLE_CHIPS = [
  { label: "Cochin to Munnar transfer", query: "cab from Cochin airport to Munnar" },
  { label: "Kochi to Delhi flight", query: "flight from Kochi to Delhi on 15 Dec" },
  { label: "4-day Munnar itinerary", query: "4-day itinerary for Munnar tea estates" },
  { label: "Wayanad group trip", query: "group trip for 6 friends in Wayanad" }
];

export function LandingAiSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [disambiguation, setDisambiguation] = useState<IntentResponse | null>(null);

  const handleSearch = async (searchQuery: string) => {
    const q = searchQuery.trim();
    if (!q) {
      setErrorMsg("Please enter where you'd like to travel or what you'd like to book.");
      return;
    }

    setErrorMsg("");
    setIsLoading(true);
    setDisambiguation(null);

    try {
      const res = await fetch("/api/intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: q })
      });

      if (!res.ok) throw new Error("Search service temporarily unavailable.");

      const data: IntentResponse = await res.json();

      if (data.confidence >= 0.7 && data.intent !== "unknown" && data.target_url) {
        // High confidence match: redirect directly
        router.push(data.target_url);
      } else {
        // Low confidence or unknown: open 2-3 page options disambiguation dialog
        setDisambiguation(data);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Unable to route intent.";
      setErrorMsg(message);
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch(query);
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-4">
      {/* Search Input Box */}
      <form
        onSubmit={onSubmit}
        className="relative flex items-center bg-white rounded-full border-2 border-line hover:border-navy focus-within:border-navy shadow-md p-1.5 sm:p-2 transition-all"
      >
        <div className="pl-3 sm:pl-4 text-navy">
          <Search className="w-5 h-5 sm:w-6 sm:h-6" aria-hidden="true" />
        </div>

        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (errorMsg) setErrorMsg("");
          }}
          placeholder="Where to? (e.g. cab to Munnar, Kochi flight, 4-day trip...)"
          className="flex-1 bg-transparent px-3 py-2 text-sm sm:text-base text-ink placeholder:text-muted focus:outline-hidden font-poppins"
          disabled={isLoading}
        />

        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            className="p-1 mr-1 text-muted hover:text-ink cursor-pointer"
            aria-label="Clear search query"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        <PillButton
          type="submit"
          variant="gradient"
          size="md"
          isLoading={isLoading}
          className="shrink-0 px-5 sm:px-7 font-semibold"
        >
          {isLoading ? (
            <span>Routing...</span>
          ) : (
            <span className="flex items-center gap-1.5">
              <span>Search</span>
              <ArrowRight className="w-4 h-4" />
            </span>
          )}
        </PillButton>
      </form>

      {/* Validation Message */}
      {errorMsg && (
        <div className="text-xs text-red font-medium text-center bg-red/10 border border-red/20 py-2 px-4 rounded-full max-w-md mx-auto">
          {errorMsg}
        </div>
      )}

      {/* Suggestion Chips */}
      <div className="flex flex-wrap items-center justify-center gap-2 pt-1 text-xs">
        <span className="text-muted font-medium">Try asking:</span>
        {SAMPLE_CHIPS.map((chip) => (
          <button
            key={chip.label}
            type="button"
            onClick={() => {
              setQuery(chip.query);
              handleSearch(chip.query);
            }}
            className="bg-ground hover:bg-white text-navy font-medium px-3 py-1 rounded-full border border-line hover:border-navy transition-colors cursor-pointer"
          >
            {chip.label}
          </button>
        ))}
      </div>

      {/* Low-confidence / Unknown Disambiguation Dialog */}
      {disambiguation && (
        <div
          role="dialog"
          aria-label="Search suggestions"
          aria-labelledby="disambiguation-title"
          className="mt-6 bg-white border border-line rounded-2xl p-6 sm:p-8 shadow-lg max-w-xl mx-auto text-center space-y-4 animate-in fade-in zoom-in-95 duration-150"
        >
          <div className="flex justify-between items-start">
            <div className="text-left">
              <span className="text-xs uppercase tracking-wider text-muted font-semibold block mb-1">
                Explore Suggested Options
              </span>
              <h3 id="disambiguation-title" className="text-xl font-bold text-navy">
                We weren&apos;t completely sure of your query.
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setDisambiguation(null)}
              className="text-muted hover:text-ink p-1 cursor-pointer"
              aria-label="Close suggestions"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <p className="text-xs sm:text-sm text-ink/75 text-left leading-relaxed">
            Please choose where you&apos;d like to look across our verified Kerala services:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-left">
            <Link
              href="/transfers?origin=kochi&destination=munnar"
              className="p-3.5 rounded-xl border border-line hover:border-navy bg-ground hover:bg-white transition-all flex items-center gap-3 cursor-pointer"
            >
              <div className="w-9 h-9 rounded-full bg-navy text-white flex items-center justify-center shrink-0">
                <Car className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs font-bold text-navy block">Verified Transfers</span>
                <span className="text-[11px] text-muted block">Fixed-price Kerala cabs</span>
              </div>
            </Link>

            <Link
              href="/flights?origin=DEL&destination=COK"
              className="p-3.5 rounded-xl border border-line hover:border-navy bg-ground hover:bg-white transition-all flex items-center gap-3 cursor-pointer"
            >
              <div className="w-9 h-9 rounded-full bg-blue text-white flex items-center justify-center shrink-0">
                <Plane className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs font-bold text-navy block">Partner Flights</span>
                <span className="text-[11px] text-muted block">Licensed partner fares</span>
              </div>
            </Link>

            <Link
              href="/destinations"
              className="p-3.5 rounded-xl border border-line hover:border-navy bg-ground hover:bg-white transition-all flex items-center gap-3 cursor-pointer"
            >
              <div className="w-9 h-9 rounded-full bg-red text-white flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs font-bold text-navy block">Kerala Field Guides</span>
                <span className="text-[11px] text-muted block">Explore pilot regions</span>
              </div>
            </Link>

            <Link
              href="/plan"
              className="p-3.5 rounded-xl border border-line hover:border-navy bg-ground hover:bg-white transition-all flex items-center gap-3 cursor-pointer"
            >
              <div className="w-9 h-9 rounded-full bg-navy text-white flex items-center justify-center shrink-0">
                <Compass className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs font-bold text-navy block">Curated Itineraries</span>
                <span className="text-[11px] text-muted block">Day-by-day routes</span>
              </div>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
