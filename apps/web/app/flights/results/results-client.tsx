"use client";

import React, { useEffect, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Header, CategoryPills, Footer, PillButton } from "@letgetgo/ui";
import { DemoBanner } from "../../../components/demo-banner";
import { FlightSearchBand } from "../../../components/flight-search-band";
import { ContextualWhatsApp } from "../../../components/contextual-whatsapp";
import type { DepartureTimeWindow, FlightOffer, FlightSearchResult } from "@letgetgo/db";
import {
  Plane,
  ArrowRight,
  SlidersHorizontal,
  Calendar,
  RotateCcw,
  X,
  Loader2
} from "lucide-react";

export interface FlightsResultsClientProps {
  initialResult: FlightSearchResult;
  searchParams: {
    from: string;
    to: string;
    date: string;
    returnDate?: string;
    pax: number;
    trip: "oneway" | "roundtrip";
    stops?: string;
    airline?: string;
    sort?: "cheapest" | "fastest" | "earliest" | "reset";
    maxPrice?: number;
    dep?: DepartureTimeWindow;
  };
  showGateways?: boolean;
}

const AIRLINE_OPTIONS = [
  { code: "SA", name: "Sample Air (SA)" },
  { code: "ES", name: "Emerald Skies (ES)" },
  { code: "MS", name: "Malabar Skyways (MS)" },
  { code: "CW", name: "Coastal Wings (CW)" }
];

const KERALA_GATEWAYS = [
  {
    code: "COK",
    city: "Kochi (Cochin)",
    airport: "Cochin International Airport",
    hubFor: "Munnar, Alappuzha backwaters, Fort Kochi heritage"
  },
  {
    code: "TRV",
    city: "Thiruvananthapuram",
    airport: "Trivandrum International Airport",
    hubFor: "Kovalam, Varkala cliff beaches, Ponmudi hills"
  },
  {
    code: "CCJ",
    city: "Kozhikode (Calicut)",
    airport: "Calicut International Airport",
    hubFor: "Wayanad rainforest, Beypore shipyard, Malabar food"
  },
  {
    code: "CNN",
    city: "Kannur",
    airport: "Kannur International Airport",
    hubFor: "Bekal Fort, Theyyam traditions, North Malabar"
  }
];

function parseDurationMinutes(duration: string): number {
  const hoursMatch = duration.match(/(\d+)\s*h/i);
  const minsMatch = duration.match(/(\d+)\s*m/i);
  const h = hoursMatch ? parseInt(hoursMatch[1]!, 10) : 0;
  const m = minsMatch ? parseInt(minsMatch[1]!, 10) : 0;
  return h * 60 + m;
}

function getDepartureWindow(timeStr: string): "morning" | "afternoon" | "evening" {
  const hour = parseInt(timeStr.split(":")[0] || "0", 10);
  if (hour < 12) return "morning";
  if (hour < 18) return "afternoon";
  return "evening";
}

function parseAirlineFilter(raw?: string | null): string[] {
  if (!raw || raw === "all") return [];
  return raw
    .split(",")
    .map((s) => s.trim().toUpperCase())
    .filter(Boolean);
}

export function FlightsResultsClient({
  initialResult,
  searchParams,
  showGateways = false
}: FlightsResultsClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const liveSearch = useSearchParams();
  const [isDatePending, startDateTransition] = useTransition();

  const [isFilterOpenMobile, setIsFilterOpenMobile] = useState(false);

  // Filter state kept synchronized with URL search params via window.history.replaceState
  const [activeStops, setActiveStops] = useState<string>(searchParams.stops || "all");
  const [selectedAirlines, setSelectedAirlines] = useState<string[]>(() =>
    parseAirlineFilter(searchParams.airline)
  );
  const [maxPriceVal, setMaxPriceVal] = useState<number>(searchParams.maxPrice || 20000);
  const [activeDepWindow, setActiveDepWindow] = useState<DepartureTimeWindow>(
    searchParams.dep || "all"
  );
  const [activeSort, setActiveSort] = useState<"cheapest" | "fastest" | "earliest">(
    searchParams.sort && searchParams.sort !== "reset" ? searchParams.sort : "cheapest"
  );

  // Sync filters when URL changes via Next navigation, Back/Forward, or replaceState
  useEffect(() => {
    const syncFromParams = (sp: URLSearchParams) => {
      setActiveStops(sp.get("stops") || "all");
      setSelectedAirlines(parseAirlineFilter(sp.get("airline")));
      const rawMax = sp.get("maxPrice");
      setMaxPriceVal(rawMax ? parseInt(rawMax, 10) || 20000 : 20000);
      const rawDep = sp.get("dep");
      setActiveDepWindow(
        rawDep === "morning" || rawDep === "afternoon" || rawDep === "evening"
          ? rawDep
          : "all"
      );
      const rawSort = sp.get("sort");
      setActiveSort(
        rawSort === "fastest" || rawSort === "earliest" || rawSort === "cheapest"
          ? rawSort
          : "cheapest"
      );
    };

    syncFromParams(new URLSearchParams(liveSearch.toString()));

    const onPopState = () => {
      syncFromParams(new URLSearchParams(window.location.search));
    };

    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [liveSearch]);

  // Also close mobile filter drawer with Escape
  useEffect(() => {
    if (!isFilterOpenMobile) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsFilterOpenMobile(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isFilterOpenMobile]);

  const replaceUrlFilterParams = (updates: Record<string, string | undefined>) => {
    if (typeof window === "undefined") return;
    const current = new URLSearchParams(window.location.search);

    Object.entries(updates).forEach(([key, val]) => {
      if (!val || val === "all" || val === "reset") {
        current.delete(key);
      } else {
        current.set(key, val);
      }
    });

    const queryStr = current.toString();
    const targetUrl = queryStr ? `${pathname}?${queryStr}` : pathname;
    window.history.replaceState(window.history.state, "", targetUrl);
  };

  const handleStopsSelect = (stops: string) => {
    setActiveStops(stops);
    replaceUrlFilterParams({ stops });
  };

  const handleAirlineToggle = (code: string) => {
    const next = selectedAirlines.includes(code)
      ? selectedAirlines.filter((c) => c !== code)
      : [...selectedAirlines, code];
    setSelectedAirlines(next);
    replaceUrlFilterParams({
      airline: next.length > 0 ? next.join(",") : undefined
    });
  };

  const handlePriceChange = (value: number) => {
    setMaxPriceVal(value);
    replaceUrlFilterParams({
      maxPrice: value >= 20000 ? undefined : String(value)
    });
  };

  const handleDepartureWindowSelect = (dep: DepartureTimeWindow) => {
    setActiveDepWindow(dep);
    replaceUrlFilterParams({ dep });
  };

  const handleSortSelect = (sort: "cheapest" | "fastest" | "earliest") => {
    setActiveSort(sort);
    replaceUrlFilterParams({ sort });
  };

  const handleResetFilters = () => {
    setActiveStops("all");
    setSelectedAirlines([]);
    setMaxPriceVal(20000);
    setActiveDepWindow("all");
    setActiveSort("cheapest");
    replaceUrlFilterParams({
      stops: undefined,
      airline: undefined,
      maxPrice: undefined,
      dep: undefined,
      sort: undefined
    });
  };

  const handleDateSelect = (newDate: string) => {
    const current = new URLSearchParams(liveSearch.toString());
    current.set("from", searchParams.from);
    current.set("to", searchParams.to);
    current.set("date", newDate);
    current.set("pax", String(searchParams.pax));
    current.set("trip", searchParams.trip);
    const dest = pathname === "/flights/results" ? "/flights/results" : "/flights";
    startDateTransition(() => {
      router.push(`${dest}?${current.toString()}`);
    });
  };

  const filteredOffers: FlightOffer[] = useMemo(() => {
    let list = [...initialResult.offers];

    if (activeStops !== "all") {
      if (activeStops === "0") {
        list = list.filter((o) => o.stops === 0);
      } else if (activeStops === "1") {
        list = list.filter((o) => o.stops === 1);
      } else if (activeStops === "2+") {
        list = list.filter((o) => o.stops >= 2);
      }
    }

    if (selectedAirlines.length > 0) {
      list = list.filter((o) => selectedAirlines.includes(o.airlineCode));
    }

    if (maxPriceVal < 20000) {
      list = list.filter((o) => o.price.totalInr <= maxPriceVal);
    }

    if (activeDepWindow !== "all") {
      list = list.filter((o) => getDepartureWindow(o.departureTime) === activeDepWindow);
    }

    if (activeSort === "cheapest") {
      list.sort((a, b) => a.price.totalInr - b.price.totalInr);
    } else if (activeSort === "fastest") {
      list.sort((a, b) => parseDurationMinutes(a.duration) - parseDurationMinutes(b.duration));
    } else if (activeSort === "earliest") {
      list.sort((a, b) => a.departureTime.localeCompare(b.departureTime));
    }

    return list;
  }, [initialResult.offers, activeStops, selectedAirlines, maxPriceVal, activeDepWindow, activeSort]);

  const dateFareEntries = Object.entries(initialResult.dateFares || {});

  const filterSidebarContent = (
    <div className="space-y-5">
      <div className="flex items-center justify-between pb-3 border-b border-line">
        <h2 className="text-sm font-bold text-navy flex items-center gap-1.5">
          <SlidersHorizontal className="w-4 h-4 text-navy" aria-hidden="true" />
          <span>Filter Flights</span>
        </h2>
        <button
          type="button"
          onClick={handleResetFilters}
          className="text-xs font-semibold text-red hover:underline flex items-center gap-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
        >
          <RotateCcw className="w-3 h-3" aria-hidden="true" />
          <span>Reset All</span>
        </button>
      </div>

      {/* Airlines Filter (Text + IATA code, no logos) */}
      <fieldset className="space-y-2.5 pb-4 border-b border-line">
        <legend className="text-xs font-bold text-navy uppercase tracking-wider mb-1">
          Airlines
        </legend>
        <div className="space-y-2 text-xs">
          {AIRLINE_OPTIONS.map((a) => (
            <label key={a.code} className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedAirlines.includes(a.code)}
                onChange={() => handleAirlineToggle(a.code)}
                className="w-4 h-4 rounded text-navy accent-navy cursor-pointer"
              />
              <span className="text-ink">{a.name}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {/* Price Range */}
      <div className="space-y-2.5 pb-4 border-b border-line">
        <div className="flex justify-between items-baseline text-xs">
          <label htmlFor="filter-max-price" className="font-bold text-navy uppercase tracking-wider">
            Price Range
          </label>
          <span className="font-mono text-navy font-semibold">
            {maxPriceVal >= 20000 ? "All" : `Up to ₹${maxPriceVal.toLocaleString("en-IN")}`}
          </span>
        </div>
        <input
          id="filter-max-price"
          type="range"
          min="2000"
          max="20000"
          step="500"
          value={maxPriceVal}
          onChange={(e) => handlePriceChange(Number(e.target.value))}
          className="w-full h-1.5 bg-ground rounded-lg appearance-none cursor-pointer accent-navy"
        />
        <div className="grid grid-cols-2 gap-1.5 text-[11px] pt-1">
          {[
            { max: 4000, label: "Up to ₹4,000" },
            { max: 6000, label: "Up to ₹6,000" },
            { max: 10000, label: "Up to ₹10,000" },
            { max: 20000, label: "All fares" }
          ].map((preset) => (
            <button
              key={preset.max}
              type="button"
              onClick={() => handlePriceChange(preset.max)}
              className={`px-2 py-1 rounded-lg border text-left transition-colors cursor-pointer ${
                maxPriceVal === preset.max
                  ? "border-navy bg-navy/5 text-navy font-semibold"
                  : "border-line bg-white text-muted hover:text-ink"
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Stops Filter */}
      <fieldset className="space-y-2.5 pb-4 border-b border-line">
        <legend className="text-xs font-bold text-navy uppercase tracking-wider mb-1">
          Stops
        </legend>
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
                className="w-4 h-4 text-navy accent-navy cursor-pointer"
              />
              <span className="text-ink">{opt.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {/* Departure Time Filter */}
      <fieldset className="space-y-2.5">
        <legend className="text-xs font-bold text-navy uppercase tracking-wider mb-1">
          Departure Time
        </legend>
        <div className="space-y-2 text-xs">
          {[
            { id: "all", label: "Any time" },
            { id: "morning", label: "Morning (Before 12:00)" },
            { id: "afternoon", label: "Afternoon (12:00 – 17:59)" },
            { id: "evening", label: "Evening (18:00+)" }
          ].map((opt) => (
            <label key={opt.id} className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="radio"
                name="filter-departure-window"
                value={opt.id}
                checked={activeDepWindow === opt.id}
                onChange={() => handleDepartureWindowSelect(opt.id as DepartureTimeWindow)}
                className="w-4 h-4 text-navy accent-navy cursor-pointer"
              />
              <span className="text-ink">{opt.label}</span>
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );

  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between selection:bg-navy selection:text-white w-full overflow-x-hidden font-poppins">
      <Header variant="inner" activePath="/flights" />
      <CategoryPills activeCategory="flights" />
      {initialResult.isDemo && (
        <DemoBanner itemType="flight fares or seat availability" />
      )}

      <main className="w-full flex-1">
        {/* Compact White Search Row under Header & CategoryPills */}
        <section className="bg-white border-b border-line px-4 sm:px-6 lg:px-10 py-4 w-full">
          <div className="max-w-7xl mx-auto space-y-3">
            <FlightSearchBand
              key={`${searchParams.from}-${searchParams.to}-${searchParams.date}-${searchParams.returnDate || ""}-${searchParams.pax}-${searchParams.trip}`}
              initialOrigin={searchParams.from}
              initialDestination={searchParams.to}
              initialDate={searchParams.date}
              initialReturnDate={searchParams.returnDate || ""}
              initialPax={searchParams.pax}
              initialTripType={searchParams.trip}
            />

            {/* Date Fare Strip (rendered ONLY if provider returned fares per date) */}
            {dateFareEntries.length > 0 && (
              <div className="pt-2 border-t border-line/60 overflow-x-auto">
                <div className="flex items-center gap-2 min-w-max pb-1">
                  <div className="flex items-center gap-1 text-xs text-muted pr-2 border-r border-line shrink-0">
                    <Calendar className="w-3.5 h-3.5 text-navy" aria-hidden="true" />
                    <span>Fares:</span>
                  </div>

                  {dateFareEntries.map(([dateStr, fareInr]) => {
                    const isSelected = dateStr === searchParams.date;
                    const dateObj = new Date(dateStr);
                    const dayName = dateObj.toLocaleDateString("en-IN", { weekday: "short" });
                    const dayNum = dateObj.getDate();
                    const monthName = dateObj.toLocaleDateString("en-IN", { month: "short" });

                    return (
                      <button
                        key={dateStr}
                        type="button"
                        disabled={isDatePending}
                        onClick={() => handleDateSelect(dateStr)}
                        className={`px-3 py-1.5 rounded-xl text-left border transition-colors cursor-pointer flex flex-col items-center min-w-[88px] ${
                          isSelected
                            ? "bg-navy text-white border-navy font-semibold"
                            : "bg-white text-ink border-line hover:border-navy"
                        }`}
                      >
                        <span className="text-[11px] uppercase tracking-wider">
                          {dayName}, {dayNum} {monthName}
                        </span>
                        <span className="text-xs font-bold mt-0.5">
                          ₹{fareInr.toLocaleString("en-IN")}
                        </span>
                        {initialResult.isDemo && (
                          <span
                            className={`text-[10px] ${
                              isSelected ? "text-white/80" : "text-muted"
                            }`}
                          >
                            Sample
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Two-Column Results Layout (Filter Sidebar on Left + Result List on Right) */}
        <section className="px-4 sm:px-6 lg:px-10 py-6 max-w-7xl mx-auto w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Sticky Filter Sidebar on Desktop */}
            <aside
              aria-label="Flight filters"
              className="hidden lg:block lg:col-span-3 lg:sticky lg:top-20 bg-white rounded-2xl border border-line p-5 shadow-xs"
            >
              {filterSidebarContent}
            </aside>

            {/* Right Column: Results List */}
            <div className="lg:col-span-9 space-y-4">
              {/* Top Sort & Mobile Filter Drawer Trigger */}
              <div className="bg-white rounded-2xl border border-line p-3.5 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsFilterOpenMobile(true)}
                    className="lg:hidden inline-flex items-center gap-1.5 rounded-full border border-line bg-ground px-3.5 py-1.5 text-xs font-semibold text-navy hover:bg-line/40 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Filters</span>
                  </button>
                  <h1 className="text-sm font-bold text-navy flex items-center gap-1.5">
                    <span>{initialResult.origin}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-red" aria-hidden="true" />
                    <span>{initialResult.destination}</span>
                    <span className="text-xs font-normal text-muted ml-1">
                      &bull; {filteredOffers.length}{" "}
                      {filteredOffers.length === 1 ? "flight" : "flights"} ({searchParams.date},{" "}
                      {searchParams.pax} {searchParams.pax === 1 ? "passenger" : "passengers"})
                    </span>
                  </h1>
                </div>

                <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Sort flights">
                  {[
                    { id: "cheapest", label: "Cheapest" },
                    { id: "fastest", label: "Fastest" },
                    { id: "earliest", label: "Earliest" }
                  ].map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => handleSortSelect(s.id as "cheapest" | "fastest" | "earliest")}
                      className={`px-3 py-1.5 rounded-full border transition-colors cursor-pointer font-medium ${
                        activeSort === s.id
                          ? "bg-navy text-white border-navy font-semibold"
                          : "bg-ground text-ink border-line hover:bg-white"
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {isDatePending && (
                <div
                  role="status"
                  aria-live="polite"
                  className="bg-white border border-line rounded-2xl px-4 py-3 text-xs font-medium text-navy flex items-center gap-2"
                >
                  <Loader2 className="w-4 h-4 animate-spin motion-reduce:hidden" aria-hidden="true" />
                  <span>Loading schedules for selected date...</span>
                </div>
              )}

              {/* Offer Cards or Empty State */}
              {filteredOffers.length === 0 ? (
                <div className="bg-white rounded-2xl border border-line p-10 text-center space-y-4 shadow-xs">
                  <div className="w-12 h-12 rounded-full bg-ground border border-line flex items-center justify-center mx-auto text-navy">
                    <Plane className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <h2 className="text-lg font-bold text-navy">
                    No flights matching your filters
                  </h2>
                  <p className="text-xs text-muted max-w-sm mx-auto">
                    Try clearing airline, stops, price, or departure time filters to view all schedules on this route.
                  </p>
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="px-5 py-2.5 rounded-full bg-navy text-white text-xs font-semibold hover:bg-navy/90 transition-colors cursor-pointer"
                  >
                    Reset All Filters
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredOffers.map((offer) => (
                    <article
                      key={offer.id}
                      data-testid={`flight-offer-${offer.id}`}
                      className="bg-white rounded-2xl border border-line p-4 sm:p-5 shadow-xs hover:border-navy transition-colors"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        {/* Carrier Text + IATA Code Badge (no logos) */}
                        <div className="flex items-center gap-3 sm:w-44 shrink-0">
                          <div className="w-9 h-9 rounded-full bg-ground border border-line flex items-center justify-center text-navy font-mono font-bold text-xs shrink-0">
                            {offer.airlineCode}
                          </div>
                          <div className="min-w-0">
                            <span className="text-xs font-bold text-navy block truncate">
                              {offer.airline} ({offer.airlineCode})
                            </span>
                            <span className="text-[11px] text-muted font-mono block">
                              {offer.segments[0]?.flightNumber} &bull;{" "}
                              {offer.segments[0]?.aircraft}
                            </span>
                          </div>
                        </div>

                        {/* Departure / Duration / Arrival */}
                        <div className="flex-1 grid grid-cols-3 items-center gap-2 text-center">
                          <div className="text-left">
                            <span className="text-lg sm:text-xl font-bold text-navy block">
                              {offer.departureTime}
                            </span>
                            <span className="text-xs font-mono text-muted">
                              {offer.origin}
                            </span>
                          </div>

                          <div className="flex flex-col items-center">
                            <span className="text-[11px] text-muted font-mono">
                              {offer.duration}
                            </span>
                            <div className="w-full flex items-center gap-1 my-1">
                              <div className="h-px bg-line flex-1" />
                              <ArrowRight className="w-3 h-3 text-muted shrink-0" aria-hidden="true" />
                              <div className="h-px bg-line flex-1" />
                            </div>
                            <span className="text-[11px] text-ink/75">
                              {offer.stops === 0
                                ? "Non-stop"
                                : `${offer.stops} ${
                                    offer.stops === 1 ? "Stop" : "Stops"
                                  }${
                                    offer.stopoverAirports?.length
                                      ? ` (${offer.stopoverAirports.join(", ")})`
                                      : ""
                                  }`}
                            </span>
                          </div>

                          <div className="text-right">
                            <span className="text-lg sm:text-xl font-bold text-navy block">
                              {offer.arrivalTime}
                            </span>
                            <span className="text-xs font-mono text-muted">
                              {offer.destination}
                            </span>
                          </div>
                        </div>

                        {/* Price + Sample Badge + Book Now + Details */}
                        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 pt-3 sm:pt-0 border-t sm:border-t-0 border-line/60 sm:w-44 shrink-0">
                          <div className="text-left sm:text-right">
                            <div className="flex items-center sm:justify-end gap-1.5">
                              <span className="text-lg font-extrabold text-navy">
                                ₹{offer.price.totalInr.toLocaleString("en-IN")}
                              </span>
                              {offer.isDemo && (
                                <span className="text-[10px] font-mono text-white bg-navy px-1.5 py-0.5 rounded">
                                  Sample
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-muted block">
                              Total for {searchParams.pax}{" "}
                              {searchParams.pax === 1 ? "passenger" : "passengers"}
                            </span>
                          </div>

                          <div className="flex sm:flex-col items-center sm:items-end gap-2 sm:gap-1">
                            <Link
                              href={`/flights/${offer.id}/book?pax=${searchParams.pax}`}
                              className="inline-flex items-center justify-center rounded-full bg-navy px-4 py-1.5 text-xs font-semibold text-white hover:bg-navy/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue whitespace-nowrap"
                            >
                              Book Now
                            </Link>
                            <Link
                              href={`/flights/${offer.id}?pax=${searchParams.pax}`}
                              className="text-xs font-medium text-blue hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
                            >
                              Details
                            </Link>
                          </div>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Single Deduplicated Kerala Airport Gateways Section (only rendered when showGateways=true, no invented static fares) */}
        {showGateways && (
          <section className="bg-white border-t border-line px-4 sm:px-6 lg:px-10 py-10 w-full">
            <div className="max-w-7xl mx-auto space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between border-b border-line pb-3 gap-2">
                <div>
                  <h2 className="text-xl font-bold text-navy">Kerala Airport Gateways</h2>
                  <p className="text-xs text-muted mt-1">
                    Choose the closest international airport to your Kerala itinerary.
                  </p>
                </div>
                <span className="text-xs font-mono text-muted">4 International Airports</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {KERALA_GATEWAYS.map((gateway) => (
                  <div
                    key={gateway.code}
                    className="bg-ground/40 rounded-2xl border border-line p-5 flex flex-col justify-between gap-4"
                  >
                    <div>
                      <span className="text-xs font-mono font-bold text-navy bg-white px-2.5 py-1 rounded-md border border-line inline-block mb-2">
                        {gateway.code}
                      </span>
                      <h3 className="text-base font-bold text-navy">{gateway.city}</h3>
                      <p className="text-xs text-muted mt-0.5">{gateway.airport}</p>
                      <p className="text-xs text-ink/80 mt-2 leading-relaxed">{gateway.hubFor}</p>
                    </div>

                    <Link
                      href={`/flights?from=DEL&to=${gateway.code}&date=${searchParams.date}&pax=${searchParams.pax}&trip=oneway`}
                    >
                      <PillButton variant="outline" size="sm" className="text-xs w-full">
                        Search DEL &rarr; {gateway.code}
                      </PillButton>
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Mobile Filter Drawer */}
      {isFilterOpenMobile && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Filter flights drawer"
        >
          <div
            className="fixed inset-0 bg-ink/50"
            onClick={() => setIsFilterOpenMobile(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-80 max-w-[85vw] h-full bg-white border-r border-line p-5 overflow-y-auto shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-line">
                <span className="text-sm font-bold text-navy">Filters</span>
                <button
                  type="button"
                  onClick={() => setIsFilterOpenMobile(false)}
                  aria-label="Close filters"
                  className="p-1.5 rounded-lg border border-line text-ink hover:bg-ground"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
              {filterSidebarContent}
            </div>

            <div className="pt-4 mt-6 border-t border-line">
              <button
                type="button"
                onClick={() => setIsFilterOpenMobile(false)}
                className="w-full rounded-full bg-navy py-2.5 text-xs font-semibold text-white hover:bg-navy/90"
              >
                Show {filteredOffers.length}{" "}
                {filteredOffers.length === 1 ? "flight" : "flights"}
              </button>
            </div>
          </div>
        </div>
      )}

      <ContextualWhatsApp destinationName="Flights Desk" />
      <Footer />
    </div>
  );
}
