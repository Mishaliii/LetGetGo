"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Header,
  CategoryPills,
  Footer,
  PillButton
} from "@letgetgo/ui";
import { DemoBanner } from "../../../components/demo-banner";
import { ContextualWhatsApp } from "../../../components/contextual-whatsapp";
import type { FlightSearchResult } from "@letgetgo/db";
import {
  Plane,
  ArrowRight,
  SlidersHorizontal,
  Calendar,
  RotateCcw,
  ShieldCheck,
  Info
} from "lucide-react";

interface ResultsClientProps {
  initialResult: FlightSearchResult;
  searchParams: {
    from: string;
    to: string;
    date: string;
    pax: number;
    trip: "oneway" | "roundtrip";
    stops?: string;
    airline?: string;
    sort?: "cheapest" | "fastest" | "earliest" | "reset";
    maxPrice?: number;
  };
}

const AIRLINE_OPTIONS = [
  { code: "SA", name: "Sample Air (SA)" },
  { code: "ES", name: "Emerald Skies (ES)" },
  { code: "MS", name: "Malabar Skyways (MS)" },
  { code: "CW", name: "Coastal Wings (CW)" }
];

export function FlightsResultsClient({ initialResult, searchParams }: ResultsClientProps) {
  const router = useRouter();
  const search = useSearchParams();

  const [selectedOfferId, setSelectedOfferId] = useState<string>(
    initialResult.offers[0]?.id || ""
  );

  const [isFilterOpenMobile, setIsFilterOpenMobile] = useState(false);

  // Active filters from URL
  const activeSort = searchParams.sort || "cheapest";
  const activeStops = searchParams.stops || "all";
  const activeAirline = searchParams.airline || "all";
  const maxPriceVal = searchParams.maxPrice || 15000;

  // Selected offer object
  const selectedOffer =
    initialResult.offers.find((o) => o.id === selectedOfferId) ||
    initialResult.offers[0] ||
    null;

  // URL State Updater Helper
  const updateQuery = (updates: Record<string, string | undefined>) => {
    const current = new URLSearchParams(search.toString());
    Object.entries(updates).forEach(([k, v]) => {
      if (v === undefined || v === "all" || v === "reset" || v === "") {
        current.delete(k);
      } else {
        current.set(k, v);
      }
    });
    router.push(`/flights/results?${current.toString()}`);
  };

  const handleDateSelect = (newDate: string) => {
    updateQuery({ date: newDate });
  };

  const handleStopsSelect = (stops: string) => {
    updateQuery({ stops });
  };

  const handleAirlineSelect = (airline: string) => {
    updateQuery({ airline });
  };

  const handleSortSelect = (sort: "cheapest" | "fastest" | "earliest" | "reset") => {
    updateQuery({ sort });
  };

  const handleResetFilters = () => {
    const current = new URLSearchParams(search.toString());
    current.delete("stops");
    current.delete("airline");
    current.delete("sort");
    current.delete("maxPrice");
    router.push(`/flights/results?${current.toString()}`);
  };

  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between selection:bg-navy selection:text-white w-full overflow-x-hidden font-poppins">
      <Header variant="inner" activePath="/flights" />
      <CategoryPills activeCategory="flights" />
      {initialResult.isDemo && (
        <DemoBanner itemType="flight fares or seat availability" />
      )}

      <main className="w-full flex-1">
        {/* ==================================================================
            Compact Search Header
           ================================================================== */}
        <section className="bg-white border-b border-line px-4 sm:px-6 md:px-12 py-6 w-full">
          <div className="max-w-7xl mx-auto space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <span className="text-xs uppercase tracking-widest text-muted font-mono font-semibold block">
                  Flight Results &bull; {searchParams.trip === "roundtrip" ? "Round Trip" : "One Way"}
                </span>
                <h1 className="text-2xl sm:text-3xl font-bold text-navy flex items-center gap-2 mt-1">
                  <span>{initialResult.origin}</span>
                  <ArrowRight className="w-5 h-5 text-red" />
                  <span>{initialResult.destination}</span>
                </h1>
                <p className="text-xs text-ink/75 mt-0.5">
                  Showing available schedules for {searchParams.date} &bull; {searchParams.pax} {searchParams.pax === 1 ? "Passenger" : "Passengers"}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsFilterOpenMobile(!isFilterOpenMobile)}
                  className="lg:hidden px-4 py-2 rounded-full border border-line bg-ground text-ink text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-navy" />
                  <span>Filters</span>
                </button>
              </div>
            </div>

            {/* Date Strip (7-day provider fares with "Sample" label) */}
            <div className="pt-2 border-t border-line/60 overflow-x-auto">
              <div className="flex items-center gap-2 min-w-max pb-1">
                <div className="flex items-center gap-1 text-xs text-muted font-mono pr-2 border-r border-line shrink-0">
                  <Calendar className="w-3.5 h-3.5 text-navy" />
                  <span>Fares:</span>
                </div>

                {Object.entries(initialResult.dateFares).map(([dateStr, fareInr]) => {
                  const isSelected = dateStr === searchParams.date;
                  const dateObj = new Date(dateStr);
                  const dayName = dateObj.toLocaleDateString("en-US", { weekday: "short" });
                  const dayNum = dateObj.getDate();
                  const monthName = dateObj.toLocaleDateString("en-US", { month: "short" });

                  return (
                    <button
                      key={dateStr}
                      type="button"
                      onClick={() => handleDateSelect(dateStr)}
                      className={`px-3 py-2 rounded-xl text-left border transition-all cursor-pointer flex flex-col items-center min-w-[90px] ${
                        isSelected
                          ? "bg-navy text-white border-navy shadow-xs font-semibold"
                          : "bg-white text-ink border-line hover:border-navy"
                      }`}
                    >
                      <span className="text-[11px] uppercase tracking-wider opacity-90 font-mono">
                        {dayName}, {dayNum} {monthName}
                      </span>
                      <span className="text-xs font-bold mt-0.5">
                        ₹{fareInr.toLocaleString("en-IN")}
                      </span>
                      <span className={`text-[9px] font-mono mt-0.5 ${isSelected ? "text-white/80" : "text-muted"}`}>
                        Sample
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* ==================================================================
            Main Results & Sidebar Layout
           ================================================================== */}
        <section className="px-4 sm:px-6 md:px-12 py-8 max-w-7xl mx-auto w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* ==============================================================
                Filter Sidebar (Desktop & Mobile Drawer)
               ============================================================== */}
            <aside
              className={`lg:col-span-3 bg-white rounded-2xl border border-line p-6 shadow-xs space-y-6 ${
                isFilterOpenMobile ? "block" : "hidden lg:block"
              }`}
            >
              <div className="flex items-center justify-between pb-3 border-b border-line">
                <h2 className="text-sm font-bold text-navy uppercase tracking-wider font-mono flex items-center gap-1.5">
                  <SlidersHorizontal className="w-4 h-4 text-navy" />
                  <span>Filters</span>
                </h2>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="text-xs font-semibold text-red hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset All</span>
                </button>
              </div>

              {/* Stops Filter */}
              <div className="space-y-3 pb-4 border-b border-line">
                <span className="text-xs font-bold text-navy block font-mono uppercase tracking-wider">
                  Stops
                </span>
                <div className="space-y-2 text-xs">
                  {[
                    { id: "all", label: "All Flights" },
                    { id: "0", label: "Direct Flights Only" },
                    { id: "1", label: "1 Stop" },
                    { id: "2+", label: "2+ Stops" }
                  ].map((opt) => (
                    <label key={opt.id} className="flex items-center gap-2.5 cursor-pointer">
                      <input
                        type="radio"
                        name="filter-stops"
                        value={opt.id}
                        checked={activeStops === opt.id}
                        onChange={() => handleStopsSelect(opt.id)}
                        className="w-4 h-4 text-navy focus:ring-navy accent-navy cursor-pointer"
                      />
                      <span className="text-ink">{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Airlines Filter (Fictional carriers only per AGENTS.md §3b) */}
              <div className="space-y-3 pb-4 border-b border-line">
                <span className="text-xs font-bold text-navy block font-mono uppercase tracking-wider">
                  Airlines (Sample Carriers)
                </span>
                <div className="space-y-2 text-xs">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="radio"
                      name="filter-airline"
                      value="all"
                      checked={activeAirline === "all"}
                      onChange={() => handleAirlineSelect("all")}
                      className="w-4 h-4 text-navy focus:ring-navy accent-navy cursor-pointer"
                    />
                    <span className="text-ink">All Carriers</span>
                  </label>

                  {AIRLINE_OPTIONS.map((a) => (
                    <label key={a.code} className="flex items-center gap-2.5 cursor-pointer">
                      <input
                        type="radio"
                        name="filter-airline"
                        value={a.code}
                        checked={activeAirline === a.code}
                        onChange={() => handleAirlineSelect(a.code)}
                        className="w-4 h-4 text-navy focus:ring-navy accent-navy cursor-pointer"
                      />
                      <span className="text-ink">{a.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Price Range Slider */}
              <div className="space-y-3 pb-4 border-b border-line">
                <div className="flex justify-between items-baseline text-xs">
                  <span className="font-bold text-navy font-mono uppercase tracking-wider">
                    Max Price
                  </span>
                  <span className="font-mono text-navy font-semibold">
                    ₹{maxPriceVal.toLocaleString("en-IN")}
                  </span>
                </div>
                <input
                  type="range"
                  min="2000"
                  max="15000"
                  step="500"
                  value={maxPriceVal}
                  onChange={(e) => updateQuery({ maxPrice: e.target.value })}
                  className="w-full h-1.5 bg-ground rounded-lg appearance-none cursor-pointer accent-navy"
                />
                <div className="flex justify-between text-[10px] text-muted font-mono">
                  <span>₹2,000</span>
                  <span>₹15,000</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-ground/80 border border-line/60 text-[11px] text-ink/75 leading-relaxed space-y-1">
                <div className="flex items-center gap-1 font-semibold text-navy">
                  <ShieldCheck className="w-3.5 h-3.5 text-navy" />
                  <span>Fare Transparency</span>
                </div>
                <p>
                  No hidden fees. Every displayed fare includes statutory passenger taxes and baggage allowance.
                </p>
              </div>
            </aside>

            {/* ==============================================================
                Results Center Column
               ============================================================== */}
            <div className="lg:col-span-6 space-y-4">
              {/* Sort Bar */}
              <div className="bg-white rounded-2xl border border-line p-3 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
                <span className="text-muted font-mono font-medium pl-2">
                  {initialResult.totalCount} {initialResult.totalCount === 1 ? "Offer" : "Offers"}
                </span>

                <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Sort flight results">
                  {[
                    { id: "cheapest", label: "Cheapest" },
                    { id: "fastest", label: "Fastest" },
                    { id: "earliest", label: "Earliest" }
                  ].map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => handleSortSelect(s.id as "cheapest" | "fastest" | "earliest")}
                      className={`px-3 py-1.5 rounded-full border transition-all cursor-pointer font-medium ${
                        activeSort === s.id
                          ? "bg-navy text-white border-navy font-semibold shadow-xs"
                          : "bg-ground text-ink border-line hover:bg-white"
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Offer Cards List */}
              {initialResult.offers.length === 0 ? (
                <div className="bg-white rounded-2xl border border-line p-10 text-center space-y-4 shadow-xs">
                  <div className="w-12 h-12 rounded-full bg-ground border border-line flex items-center justify-center mx-auto text-navy">
                    <Plane className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-navy">
                    No flights matching your search filters.
                  </h3>
                  <p className="text-xs text-muted max-w-sm mx-auto">
                    Try clearing stops or airline filters, or selecting an adjacent travel date on the fare calendar.
                  </p>
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="px-5 py-2.5 rounded-full bg-navy text-white text-xs font-semibold hover:bg-navy/90 transition-all cursor-pointer"
                  >
                    Reset All Filters
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {initialResult.offers.map((offer) => {
                    const isSelected = offer.id === selectedOfferId;

                    return (
                      <div
                        key={offer.id}
                        onClick={() => setSelectedOfferId(offer.id)}
                        className={`bg-white rounded-2xl border transition-all p-5 shadow-xs flex flex-col justify-between gap-4 cursor-pointer hover:border-navy ${
                          isSelected
                            ? "border-navy ring-1 ring-navy/20"
                            : "border-line"
                        }`}
                      >
                        {/* Top: Airline & Stops Badge */}
                        <div className="flex items-center justify-between border-b border-line/60 pb-3">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-lg bg-navy/10 flex items-center justify-center text-navy font-mono font-bold text-xs">
                              {offer.airlineCode}
                            </div>
                            <div>
                              <span className="text-xs font-bold text-navy block">
                                {offer.airline}
                              </span>
                              <span className="text-[10px] text-muted font-mono">
                                {offer.segments[0]?.flightNumber} &bull; {offer.segments[0]?.aircraft}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-mono text-ink/70 bg-ground px-2 py-0.5 rounded border border-line">
                              {offer.stops === 0
                                ? "Non-stop"
                                : `${offer.stops} ${offer.stops === 1 ? "Stop" : "Stops"}`}
                            </span>
                            <span className="text-[10px] font-mono text-white bg-navy px-2 py-0.5 rounded">
                              Sample
                            </span>
                          </div>
                        </div>

                        {/* Middle: Times & Route */}
                        <div className="grid grid-cols-3 items-center text-center py-2">
                          <div className="text-left">
                            <span className="text-xl sm:text-2xl font-bold text-navy block">
                              {offer.departureTime}
                            </span>
                            <span className="text-xs font-mono font-semibold text-ink/80 block">
                              {offer.origin}
                            </span>
                          </div>

                          <div className="flex flex-col items-center">
                            <span className="text-[11px] text-muted font-mono mb-1">
                              {offer.duration}
                            </span>
                            <div className="w-full flex items-center gap-1">
                              <div className="h-[1.5px] bg-line flex-1"></div>
                              <Plane className="w-3.5 h-3.5 text-navy shrink-0" />
                              <div className="h-[1.5px] bg-line flex-1"></div>
                            </div>
                            <span className="text-[10px] text-muted mt-1">
                              {offer.stops === 0
                                ? "Direct"
                                : `Via ${offer.stopoverAirports?.join(", ")}`}
                            </span>
                          </div>

                          <div className="text-right">
                            <span className="text-xl sm:text-2xl font-bold text-navy block">
                              {offer.arrivalTime}
                            </span>
                            <span className="text-xs font-mono font-semibold text-ink/80 block">
                              {offer.destination}
                            </span>
                          </div>
                        </div>

                        {/* Bottom: Fare & Actions */}
                        <div className="pt-3 border-t border-line/60 flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <span className="text-[10px] text-muted uppercase font-mono block">
                              Total Fare (Sample)
                            </span>
                            <div className="flex items-baseline gap-1">
                              <span className="text-lg sm:text-xl font-extrabold text-navy">
                                ₹{offer.price.totalInr.toLocaleString("en-IN")}
                              </span>
                              <span className="text-[10px] text-muted font-mono">
                                Sample
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <Link href={`/flights/${offer.id}`}>
                              <PillButton
                                variant="outline"
                                size="sm"
                                className="text-xs font-semibold px-4 cursor-pointer"
                              >
                                Details
                              </PillButton>
                            </Link>
                            <Link href={`/flights/${offer.id}/book`}>
                              <PillButton
                                variant="blue"
                                size="sm"
                                className="text-xs font-semibold px-4 cursor-pointer"
                              >
                                Book Now
                              </PillButton>
                            </Link>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* ==============================================================
                Right Column: Sticky Selection Summary (Matches Lead Screens)
               ============================================================== */}
            <aside className="hidden lg:block lg:col-span-3 sticky top-20">
              <div className="bg-white rounded-2xl border border-line p-6 shadow-xs space-y-4">
                <span className="text-xs uppercase tracking-wider text-muted font-mono font-semibold block border-b border-line pb-2">
                  Fare Details Summary
                </span>

                {selectedOffer ? (
                  <div className="space-y-4">
                    <div>
                      <span className="text-xs font-bold text-navy block">
                        {selectedOffer.airline}
                      </span>
                      <p className="text-xs text-muted">
                        {selectedOffer.origin} &rarr; {selectedOffer.destination} &bull; {selectedOffer.segments[0]?.flightNumber}
                      </p>
                    </div>

                    <div className="space-y-2 py-3 border-t border-b border-line text-xs">
                      <div className="flex justify-between">
                        <span className="text-ink/75">Base Fare:</span>
                        <span className="font-mono text-ink">
                          ₹{Math.round(selectedOffer.price.baseFarePaise / 100).toLocaleString("en-IN")}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-ink/75">Taxes &amp; Airport Fees:</span>
                        <span className="font-mono text-ink">
                          ₹{Math.round(selectedOffer.price.taxesPaise / 100).toLocaleString("en-IN")}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-ink/75">Statutory Surcharge:</span>
                        <span className="font-mono text-ink">
                          ₹{Math.round(selectedOffer.price.feesPaise / 100).toLocaleString("en-IN")}
                        </span>
                      </div>
                      <div className="flex justify-between font-bold text-navy pt-2 border-t border-line/60">
                        <span>Total Fare (Sample):</span>
                        <span className="font-mono text-sm">
                          ₹{selectedOffer.price.totalInr.toLocaleString("en-IN")}
                        </span>
                      </div>
                    </div>

                    <div className="text-[11px] text-muted space-y-1">
                      <p>&bull; {selectedOffer.baggage.cabin}</p>
                      <p>&bull; {selectedOffer.baggage.checkin}</p>
                    </div>

                    <Link href={`/flights/${selectedOffer.id}/book`} className="block w-full">
                      <PillButton
                        variant="blue"
                        size="md"
                        className="w-full text-xs font-semibold py-2.5 shadow-xs"
                      >
                        Book Selected Flight
                      </PillButton>
                    </Link>
                  </div>
                ) : (
                  <div className="py-8 text-center text-xs text-muted space-y-2">
                    <Info className="w-5 h-5 mx-auto text-muted/60" />
                    <p>Select an offer from the results list to view detailed fare breakdown.</p>
                  </div>
                )}
              </div>
            </aside>
          </div>
        </section>
      </main>

      <ContextualWhatsApp destinationName="Flight Search Desk" />
      <Footer />
    </div>
  );
}
