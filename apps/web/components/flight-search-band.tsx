"use client";

import React, { useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  PlaneTakeoff,
  PlaneLanding,
  Calendar,
  Users,
  ArrowRightLeft,
  Loader2
} from "lucide-react";

export interface FlightSearchBandProps {
  initialOrigin?: string;
  initialDestination?: string;
  initialDate?: string;
  initialReturnDate?: string;
  initialPax?: number;
  initialTripType?: "oneway" | "roundtrip";
  targetPath?: string;
  className?: string;
  compact?: boolean;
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

export function FlightSearchBand({
  initialOrigin = "DEL",
  initialDestination = "COK",
  initialDate,
  initialReturnDate = "",
  initialPax = 1,
  initialTripType = "oneway",
  targetPath,
  className = ""
}: FlightSearchBandProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const defaultDeparture = initialDate || getTomorrowIsoDate();

  const [tripType, setTripType] = useState<"oneway" | "roundtrip">(initialTripType);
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

    const destinationRoute =
      targetPath || (pathname === "/flights/results" ? "/flights/results" : "/flights");

    const nextQuery = new URLSearchParams();
    nextQuery.set("from", origin);
    nextQuery.set("to", destination);
    nextQuery.set("date", date);
    nextQuery.set("pax", String(passengers));
    nextQuery.set("trip", tripType);

    if (tripType === "roundtrip" && returnDate) {
      nextQuery.set("returnDate", returnDate);
    }

    // Preserve any existing sort if present on explicit new search only? Standard new search resets route-specific filter params cleanly
    startTransition(() => {
      router.push(`${destinationRoute}?${nextQuery.toString()}`);
    });
  };

  const todayIso = new Date().toISOString().split("T")[0];

  return (
    <form
      onSubmit={handleSubmit}
      className={`rounded-2xl bg-white border border-line shadow-sm p-3.5 sm:p-4 text-ink ${className}`}
      aria-label="Flight search form"
    >
      {/* Trip Type Pills */}
      <div className="flex items-center gap-2 mb-3">
        <button
          type="button"
          onClick={() => setTripType("oneway")}
          aria-pressed={tripType === "oneway"}
          className={`px-3.5 py-1 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
            tripType === "oneway"
              ? "bg-navy text-white border-navy"
              : "bg-white text-ink border-line hover:bg-ground"
          }`}
        >
          One Way
        </button>
        <button
          type="button"
          onClick={() => setTripType("roundtrip")}
          aria-pressed={tripType === "roundtrip"}
          className={`px-3.5 py-1 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
            tripType === "roundtrip"
              ? "bg-navy text-white border-navy"
              : "bg-white text-ink border-line hover:bg-ground"
          }`}
        >
          Round Trip
        </button>
      </div>

      {/* Compact White Single-Row Search Fields */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 items-end">
        {/* Origin */}
        <div className="lg:col-span-3">
          <label
            htmlFor="flight-origin"
            className="block text-[11px] font-medium text-muted mb-1"
          >
            From (Origin)
          </label>
          <div className="relative">
            <PlaneTakeoff
              className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <select
              id="flight-origin"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white text-ink text-sm border border-line focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue cursor-pointer"
            >
              {AIRPORT_OPTIONS.map((a) => (
                <option key={a.code} value={a.code}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Swap Button */}
        <div className="hidden lg:flex lg:col-span-1 justify-center pb-1">
          <button
            type="button"
            onClick={handleSwap}
            aria-label="Swap origin and destination"
            className="w-9 h-9 rounded-full border border-line bg-white hover:bg-ground text-navy flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
          >
            <ArrowRightLeft className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Destination */}
        <div className="lg:col-span-3">
          <label
            htmlFor="flight-dest"
            className="block text-[11px] font-medium text-muted mb-1"
          >
            To (Destination)
          </label>
          <div className="relative">
            <PlaneLanding
              className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <select
              id="flight-dest"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white text-ink text-sm border border-line focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue cursor-pointer"
            >
              {AIRPORT_OPTIONS.map((a) => (
                <option key={a.code} value={a.code} disabled={a.code === origin}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Departure Date */}
        <div className="lg:col-span-2">
          <label
            htmlFor="flight-depart"
            className="block text-[11px] font-medium text-muted mb-1"
          >
            Departure
          </label>
          <div className="relative">
            <Calendar
              className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="flight-depart"
              type="date"
              value={date}
              min={todayIso}
              onChange={(e) => setDate(e.target.value)}
              required
              className="w-full pl-9 pr-2 py-2.5 rounded-xl bg-white text-ink text-sm border border-line focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue cursor-pointer"
            />
          </div>
        </div>

        {/* Return Date */}
        <div className="lg:col-span-1">
          <label
            htmlFor="flight-return"
            className="block text-[11px] font-medium text-muted mb-1"
          >
            Return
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
            className={`w-full px-2 py-2.5 rounded-xl border border-line text-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue ${
              tripType === "roundtrip"
                ? "bg-white text-ink cursor-pointer"
                : "bg-ground/60 text-muted cursor-not-allowed"
            }`}
          />
        </div>

        {/* Passengers & Submit */}
        <div className="sm:col-span-2 lg:col-span-2 flex items-end gap-2">
          <div className="flex-1">
            <label
              htmlFor="flight-pax"
              className="block text-[11px] font-medium text-muted mb-1"
            >
              Passengers
            </label>
            <div className="relative">
              <Users
                className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <select
                id="flight-pax"
                value={passengers}
                onChange={(e) => setPassengers(Number(e.target.value))}
                className="w-full pl-9 pr-2 py-2.5 rounded-xl bg-white text-ink text-sm border border-line focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue cursor-pointer"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? "Passenger" : "Passengers"}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={isPending}
            aria-label="Search Flights"
            className="shrink-0 w-11 h-11 rounded-full border-2 border-red bg-white text-red font-bold text-sm hover:bg-red hover:text-white transition-colors flex items-center justify-center cursor-pointer disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
          >
            {isPending ? (
              <Loader2 className="w-4 h-4 animate-spin motion-reduce:hidden" aria-hidden="true" />
            ) : (
              <span aria-hidden="true">go</span>
            )}
            <span className="sr-only">Search Flights</span>
          </button>
        </div>
      </div>
    </form>
  );
}
