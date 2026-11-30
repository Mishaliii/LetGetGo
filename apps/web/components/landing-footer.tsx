"use client";

import React, { useState } from "react";
import Link from "next/link";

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
          4. Single Unified Footer: 5-Column Brand Gradient + Navy Bottom Bar
         ================================================================== */}
      <footer className="w-full">
        <div
          className="w-full text-white py-12 px-4 sm:px-6 lg:px-8"
          style={{ background: "var(--gradient-brand)" }}
        >
          <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-5 gap-8 text-xs">
            {/* Column 1: Product Offering */}
            <div className="space-y-3">
              <h3 className="font-bold text-white text-xs">
                Product Offering
              </h3>
              <ul className="space-y-2 text-white/80">
                <li><Link href="/flights" className="hover:text-white transition-colors">Flights</Link></li>
                <li><Link href="/stays" className="hover:text-white transition-colors">Stays &amp; Resorts</Link></li>
                <li><Link href="/transfers" className="hover:text-white transition-colors">Fixed Road Transfers</Link></li>
                <li><Link href="/packages" className="hover:text-white transition-colors">Kerala Packages</Link></li>
                <li><Link href="/trip/new" className="hover:text-white transition-colors">Group Trip Space</Link></li>
              </ul>
            </div>

            {/* Column 2: Company */}
            <div className="space-y-3">
              <h3 className="font-bold text-white text-xs">
                Company
              </h3>
              <ul className="space-y-2 text-white/80">
                <li><Link href="/account" className="hover:text-white transition-colors">User Account</Link></li>
                <li><Link href="/trips" className="hover:text-white transition-colors">Trip History</Link></li>
                <li><span className="text-white/50 cursor-not-allowed">Editorial Journal (Coming soon)</span></li>
              </ul>
            </div>

            {/* Column 3: Travel Resources */}
            <div className="space-y-3">
              <h3 className="font-bold text-white text-xs">
                Travel Resources
              </h3>
              <ul className="space-y-2 text-white/80">
                <li><Link href="/kerala" className="hover:text-white transition-colors">Kerala Destination Guides</Link></li>
                <li><Link href="/plan" className="hover:text-white transition-colors">AI Itinerary Planner</Link></li>
                <li><Link href="/kerala/fort-kochi" className="hover:text-white transition-colors">Fort Kochi Guide</Link></li>
                <li><span className="text-white/50 cursor-not-allowed">Ghat Road Safety (Coming soon)</span></li>
              </ul>
            </div>

            {/* Column 4: Transparency & Pricing */}
            <div className="space-y-3">
              <h3 className="font-bold text-white text-xs">
                Transparency &amp; Trust
              </h3>
              <ul className="space-y-2 text-white/80">
                <li><span className="text-white/70">Fixed-Fare Road Pricing</span></li>
                <li><span className="text-white/70">Transparent Cancellation Terms</span></li>
                <li><span className="text-white/70">Tolls &amp; Parking Included</span></li>
              </ul>
            </div>

            {/* Column 5: Our Products */}
            <div className="space-y-3">
              <h3 className="font-bold text-white text-xs">
                Our Products
              </h3>
              <ul className="space-y-2 text-white/80">
                <li><span className="text-white font-medium">LetGetGo Web</span></li>
                <li><span className="text-white/60">Thrillworth (Coming soon)</span></li>
                <li><span className="text-white/60">LetGetCare (Coming soon)</span></li>
              </ul>
            </div>
          </div>
        </div>

        {/* Navy Bottom Bar */}
        <div className="bg-navy text-white py-4 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
            <div className="flex flex-wrap items-center gap-4 text-white/75">
              <Link href="/kerala" className="hover:text-white transition-colors">Popular Destinations</Link>
              <Link href="/flights" className="hover:text-white transition-colors">Top Flights</Link>
              <Link href="/stays" className="hover:text-white transition-colors">Stays</Link>
              <Link href="/transfers" className="hover:text-white transition-colors">Transfers</Link>
              <Link href="/packages" className="hover:text-white transition-colors">Packages</Link>
              <Link href="/trip/new" className="hover:text-white transition-colors">Group Trip Space</Link>
            </div>

            <div className="text-white/60 text-[11px]">
              <span>&copy; {new Date().getFullYear()} LetGetGo. All rights reserved.</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
