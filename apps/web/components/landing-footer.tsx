"use client";

import React, { useState } from "react";
import Link from "next/link";

function SocialIcon({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <a
      href="#"
      aria-label={label}
      className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
    >
      {children}
    </a>
  );
}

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
    <footer className="w-full">
      {/* ==================================================================
          1. 5-Column Brand Gradient Footer (Reference 01-home-2 / 01-home-3)
         ================================================================== */}
      <div
        className="w-full text-white py-12 px-4 sm:px-6 lg:px-8"
        style={{ background: "var(--gradient-brand)" }}
      >
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-5 gap-8 text-xs">
          {/* Column 1: Product Offering */}
          <div className="space-y-3">
            <h4 className="font-bold uppercase tracking-wider text-white text-[11px]">
              Product Offering
            </h4>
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
            <h4 className="font-bold uppercase tracking-wider text-white text-[11px]">
              Company
            </h4>
            <ul className="space-y-2 text-white/80">
              <li><Link href="/journal" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link href="/journal" className="hover:text-white transition-colors">Editorial Journal</Link></li>
              <li><Link href="/account" className="hover:text-white transition-colors">User Portal</Link></li>
              <li><Link href="/account" className="hover:text-white transition-colors">Contact Support</Link></li>
            </ul>
          </div>

          {/* Column 3: Travel Resources */}
          <div className="space-y-3">
            <h4 className="font-bold uppercase tracking-wider text-white text-[11px]">
              Travel Resources
            </h4>
            <ul className="space-y-2 text-white/80">
              <li><Link href="/kerala" className="hover:text-white transition-colors">Kerala Destination Guides</Link></li>
              <li><Link href="/plan" className="hover:text-white transition-colors">AI Itinerary Planner</Link></li>
              <li><Link href="/transfers" className="hover:text-white transition-colors">Ghat Road Safety</Link></li>
              <li><Link href="/kerala/kochi" className="hover:text-white transition-colors">Cochin Gateway Info</Link></li>
            </ul>
          </div>

          {/* Column 4: More Links (NO duplicate privacy policy) */}
          <div className="space-y-3">
            <h4 className="font-bold uppercase tracking-wider text-white text-[11px]">
              More Links
            </h4>
            <ul className="space-y-2 text-white/80">
              <li><Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link></li>
              <li><Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link href="/cancellation" className="hover:text-white transition-colors">Cancellation &amp; Refunds</Link></li>
            </ul>
          </div>

          {/* Column 5: Our Products */}
          <div className="space-y-3">
            <h4 className="font-bold uppercase tracking-wider text-white text-[11px]">
              Our Products
            </h4>
            <ul className="space-y-2 text-white/80">
              <li><span className="text-white font-medium">LetGetGo Web</span></li>
              <li><span className="text-white/60">Thrillworth (Coming soon)</span></li>
              <li><span className="text-white/60">LetGetCare (Coming soon)</span></li>
            </ul>
          </div>
        </div>
      </div>

      {/* ==================================================================
          2. 3 SEO Text Blocks on White Ground
         ================================================================== */}
      <div className="bg-white py-10 px-4 sm:px-6 lg:px-8 border-b border-line">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 text-xs text-muted leading-relaxed">
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-navy">Why letgetgo</h3>
            <p>
              LetGetGo is a Kerala-first travel platform built for transparent road transfers, group trips, and AI itinerary routing. Every road route carries an upfront fixed fare in paise with tolls and parking included. TODO(content): Verified partner certifications.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-bold text-navy">Booking Flights with LetGetGo</h3>
            <p>
              Compare domestic flights connecting Kerala&apos;s four international gateways—Cochin, Trivandrum, Calicut, and Kannur. Flight bookings connect to licensed partner feeds or operate on labelled demo data. TODO(content): Licensed airline schedules.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-bold text-navy">Domestic Travel with LetGetGo</h3>
            <p>
              Explore Munnar high-range tea plantations, Alappuzha backwater houseboats, and Wayanad rainforest reserves with curated tour packages and instant WhatsApp driver coordination. TODO(content): Official Kerala tourism partner notes.
            </p>
          </div>
        </div>
      </div>

      {/* ==================================================================
          3. Gradient Call-To-Action Band (Reference 01-home-3)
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
          4. About Tab Row (Reference 01-home-3)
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
              <>LetGetGo is your trusted travel partner offering fixed-fare verified road transfers, partner flight searches, and curated Kerala stays. We ensure upfront pricing, no hidden fees, and dedicated WhatsApp support.</>
            )}
            {activeAboutTab === "destinations" && (
              <>Explore Kerala&apos;s iconic hubs: Fort Kochi heritage corridors, Munnar misty tea estates, Vembanad backwaters in Alappuzha, and the rainforest biodiversity of Wayanad.</>
            )}
            {activeAboutTab === "flights" && (
              <>Direct and connecting domestic routes into Cochin (COK), Trivandrum (TRV), Calicut (CCJ), and Kannur (CNN) from major Indian cities.</>
            )}
            {activeAboutTab === "transfers" && (
              <>Verified airport transfers and inter-city ghat road routes priced upfront with tolls and parking included. Zero surge pricing.</>
            )}
          </p>
        </div>
      </div>

      {/* ==================================================================
          5. Navy Bottom Social Bar (Reference 01-home-3)
         ================================================================== */}
      <div className="bg-[#042859] text-white py-4 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex flex-wrap items-center gap-4 text-white/75">
            <Link href="/journal" className="hover:text-white transition-colors">About</Link>
            <Link href="/kerala" className="hover:text-white transition-colors">Popular Destinations</Link>
            <Link href="/flights" className="hover:text-white transition-colors">Top Flights</Link>
            <Link href="/terms" className="hover:text-white transition-colors">Terms</Link>
            <Link href="/privacy" className="hover:text-white transition-colors">Privacy</Link>
          </div>

          <div className="flex items-center gap-3">
            <SocialIcon label="Facebook">
              <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
            </SocialIcon>
            <SocialIcon label="Instagram">
              <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
            </SocialIcon>
            <SocialIcon label="X (Twitter)">
              <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
            </SocialIcon>
            <SocialIcon label="LinkedIn">
              <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
            </SocialIcon>
          </div>
        </div>
      </div>
    </footer>
  );
}
