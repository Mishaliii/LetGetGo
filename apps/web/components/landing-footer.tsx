"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";
import { Footer } from "@letgetgo/ui";
import type { IntentResponse } from "../lib/intent-router";
import { resolveIntentQuery } from "../lib/intent-search";

export function LandingFooter() {
  const router = useRouter();
  const [activeAboutTab, setActiveAboutTab] = useState("about");
  const [searchInput, setSearchInput] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [disambiguation, setDisambiguation] = useState<IntentResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const onCtaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setDisambiguation(null);
    setIsSearching(true);

    const result = await resolveIntentQuery(searchInput);
    if (result.kind === "redirect" && result.targetUrl) {
      router.push(result.targetUrl);
    } else if (result.kind === "disambiguation" && result.disambiguation) {
      setDisambiguation(result.disambiguation);
    } else if (result.kind === "error") {
      setErrorMsg(result.errorMessage || "Search temporarily busy. Please try again.");
    }
    setIsSearching(false);
  };

  return (
    <div className="w-full">
      {/* ==================================================================
          1. Legacy #whyus Cards on White Ground (true copy, card layout)
         ================================================================== */}
      <div className="bg-white py-10 px-4 sm:px-6 lg:px-8 border-b border-line">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-muted leading-relaxed">
          <div className="rounded-2xl border border-line bg-ground/40 p-5 space-y-2">
            <h3 className="text-sm sm:text-base font-bold text-ink">Why LetGetGo</h3>
            <p>
              LetGetGo is a Kerala-first travel platform built for fixed-fare road transfers, group trip spaces, and curated itinerary planning with clear pricing in INR.
            </p>
          </div>

          <div className="rounded-2xl border border-line bg-ground/40 p-5 space-y-2">
            <h3 className="text-sm sm:text-base font-bold text-ink">Booking Flights with LetGetGo</h3>
            <p>
              Search domestic routes into Kochi (COK), Trivandrum (TRV), Calicut (CCJ), and Kannur (CNN) using licensed feeds or clearly labelled sample schedules.
            </p>
          </div>

          <div className="rounded-2xl border border-line bg-ground/40 p-5 space-y-2">
            <h3 className="text-sm sm:text-base font-bold text-ink">Domestic Travel with LetGetGo</h3>
            <p>
              Explore Munnar high-range tea slopes, Kumarakom and Alappuzha backwaters, Fort Kochi lanes, and Wayanad hills with transparent route options.
            </p>
          </div>
        </div>
      </div>

      {/* ==================================================================
          2. Gradient Call-To-Action Band (Reference 01-home-3)
         ================================================================== */}
      <div
        className="w-full text-white py-8 px-4 sm:px-6 lg:px-8"
        style={{ background: "var(--gradient-brand)" }}
      >
        <div className="max-w-7xl mx-auto space-y-3">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-center md:text-left space-y-1">
              {/* TODO(content): Confirm final footer CTA heading copy */}
              <h3 className="text-xl sm:text-2xl font-bold tracking-tight">
                Plan your Kerala trip
              </h3>
              <p className="text-xs text-white/80">
                Search Kerala destinations, stays, flights, or fixed-price transfers
              </p>
            </div>

            <form
              onSubmit={onCtaSubmit}
              className="w-full max-w-md flex items-center bg-white rounded-full p-1.5 shadow-md"
            >
              <input
                type="text"
                aria-label="Where do you want to go?"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Where do you want to go?"
                className="flex-1 bg-transparent px-4 py-1.5 text-xs text-ink placeholder:text-muted focus:outline-hidden font-poppins"
                disabled={isSearching}
              />
              <button
                type="submit"
                disabled={isSearching}
                aria-label="Submit trip search"
                className="bg-navy hover:bg-navy/90 text-white text-xs font-semibold px-5 py-2 rounded-full cursor-pointer transition-colors shrink-0 inline-flex items-center gap-1.5 disabled:opacity-60"
              >
                {isSearching ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin motion-reduce:hidden" aria-hidden="true" />
                    <span>Searching</span>
                  </>
                ) : (
                  <span>Submit</span>
                )}
              </button>
            </form>
          </div>

          {errorMsg && (
            <p role="alert" className="text-xs text-white font-medium text-center md:text-right">
              {errorMsg}
            </p>
          )}

          {disambiguation && (
            <div className="bg-white text-ink rounded-xl p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-navy">Suggested pages for your trip:</span>
              <div className="flex flex-wrap items-center gap-2">
                {[
                  {
                    label: "Transfers",
                    href: `/transfers?destination=${encodeURIComponent(searchInput)}`
                  },
                  {
                    label: "Stays",
                    href: `/stays?destination=${encodeURIComponent(searchInput)}`
                  },
                  {
                    label: "AI Plan",
                    href: `/plan?destination=${encodeURIComponent(searchInput)}`
                  }
                ].map((sug) => (
                  <Link
                    key={sug.label}
                    href={sug.href}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-ground hover:bg-navy hover:text-white text-navy font-medium transition-colors"
                  >
                    <span>{sug.label}</span>
                    <ArrowRight className="w-3 h-3" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ==================================================================
          3. About Tab Row (Reference 01-home-3)
         ================================================================== */}
      <div className="bg-white py-6 px-4 sm:px-6 lg:px-8 border-b border-line">
        <div className="max-w-7xl mx-auto space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: "about", label: "About Us" },
              { id: "destinations", label: "Popular Destinations" },
              { id: "flights", label: "Top Flights" },
              { id: "transfers", label: "Transfers Info" }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveAboutTab(tab.id)}
                className={`px-3 py-1 text-xs font-medium rounded-full border transition-colors ${
                  activeAboutTab === tab.id
                    ? "bg-navy text-white border-navy"
                    : "bg-white text-ink/75 border-line hover:border-navy"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <p className="text-xs text-muted leading-relaxed max-w-4xl">
            {activeAboutTab === "about" && (
              <>LetGetGo is your trusted travel partner offering fixed-fare road transfers, partner flight searches, and curated Kerala stays. We ensure upfront pricing, no hidden fees, and dedicated WhatsApp support.</>
            )}
            {activeAboutTab === "destinations" && (
              <>Explore Kerala&apos;s iconic hubs: Fort Kochi heritage corridors, Munnar misty tea estates, Vembanad backwaters in Alappuzha, and the rainforest biodiversity of Wayanad.</>
            )}
            {activeAboutTab === "flights" && (
              <>Direct and connecting domestic routes into Cochin (COK), Trivandrum (TRV), Calicut (CCJ), and Kannur (CNN) from major Indian cities.</>
            )}
            {activeAboutTab === "transfers" && (
              <>Airport transfers and inter-city ghat road routes priced upfront with tolls and parking included. Zero surge pricing.</>
            )}
          </p>
        </div>
      </div>

      {/* ==================================================================
          4. Legacy 5-Column Footer on Light Grey Ground + Navy Bottom Bar
         ================================================================== */}
      <Footer />
    </div>
  );
}
