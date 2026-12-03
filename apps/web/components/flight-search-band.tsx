"use client";

import React, { useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  MapPin,
  Users,
  ArrowLeftRight,
  Loader2,
  Clock
} from "lucide-react";

export interface FlightSearchBandProps {
  initialOrigin?: string;
  initialDestination?: string;
  initialDate?: string;
  initialReturnDate?: string;
  initialPax?: number;
  initialTripType?: "oneway" | "roundtrip";
  targetPath?: string;
  headingAs?: "h1" | "h2";
  className?: string;
}

const AIRPORT_OPTIONS = [
  { code: "DEL", city: "Delhi", name: "Delhi (DEL)" },
  { code: "BOM", city: "Mumbai", name: "Mumbai (BOM)" },
  { code: "BLR", city: "Bengaluru", name: "Bengaluru (BLR)" },
  { code: "MAA", city: "Chennai", name: "Chennai (MAA)" },
  { code: "HYD", city: "Hyderabad", name: "Hyderabad (HYD)" },
  { code: "COK", city: "Kochi", name: "Kochi (COK)" },
  { code: "TRV", city: "Thiruvananthapuram", name: "Trivandrum (TRV)" },
  { code: "CCJ", city: "Kozhikode", name: "Calicut (CCJ)" },
  { code: "CNN", city: "Kannur", name: "Kannur (CNN)" }
];

function getTomorrowIsoDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split("T")[0]!;
}

/**
 * Legacy-matched navy-to-red gradient flight search band (`legacy/letgetgo flight`).
 */
export function FlightSearchBand({
  initialOrigin = "DEL",
  initialDestination = "COK",
  initialDate,
  initialReturnDate = "",
  initialPax = 1,
  initialTripType = "oneway",
  targetPath,
  headingAs = "h2",
  className = ""
}: FlightSearchBandProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const defaultDeparture = initialDate || getTomorrowIsoDate();

  const [tripType, setTripType] = useState<"oneway" | "roundtrip" | "multicity">(initialTripType);
  const [origin, setOrigin] = useState(initialOrigin);
  const [destination, setDestination] = useState(initialDestination);
  const [date, setDate] = useState(defaultDeparture);
  const [returnDate, setReturnDate] = useState(initialReturnDate);
  const [passengers, setPassengers] = useState(initialPax);

  const handleSwap = () => {
    setOrigin(destination);
    setDestination(origin);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (tripType === "multicity") return;

    const destinationRoute =
      targetPath || (pathname === "/flights/results" ? "/flights/results" : pathname || "/flights/results");

    const nextQuery = new URLSearchParams();
    nextQuery.set("from", origin);
    nextQuery.set("to", destination);
    nextQuery.set("date", date);
    nextQuery.set("pax", String(passengers));
    nextQuery.set("trip", tripType);

    if (tripType === "roundtrip" && returnDate) {
      nextQuery.set("returnDate", returnDate);
    }

    startTransition(() => {
      router.push(`${destinationRoute}?${nextQuery.toString()}`);
    });
  };

  const todayIso = new Date().toISOString().split("T")[0];
  const HeadingTag = headingAs;

  return (
    <section
      aria-label="Flight search"
      className={`w-full bg-gradient-brand text-white py-5 sm:py-7 px-4 sm:px-6 lg:px-10 ${className}`}
    >
      <div className="max-w-7xl mx-auto flex flex-col items-center gap-4">
        <HeadingTag className="text-2xl sm:text-3xl font-light text-white tracking-tight text-center">
          Flights
        </HeadingTag>

        {/* White Pill Trip-Type Tabs matching legacy .multi-button */}
        <div
          className="inline-flex flex-wrap items-center justify-center rounded-full bg-white p-1 shadow-md"
          role="tablist"
          aria-label="Flight trip type"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tripType === "oneway"}
            onClick={() => setTripType("oneway")}
            className={`px-4 sm:px-8 py-2 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue ${
              tripType === "oneway"
                ? "bg-red text-white"
                : "text-mid-blue hover:text-navy bg-white"
            }`}
          >
            One way
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tripType === "roundtrip"}
            onClick={() => setTripType("roundtrip")}
            className={`px-4 sm:px-8 py-2 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue ${
              tripType === "roundtrip"
                ? "bg-red text-white"
                : "text-mid-blue hover:text-navy bg-white"
            }`}
          >
            Round Trip
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tripType === "multicity"}
            onClick={() => setTripType("multicity")}
            className={`px-4 sm:px-8 py-2 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue ${
              tripType === "multicity"
                ? "bg-red text-white"
                : "text-mid-blue hover:text-navy bg-white"
            }`}
          >
            Multicity
          </button>
        </div>

        {tripType === "multicity" ? (
          <div
            role="status"
            aria-live="polite"
            className="w-full max-w-3xl rounded-2xl bg-white text-ink border border-line shadow-md px-5 py-4 flex flex-col sm:flex-row items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-ground text-navy flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm font-semibold text-navy">Multicity — Coming soon</p>
                <p className="text-xs text-muted">
                  Multi-leg flight itineraries are not available yet. Switch to One way or Round Trip to search available routes.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setTripType("oneway")}
              className="shrink-0 rounded-full bg-navy text-white px-4 py-2 text-xs font-semibold hover:bg-navy/90 transition-colors cursor-pointer"
            >
              Use One way
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            aria-label="Flight search form"
            className="w-full"
          >
            <div className="w-full rounded-2xl lg:rounded-full bg-white text-ink shadow-md overflow-hidden flex flex-col lg:flex-row items-stretch">
              {/* From */}
              <div className="relative flex-1 flex items-center border-b lg:border-b-0 lg:border-r border-line px-4 min-w-0">
                <label htmlFor="flight-origin" className="sr-only">
                  From (Origin)
                </label>
                <MapPin
                  className="w-4 h-4 text-mid-blue shrink-0 mr-2 pointer-events-none"
                  aria-hidden="true"
                />
                <select
                  id="flight-origin"
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value)}
                  className="w-full h-13 py-3 bg-white text-ink text-sm font-normal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue cursor-pointer truncate pr-6"
                >
                  {AIRPORT_OPTIONS.map((a) => (
                    <option key={a.code} value={a.code}>
                      {a.name}
                    </option>
                  ))}
                </select>

                {/* Swap Button sitting at the boundary between From and To */}
                <button
                  type="button"
                  onClick={handleSwap}
                  aria-label="Swap origin and destination"
                  className="lg:absolute lg:-right-4 lg:top-1/2 lg:-translate-y-1/2 z-10 w-8 h-8 rounded-full bg-blue text-white hover:bg-blue-hover transition-colors flex items-center justify-center shrink-0 shadow-xs cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              {/* To */}
              <div className="flex-1 flex items-center border-b lg:border-b-0 lg:border-r border-line px-4 lg:pl-7 min-w-0">
                <label htmlFor="flight-dest" className="sr-only">
                  To (Destination)
                </label>
                <MapPin
                  className="w-4 h-4 text-mid-blue shrink-0 mr-2 pointer-events-none"
                  aria-hidden="true"
                />
                <select
                  id="flight-dest"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="w-full h-13 py-3 bg-white text-ink text-sm font-normal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue cursor-pointer truncate"
                >
                  {AIRPORT_OPTIONS.map((a) => (
                    <option key={a.code} value={a.code} disabled={a.code === origin}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Departure Date & Return Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:flex lg:flex-[1.3] border-b lg:border-b-0 lg:border-r border-line">
                <div className="flex items-center border-b sm:border-b-0 sm:border-r border-line px-4 flex-1 min-w-0">
                  <label htmlFor="flight-depart" className="sr-only">
                    Departure
                  </label>
                  <input
                    id="flight-depart"
                    type="date"
                    value={date}
                    min={todayIso}
                    onChange={(e) => setDate(e.target.value)}
                    required
                    aria-label="Departure"
                    className="w-full h-13 py-3 bg-white text-ink text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue cursor-pointer"
                  />
                </div>

                <div className="flex items-center px-4 flex-1 min-w-0">
                  <label htmlFor="flight-return" className="sr-only">
                    Return date
                  </label>
                  <input
                    id="flight-return"
                    type="date"
                    value={tripType === "roundtrip" ? returnDate : ""}
                    min={date || todayIso}
                    disabled={tripType !== "roundtrip"}
                    onChange={(e) => setReturnDate(e.target.value)}
                    required={tripType === "roundtrip"}
                    aria-label="Return date"
                    className={`w-full h-13 py-3 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue ${
                      tripType === "roundtrip"
                        ? "bg-white text-ink cursor-pointer"
                        : "bg-ground/40 text-muted cursor-not-allowed"
                    }`}
                  />
                </div>
              </div>

              {/* Passengers */}
              <div className="flex items-center border-b lg:border-b-0 border-line px-4 lg:w-44 shrink-0">
                <label htmlFor="flight-pax" className="sr-only">
                  Passengers
                </label>
                <Users
                  className="w-4 h-4 text-mid-blue shrink-0 mr-2 pointer-events-none"
                  aria-hidden="true"
                />
                <select
                  id="flight-pax"
                  value={passengers}
                  onChange={(e) => setPassengers(Number(e.target.value))}
                  className="w-full h-13 py-3 bg-white text-ink text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue cursor-pointer"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? "Passenger" : "Passengers"}
                    </option>
                  ))}
                </select>
              </div>

              {/* Blue Search Button */}
              <button
                type="submit"
                disabled={isPending}
                className="shrink-0 bg-blue hover:bg-blue-hover text-white font-medium text-sm sm:text-base px-8 h-13 lg:rounded-r-full transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
              >
                {isPending && (
                  <Loader2 className="w-4 h-4 animate-spin motion-reduce:hidden" aria-hidden="true" />
                )}
                <span>Search</span>
                <span className="sr-only"> Flights</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
