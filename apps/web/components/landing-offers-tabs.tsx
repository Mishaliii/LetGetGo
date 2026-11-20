"use client";

import React, { useState } from "react";
import Link from "next/link";
import { PillButton, Badge } from "@letgetgo/ui";

type OfferCategory = "all" | "transfers" | "flights" | "stays";

interface OfferCardItem {
  id: string;
  category: "transfers" | "flights" | "stays";
  badge: string;
  title: string;
  description: string;
  priceNote: string;
  priceValue?: string;
  linkHref: string;
  linkText: string;
}

const OFFERS_DATA: OfferCardItem[] = [
  {
    id: "off-1",
    category: "transfers",
    badge: "Verified Transfer",
    title: "Cochin Airport to Munnar Highland Transfer",
    description: "Scenic 18-hairpin ghat road transfer with verified driver, toll, and mountain permit included. Strictly fixed price in paise.",
    priceNote: "Fixed Upfront Price",
    priceValue: "From ₹ 3,850",
    linkHref: "/transfers?origin=kochi&destination=munnar",
    linkText: "Reserve Transfer"
  },
  {
    id: "off-2",
    category: "transfers",
    badge: "Verified Transfer",
    title: "Munnar to Alleppey Finishing Point",
    description: "Connect high-range tea estates to tranquil backwater canals. Zero surge, AC vehicle, professional local driver.",
    priceNote: "Fixed Upfront Price",
    priceValue: "From ₹ 4,200",
    linkHref: "/transfers?origin=munnar&destination=alappuzha",
    linkText: "Reserve Transfer"
  },
  {
    id: "off-3",
    category: "flights",
    badge: "Partner Flights",
    title: "New Delhi (DEL) to Kochi (COK) Partner Feed",
    description: "Search scheduled domestic flights via licensed partner data. Transparent total fare displayed with zero hidden booking surcharges.",
    priceNote: "Partner Fare Feed",
    priceValue: "₹ ---- Sample — TODO(content)",
    linkHref: "/flights?origin=DEL&destination=COK",
    linkText: "Check Flights"
  },
  {
    id: "off-4",
    category: "stays",
    badge: "Curated Stays",
    title: "Heritage Fort Kochi Colonial Homestay",
    description: "Centuries-old Dutch & Portuguese colonial quarter stay. Verified direct municipal licence reference and transparent room rates.",
    priceNote: "Verified Catalogue",
    priceValue: "₹ ---- Sample — TODO(content)",
    linkHref: "/hotels?destination=kochi",
    linkText: "View Stay"
  },
  {
    id: "off-5",
    category: "stays",
    badge: "Curated Stays",
    title: "Vembanad Lakefront Eco-Retreat in Alappuzha",
    description: "Locally operated canal-side backwater cottages with traditional authentic Kerala breakfast. Verified pilot property.",
    priceNote: "Verified Catalogue",
    priceValue: "₹ ---- Sample — TODO(content)",
    linkHref: "/hotels?destination=alappuzha",
    linkText: "View Stay"
  },
  {
    id: "off-6",
    category: "flights",
    badge: "Partner Flights",
    title: "Mumbai (BOM) to Thiruvananthapuram (TRV)",
    description: "Direct coastal connections to South Kerala and Kovalam beaches. Live schedules rendered from licensed partner API feed.",
    priceNote: "Partner Fare Feed",
    priceValue: "₹ ---- Sample — TODO(content)",
    linkHref: "/flights?origin=BOM&destination=TRV",
    linkText: "Check Flights"
  }
];

export function LandingOffersTabs() {
  const [activeTab, setActiveTab] = useState<OfferCategory>("all");

  const filteredOffers = activeTab === "all"
    ? OFFERS_DATA
    : OFFERS_DATA.filter((o) => o.category === activeTab);

  return (
    <div className="space-y-8">
      {/* Category Tab Bar matching legacy .tabs-basic */}
      <div className="flex items-center justify-between border-b border-line pb-4 flex-wrap gap-4">
        <div>
          <span className="text-xs uppercase tracking-wider text-muted font-semibold block mb-1">
            Verified Value
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-navy">
            Special Travel Offers &amp; Routes
          </h2>
        </div>

        <div role="tablist" aria-label="Offers Categories" className="flex items-center gap-2 overflow-x-auto text-xs sm:text-sm font-medium">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "all"}
            onClick={() => setActiveTab("all")}
            className={`px-4 py-2 rounded-full transition-all cursor-pointer ${
              activeTab === "all"
                ? "bg-navy text-white font-semibold shadow-xs"
                : "bg-white text-ink border border-line hover:border-navy"
            }`}
          >
            All Offers
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "transfers"}
            onClick={() => setActiveTab("transfers")}
            className={`px-4 py-2 rounded-full transition-all cursor-pointer ${
              activeTab === "transfers"
                ? "bg-navy text-white font-semibold shadow-xs"
                : "bg-white text-ink border border-line hover:border-navy"
            }`}
          >
            Verified Transfers
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "flights"}
            onClick={() => setActiveTab("flights")}
            className={`px-4 py-2 rounded-full transition-all cursor-pointer ${
              activeTab === "flights"
                ? "bg-navy text-white font-semibold shadow-xs"
                : "bg-white text-ink border border-line hover:border-navy"
            }`}
          >
            Partner Flights
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "stays"}
            onClick={() => setActiveTab("stays")}
            className={`px-4 py-2 rounded-full transition-all cursor-pointer ${
              activeTab === "stays"
                ? "bg-navy text-white font-semibold shadow-xs"
                : "bg-white text-ink border border-line hover:border-navy"
            }`}
          >
            Curated Stays
          </button>
        </div>
      </div>

      {/* Cards Deck */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredOffers.map((offer) => (
          <div
            key={offer.id}
            className="bg-white rounded-2xl border border-line p-6 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between space-y-5"
          >
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <Badge
                  variant={offer.category === "transfers" ? "navy" : offer.category === "flights" ? "info" : "red"}
                >
                  {offer.badge}
                </Badge>
                <span className="text-[11px] font-mono text-muted uppercase">
                  {offer.priceNote}
                </span>
              </div>

              <h3 className="text-lg font-bold text-navy leading-snug">
                {offer.title}
              </h3>

              <p className="text-xs text-ink/75 leading-relaxed">
                {offer.description}
              </p>
            </div>

            <div className="pt-4 border-t border-line flex items-center justify-between">
              <div>
                <span className="text-[11px] text-muted block">Tariff / Fare</span>
                <span className="text-sm sm:text-base font-bold text-navy font-mono">
                  {offer.priceValue}
                </span>
              </div>

              <Link href={offer.linkHref}>
                <PillButton
                  variant={offer.category === "transfers" ? "red" : "outline"}
                  size="sm"
                  className="font-semibold"
                >
                  {offer.linkText}
                </PillButton>
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
