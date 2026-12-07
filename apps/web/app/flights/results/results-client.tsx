"use client";

import React, { useEffect, useMemo, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Header, CategoryPills, Footer } from "@letgetgo/ui";
import { DemoBanner } from "../../../components/demo-banner";
import { FlightSearchBand } from "../../../components/flight-search-band";
import { FlightFiltersSidebar } from "../../../components/flight-filters-sidebar";
import { FlightFilterDrawer } from "../../../components/flight-filter-drawer";
import { FlightFareCalendar } from "../../../components/flight-fare-calendar";
import { FlightResultCard } from "../../../components/flight-result-card";
import { FlightGatewaysSection } from "../../../components/flight-gateways-section";
import { ContextualWhatsApp } from "../../../components/contextual-whatsapp";
import {
  formatFlightDateReadable,
  getTimeWindowForTime,
  matchesStopsFilter,
  normalizeFlightSort,
  parseDepartureWindowParam,
  parseStopsParam,
  sortFlightOffers,
  type CanonicalFlightSort,
  type DepartureTimeWindow,
  type FlightOffer,
  type FlightSearchResult
} from "@letgetgo/db";
import { Plane, ArrowRight, ArrowUp, SlidersHorizontal, Loader2 } from "lucide-react";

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
    sort?: CanonicalFlightSort;
    maxPrice?: number;
    dep?: DepartureTimeWindow;
  };
  showGateways?: boolean;
}

const SORT_OPTIONS: Array<{ id: CanonicalFlightSort; label: string }> = [
  { id: "departure", label: "Departure" },
  { id: "duration", label: "Duration" },
  { id: "arrival", label: "Arrival" },
  { id: "price", label: "Price" },
  { id: "recommended", label: "Recommended" }
];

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

  const { minFareInr, maxFareInr } = useMemo(() => {
    if (initialResult.offers.length === 0) return { minFareInr: 0, maxFareInr: 0 };
    const fares = initialResult.offers.map((o) => o.price.totalInr);
    return { minFareInr: Math.min(...fares), maxFareInr: Math.max(...fares) };
  }, [initialResult.offers]);

  const [selectedStops, setSelectedStops] = useState<string[]>(() => parseStopsParam(searchParams.stops));
  const [selectedAirlines, setSelectedAirlines] = useState<string[]>(() => parseAirlineFilter(searchParams.airline));
  const [maxPriceVal, setMaxPriceVal] = useState<number | null>(searchParams.maxPrice ?? null);
  const [activeDepWindow, setActiveDepWindow] = useState<DepartureTimeWindow>(searchParams.dep || "all");
  const [activeRetWindow, setActiveRetWindow] = useState<DepartureTimeWindow>("all");
  const [hideMultiCheckIn, setHideMultiCheckIn] = useState(false);
  const [activeSort, setActiveSort] = useState<CanonicalFlightSort>(searchParams.sort || "recommended");

  useEffect(() => {
    const syncFromParams = (sp: URLSearchParams) => {
      setSelectedStops(parseStopsParam(sp.get("stops")));
      setSelectedAirlines(parseAirlineFilter(sp.get("airline")));
      const rawMax = sp.get("maxPrice");
      setMaxPriceVal(rawMax ? parseInt(rawMax, 10) || null : null);
      setActiveDepWindow(parseDepartureWindowParam(sp.get("dep")));
      setActiveRetWindow(parseDepartureWindowParam(sp.get("retDep")));
      setHideMultiCheckIn(sp.get("multiCheckIn") === "0");
      setActiveSort(normalizeFlightSort(sp.get("sort")));
    };
    syncFromParams(new URLSearchParams(liveSearch.toString()));
    const onPopState = () => syncFromParams(new URLSearchParams(window.location.search));
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [liveSearch]);

  useEffect(() => {
    if (!isFilterOpenMobile) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsFilterOpenMobile(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isFilterOpenMobile]);

  const replaceUrlFilterParams = (updates: Record<string, string | undefined>) => {
    if (typeof window === "undefined") return;
    const current = new URLSearchParams(window.location.search);
    Object.entries(updates).forEach(([key, val]) => {
      if (!val || val === "all" || val === "reset") current.delete(key);
      else current.set(key, val);
    });
    const queryStr = current.toString();
    window.history.replaceState(window.history.state, "", queryStr ? `${pathname}?${queryStr}` : pathname);
  };

  const handleStopToggle = (stopCode: string) => {
    const next = selectedStops.includes(stopCode)
      ? selectedStops.filter((s) => s !== stopCode)
      : [...selectedStops, stopCode];
    setSelectedStops(next);
    replaceUrlFilterParams({ stops: next.length > 0 ? next.join(",") : undefined });
  };

  const handleAirlineToggle = (code: string) => {
    const next = selectedAirlines.includes(code)
      ? selectedAirlines.filter((c) => c !== code)
      : [...selectedAirlines, code];
    setSelectedAirlines(next);
    replaceUrlFilterParams({ airline: next.length > 0 ? next.join(",") : undefined });
  };

  const handlePriceChange = (value: number) => {
    const next = value >= maxFareInr ? null : value;
    setMaxPriceVal(next);
    replaceUrlFilterParams({ maxPrice: next !== null ? String(next) : undefined });
  };

  const handleResetFilters = () => {
    setSelectedStops([]);
    setSelectedAirlines([]);
    setMaxPriceVal(null);
    setActiveDepWindow("all");
    setActiveRetWindow("all");
    setHideMultiCheckIn(false);
    setActiveSort("recommended");
    replaceUrlFilterParams({
      stops: undefined,
      airline: undefined,
      maxPrice: undefined,
      dep: undefined,
      retDep: undefined,
      multiCheckIn: undefined,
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
    startDateTransition(() => router.push(`${dest}?${current.toString()}`));
  };

  const filteredOffers: FlightOffer[] = useMemo(() => {
    let list = [...initialResult.offers];
    if (hideMultiCheckIn) list = list.filter((o) => !o.multiFlightCheckIn);
    if (selectedStops.length > 0) list = list.filter((o) => matchesStopsFilter(o.stops, selectedStops));
    if (selectedAirlines.length > 0) list = list.filter((o) => selectedAirlines.includes(o.airlineCode));
    if (maxPriceVal !== null && maxFareInr > minFareInr && maxPriceVal < maxFareInr) {
      list = list.filter((o) => o.price.totalInr <= maxPriceVal);
    }
    if (activeDepWindow !== "all") {
      list = list.filter((o) => getTimeWindowForTime(o.departureTime) === activeDepWindow);
    }
    if (activeRetWindow !== "all") {
      list = list.filter((o) => o.returnDepartureTime && getTimeWindowForTime(o.returnDepartureTime) === activeRetWindow);
    }
    return sortFlightOffers(list, activeSort);
  }, [
    initialResult.offers,
    hideMultiCheckIn,
    selectedStops,
    selectedAirlines,
    maxPriceVal,
    maxFareInr,
    minFareInr,
    activeDepWindow,
    activeRetWindow,
    activeSort
  ]);

  const dateFareEntries = Object.entries(initialResult.dateFares || {});

  const renderSidebar = (idPrefix: string) => (
    <FlightFiltersSidebar
      offers={initialResult.offers}
      tripType={searchParams.trip}
      hideMultiCheckIn={hideMultiCheckIn}
      onHideMultiCheckInChange={(checked) => {
        setHideMultiCheckIn(checked);
        replaceUrlFilterParams({ multiCheckIn: checked ? "0" : undefined });
      }}
      activeDepWindow={activeDepWindow}
      onDepWindowSelect={(dep) => {
        setActiveDepWindow(dep);
        replaceUrlFilterParams({ dep });
      }}
      activeRetWindow={activeRetWindow}
      onRetWindowSelect={(retDep) => {
        setActiveRetWindow(retDep);
        replaceUrlFilterParams({ retDep });
      }}
      selectedStops={selectedStops}
      onStopToggle={handleStopToggle}
      minFareInr={minFareInr}
      maxFareInr={maxFareInr}
      maxPriceVal={maxPriceVal}
      onPriceChange={handlePriceChange}
      selectedAirlines={selectedAirlines}
      onAirlineToggle={handleAirlineToggle}
      onResetAll={handleResetFilters}
      idPrefix={idPrefix}
    />
  );

  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between selection:bg-navy selection:text-white w-full overflow-x-hidden font-poppins">
      <Header variant="inner" activePath="/flights" />
      <CategoryPills activeCategory="flights" />
      {initialResult.isDemo && <DemoBanner itemType="flight fares or seat availability" />}

      <main className="w-full flex-1">
        <FlightSearchBand
          key={`${searchParams.from}-${searchParams.to}-${searchParams.date}-${searchParams.returnDate || ""}-${searchParams.pax}-${searchParams.trip}`}
          initialOrigin={searchParams.from}
          initialDestination={searchParams.to}
          initialDate={searchParams.date}
          initialReturnDate={searchParams.returnDate || ""}
          initialPax={searchParams.pax}
          initialTripType={searchParams.trip}
          headingAs="h2"
        />

        <section className="px-4 sm:px-6 lg:px-10 py-6 max-w-7xl mx-auto w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <aside aria-label="Flight filters" className="hidden lg:block lg:col-span-3 lg:sticky lg:top-20">
              {renderSidebar("desktop")}
            </aside>

            <div className="lg:col-span-9 space-y-4">
              <FlightFareCalendar
                dateFareEntries={dateFareEntries}
                selectedDate={searchParams.date}
                origin={initialResult.origin}
                destination={initialResult.destination}
                isDemo={initialResult.isDemo}
                isPending={isDatePending}
                onSelectDate={handleDateSelect}
              />

              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsFilterOpenMobile(true)}
                      className="lg:hidden inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3.5 py-1.5 text-xs font-semibold text-navy hover:bg-white/80 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Filters</span>
                    </button>
                    <h2 className="text-sm font-bold text-ink">Sort By</h2>
                  </div>

                  <h1 className="text-xs sm:text-sm font-bold text-navy flex items-center gap-1.5">
                    <span>{initialResult.origin}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-red" aria-hidden="true" />
                    <span>{initialResult.destination}</span>
                    <span className="text-xs font-normal text-muted ml-1">
                      &bull; {filteredOffers.length}{" "}
                      {filteredOffers.length === 1 ? "flight" : "flights"} ({formatFlightDateReadable(searchParams.date)},{" "}
                      {searchParams.pax} {searchParams.pax === 1 ? "passenger" : "passengers"})
                    </span>
                  </h1>
                </div>

                <div
                  role="group"
                  aria-label="Sort flights"
                  className="bg-white rounded-md border border-line px-2 sm:px-4 py-2 grid grid-cols-3 sm:grid-cols-5 gap-1.5 text-center"
                >
                  {SORT_OPTIONS.map((opt) => {
                    const isActive = activeSort === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => {
                          setActiveSort(opt.id);
                          replaceUrlFilterParams({ sort: opt.id === "recommended" ? undefined : opt.id });
                        }}
                        className={`inline-flex items-center justify-center gap-1 py-1.5 px-2 text-[11px] uppercase font-bold tracking-wide border-b-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue ${
                          isActive ? "text-navy border-red" : "text-muted border-transparent hover:text-navy"
                        }`}
                      >
                        <span>{opt.label}</span>
                        <ArrowUp className="w-3 h-3" aria-hidden="true" />
                      </button>
                    );
                  })}
                </div>
              </div>

              {isDatePending && (
                <div role="status" aria-live="polite" className="bg-white border border-line rounded-md px-4 py-3 text-xs font-medium text-navy flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin motion-reduce:hidden" aria-hidden="true" />
                  <span>Loading schedules for selected date...</span>
                </div>
              )}

              {filteredOffers.length === 0 ? (
                <div className="bg-white rounded-md border border-line p-10 text-center space-y-4 shadow-xs">
                  <div className="w-12 h-12 rounded-full bg-ground border border-line flex items-center justify-center mx-auto text-navy">
                    <Plane className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <h2 className="text-lg font-bold text-navy">No flights matching your filters</h2>
                  <p className="text-xs text-muted max-w-sm mx-auto">
                    Try clearing airline, stop, price, or departure time filters to view all schedules on this route.
                  </p>
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="px-5 py-2.5 rounded-full bg-navy text-white text-xs font-semibold hover:bg-navy/90 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
                  >
                    Reset All
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredOffers.map((offer) => (
                    <FlightResultCard key={offer.id} offer={offer} pax={searchParams.pax} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {showGateways && <FlightGatewaysSection date={searchParams.date} pax={searchParams.pax} />}
      </main>

      <FlightFilterDrawer
        isOpen={isFilterOpenMobile}
        filteredCount={filteredOffers.length}
        onClose={() => setIsFilterOpenMobile(false)}
      >
        {renderSidebar("mobile")}
      </FlightFilterDrawer>

      <ContextualWhatsApp destinationName="Flights Desk" />
      <Footer />
    </div>
  );
}
