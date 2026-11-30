"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search, Compass, X, ArrowRight, Loader2, MapPin } from "lucide-react";
import type { HeroDestinationItem } from "../lib/catalogue";
import type { IntentResponse } from "../lib/intent-router";
import { getApprovedPhoto } from "../lib/photo-manifest";

interface LandingHeroSearchProps {
  heroDestinations: HeroDestinationItem[];
}

export function LandingHeroSearch({ heroDestinations }: LandingHeroSearchProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [disambiguation, setDisambiguation] = useState<IntentResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSearch = async (searchQuery: string) => {
    const q = searchQuery.trim();
    if (!q) {
      setErrorMsg("Please enter where you'd like to travel.");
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
        router.push(data.target_url);
      } else {
        setDisambiguation(data);
      }
    } catch {
      setErrorMsg("Service busy. Please select a destination below.");
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch(query);
  };

  return (
    <section className="bg-white py-10 md:py-16 px-4 sm:px-6 lg:px-8 w-full border-b border-line">
      <h1 className="sr-only">LetGetGo - Kerala Travel Planning, Fixed-Price Transfers, Stays &amp; Holiday Packages</h1>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Centered Logo + Search Bar on One Row */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6">
          {/* Logo */}
          <Link href="/" className="shrink-0 flex items-center gap-1.5 focus:outline-hidden">
            <span
              className="text-2xl sm:text-3xl font-extrabold tracking-tight"
              style={{
                background: "var(--gradient-brand)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent"
              }}
            >
              letgetgo
            </span>
          </Link>

          {/* Single AI Search Input + Round Red 'go' Button */}
          <form
            onSubmit={onSubmit}
            className="w-full max-w-lg relative flex items-center bg-white rounded-full border border-line shadow-xs hover:border-mid-blue focus-within:border-mid-blue focus-within:shadow-md transition-all px-3 py-1.5"
          >
            <Search className="w-4 h-4 text-muted ml-2 shrink-0" aria-hidden="true" />

            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (errorMsg) setErrorMsg("");
              }}
              placeholder="Where to?"
              className="flex-1 bg-transparent px-3 py-1.5 text-sm text-ink placeholder:text-muted focus:outline-hidden font-poppins"
              disabled={isLoading}
              aria-label="Search destination or service"
            />

            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="p-1 mr-1 text-muted hover:text-ink cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}

            {/* Round 'go' Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-8 h-8 rounded-full text-white font-bold text-xs flex items-center justify-center shrink-0 cursor-pointer shadow-xs hover:opacity-90 active:scale-95 transition-all bg-red"
              aria-label="Go - submit search"
            >
              {isLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <span>go</span>
              )}
            </button>
          </form>
        </div>

        {/* Above-the-fold Value Proposition (QA-12 / Lead Screen Clarity) */}
        {/* ASSUMPTION and TODO(content) awaiting lead approval */}
        <p className="text-xs sm:text-sm font-medium text-muted text-center max-w-lg mx-auto">
          Plan Kerala trips and book fixed-price transfers in one place.
        </p>

        {errorMsg && (
          <p className="text-xs text-red text-center">{errorMsg}</p>
        )}

        {/* Low-confidence Disambiguation Suggestions */}
        {disambiguation && (
          <div className="bg-ground border border-line rounded-2xl p-4 max-w-lg mx-auto text-left space-y-3 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-navy">
                Suggested places &amp; options for &ldquo;{query}&rdquo;:
              </span>
              <button
                onClick={() => setDisambiguation(null)}
                className="text-xs text-muted hover:text-ink"
              >
                Dismiss
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <Link
                href={`/transfers?destination=${encodeURIComponent(query)}`}
                className="p-2.5 bg-white rounded-xl border border-line hover:border-navy text-xs text-navy font-semibold flex items-center justify-between group"
              >
                <span>Transfers</span>
                <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <Link
                href={`/stays?destination=${encodeURIComponent(query)}`}
                className="p-2.5 bg-white rounded-xl border border-line hover:border-navy text-xs text-navy font-semibold flex items-center justify-between group"
              >
                <span>Stays</span>
                <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <Link
                href={`/plan?destination=${encodeURIComponent(query)}`}
                className="p-2.5 bg-white rounded-xl border border-line hover:border-navy text-xs text-navy font-semibold flex items-center justify-between group"
              >
                <span>AI Plan</span>
                <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>
          </div>
        )}

        {/* "Popular in Kerala" Dropdown Card (matching 01-home-1 reference) */}
        {heroDestinations.length > 0 && (
          <div className="w-full max-w-lg mx-auto">
            <div className="bg-white rounded-2xl border border-line shadow-xs p-4 text-left space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-bold text-navy border-b border-line pb-2">
                <Compass className="w-4 h-4 text-navy" />
                <span>Popular in Kerala</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {heroDestinations.slice(0, 4).map((item) => {
                  const approvedPhoto = getApprovedPhoto(`${item.slug}-card`);
                  return (
                    <Link
                      key={item.id}
                      href={`/kerala/${item.slug}`}
                      className="flex items-center gap-3 p-2 rounded-xl hover:bg-ground transition-colors group border border-transparent hover:border-line"
                    >
                      {approvedPhoto?.path ? (
                        <div className="w-12 h-12 rounded-lg relative overflow-hidden border border-line shrink-0">
                          <Image
                            src={approvedPhoto.path}
                            alt={approvedPhoto.alt || item.name}
                            fill
                            sizes="48px"
                            className="object-cover group-hover:scale-105 transition-transform"
                          />
                        </div>
                      ) : (
                        <div className="w-9 h-9 rounded-lg bg-navy/5 text-navy flex items-center justify-center shrink-0">
                          <MapPin className="w-4 h-4 text-red shrink-0" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-navy group-hover:text-red transition-colors truncate">
                          {item.name}
                        </p>
                        {item.fromPricePaise ? (
                          <p className="text-[11px] font-poppins text-muted">
                            from ₹ {(item.fromPricePaise / 100).toLocaleString("en-IN")}
                          </p>
                        ) : null}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
