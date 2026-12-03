"use client";

import React, { useState } from "react";
import { Footer } from "@letgetgo/ui";

export function LandingFooter() {
  const [activeAboutTab, setActiveAboutTab] = useState("about");
  const [emailInput, setEmailInput] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);

  const onCtaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (emailInput.trim()) {
      setIsSubmitted(true);
    }
  };

  return (
    <div className="w-full">
      {/* ==================================================================
          1. 3 SEO Text Blocks on White Ground
         ================================================================== */}
      <div className="bg-white py-10 px-4 sm:px-6 lg:px-8 border-b border-line">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 text-xs text-muted leading-relaxed">
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-navy">Why LetGetGo</h3>
            <p>
              LetGetGo is a Kerala-first travel platform built for transparent road transfers, group trips, and AI itinerary routing. Every road route carries an upfront fixed fare in integer paise with tolls and parking included.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-bold text-navy">Booking Flights with LetGetGo</h3>
            <p>
              Compare domestic flights connecting Kerala&apos;s four international gateways—Cochin (COK), Trivandrum (TRV), Calicut (CCJ), and Kannur (CNN). Fares are shown transparently from licensed partner feeds or labelled demo schedules.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-bold text-navy">Domestic Travel with LetGetGo</h3>
            <p>
              Explore Munnar high-range tea plantations, Alappuzha backwater houseboats, and Wayanad rainforest reserves with curated tour packages and instant WhatsApp driver coordination.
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
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-center md:text-left space-y-1">
            <h3 className="text-xl sm:text-2xl font-bold tracking-tight">
              LetGetGo....?
            </h3>
            <p className="text-xs text-white/80">
              Let&apos;s start the experience with LetGetGo
            </p>
          </div>

          <form
            onSubmit={onCtaSubmit}
            className="w-full max-w-md flex items-center bg-white rounded-full p-1.5 shadow-md"
          >
            <input
              type="text"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              placeholder="Enter your email or destination..."
              className="flex-1 bg-transparent px-4 py-1.5 text-xs text-ink placeholder:text-muted focus:outline-hidden font-poppins"
              disabled={isSubmitted}
            />
            <button
              type="submit"
              disabled={isSubmitted}
              className="bg-navy hover:bg-navy/90 text-white text-xs font-semibold px-5 py-2 rounded-full cursor-pointer transition-colors shrink-0"
            >
              {isSubmitted ? "Received" : "Submit"}
            </button>
          </form>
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
