"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { PlaneTakeoff, PlaneLanding, Calendar, Users, ArrowRightLeft, Search } from "lucide-react";
import { PillButton } from "@letgetgo/ui";

export interface FlightSearchBandProps {
  initialOrigin?: string;
  initialDestination?: string;
  initialDate?: string;
  initialReturnDate?: string;
  initialPax?: number;
  initialTripType?: "oneway" | "roundtrip";
  className?: string;
  compact?: boolean;
}

const AIRPORT_OPTIONS = [
  { code: "DEL", city: "Delhi", name: "Indira Gandhi Intl (DEL)" },
  { code: "BOM", city: "Mumbai", name: "Chhatrapati Shivaji (BOM)" },
  { code: "BLR", city: "Bengaluru", name: "Kempegowda Intl (BLR)" },
  { code: "MAA", city: "Chennai", name: "Chennai Intl (MAA)" },
  { code: "HYD", city: "Hyderabad", name: "Rajiv Gandhi Intl (HYD)" },
  { code: "COK", city: "Kochi", name: "Cochin International (COK)" },
  { code: "TRV", city: "Trivandrum", name: "Thiruvananthapuram (TRV)" },
  { code: "CCJ", city: "Calicut", name: "Calicut International (CCJ)" },
  { code: "CNN", city: "Kannur", name: "Kannur International (CNN)" }
];

export function FlightSearchBand({
  initialOrigin = "DEL",
  initialDestination = "COK",
  initialDate,
  initialReturnDate = "",
  initialPax = 1,
  initialTripType = "oneway",
  className = "",
  compact = false
}: FlightSearchBandProps) {
  const router = useRouter();

  // Get default departure date (tomorrow if none supplied)
  const defaultDeparture =
    initialDate ||
    (() => {
      const d = new Date();
      d.setDate(d.getDate() + 1);
      return d.toISOString().split("T")[0]!;
    })();

  const [tripType, setTripType] = useState<"oneway" | "roundtrip">(initialTripType);
  const [origin, setOrigin] = useState(initialOrigin);
  const [destination, setDestination] = useState(initialDestination);
  const [date, setDate] = useState(defaultDeparture);
  const [returnDate, setReturnDate] = useState(initialReturnDate);
  const [passengers, setPassengers] = useState(initialPax);

  const handleSwap = () => {
    const temp = origin;
    setOrigin(destination);
    setDestination(temp);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const query = new URLSearchParams({
      from: origin,
      to: destination,
      date,
      pax: passengers.toString(),
      trip: tripType
    });

    if (tripType === "roundtrip" && returnDate) {
      query.set("returnDate", returnDate);
    }

    router.push(`/flights/results?${query.toString()}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`rounded-2xl p-6 sm:p-8 text-white shadow-lg ${
        compact ? "p-4 sm:p-6" : ""
      } ${className}`}
      style={{
        background: "var(--gradient-brand, linear-gradient(135deg, #042859 0%, #d32027 100%))"
      }}
      aria-label="Flight search form"
    >
      {/* Trip Type Selector */}
      <div className="flex items-center gap-4 mb-6">
        <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold select-none">
          <input
            type="radio"
            name="tripType"
            value="oneway"
            checked={tripType === "oneway"}
            onChange={() => setTripType("oneway")}
            className="w-4 h-4 text-red focus:ring-red accent-red"
          />
          <span>One Way</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold select-none">
          <input
            type="radio"
            name="tripType"
            value="roundtrip"
            checked={tripType === "roundtrip"}
            onChange={() => setTripType("roundtrip")}
            className="w-4 h-4 text-red focus:ring-red accent-red"
          />
          <span>Round Trip</span>
        </label>
      </div>

      {/* Inputs Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 sm:gap-4 items-end">
        {/* Origin */}
        <div className="lg:col-span-3">
          <label htmlFor="flight-origin" className="block text-[11px] font-mono uppercase tracking-wider text-white/80 mb-1">
            From (Origin)
          </label>
          <div className="relative">
            <PlaneTakeoff className="w-4 h-4 text-ink/60 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              id="flight-origin"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              className="w-full pl-9 pr-3 py-3 rounded-xl bg-white text-ink text-sm font-medium border border-line focus:outline-hidden focus:ring-2 focus:ring-navy shadow-xs appearance-none cursor-pointer"
            >
              {AIRPORT_OPTIONS.map((a) => (
                <option key={a.code} value={a.code}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Swap Button (Desktop) */}
        <div className="hidden lg:flex lg:col-span-1 justify-center pb-2">
          <button
            type="button"
            onClick={handleSwap}
            aria-label="Swap origin and destination"
            className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <ArrowRightLeft className="w-4 h-4" />
          </button>
        </div>

        {/* Destination */}
        <div className="lg:col-span-3">
          <label htmlFor="flight-dest" className="block text-[11px] font-mono uppercase tracking-wider text-white/80 mb-1">
            To (Destination)
          </label>
          <div className="relative">
            <PlaneLanding className="w-4 h-4 text-ink/60 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              id="flight-dest"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="w-full pl-9 pr-3 py-3 rounded-xl bg-white text-ink text-sm font-medium border border-line focus:outline-hidden focus:ring-2 focus:ring-navy shadow-xs appearance-none cursor-pointer"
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
        <div className={tripType === "roundtrip" ? "lg:col-span-2" : "lg:col-span-3"}>
          <label htmlFor="flight-depart" className="block text-[11px] font-mono uppercase tracking-wider text-white/80 mb-1">
            Departure
          </label>
          <div className="relative">
            <Calendar className="w-4 h-4 text-ink/60 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="flight-depart"
              type="date"
              value={date}
              min={new Date().toISOString().split("T")[0]}
              onChange={(e) => setDate(e.target.value)}
              required
              className="w-full pl-9 pr-3 py-3 rounded-xl bg-white text-ink text-sm font-medium border border-line focus:outline-hidden focus:ring-2 focus:ring-navy shadow-xs cursor-pointer"
            />
          </div>
        </div>

        {/* Return Date (if roundtrip) */}
        {tripType === "roundtrip" && (
          <div className="lg:col-span-2">
            <label htmlFor="flight-return" className="block text-[11px] font-mono uppercase tracking-wider text-white/80 mb-1">
              Return
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-ink/60 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="flight-return"
                type="date"
                value={returnDate}
                min={date || new Date().toISOString().split("T")[0]}
                onChange={(e) => setReturnDate(e.target.value)}
                required={tripType === "roundtrip"}
                className="w-full pl-9 pr-3 py-3 rounded-xl bg-white text-ink text-sm font-medium border border-line focus:outline-hidden focus:ring-2 focus:ring-navy shadow-xs cursor-pointer"
              />
            </div>
          </div>
        )}

        {/* Passengers */}
        <div className={tripType === "roundtrip" ? "lg:col-span-1" : "lg:col-span-2"}>
          <label htmlFor="flight-pax" className="block text-[11px] font-mono uppercase tracking-wider text-white/80 mb-1">
            Passengers
          </label>
          <div className="relative">
            <Users className="w-4 h-4 text-ink/60 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              id="flight-pax"
              value={passengers}
              onChange={(e) => setPassengers(Number(e.target.value))}
              className="w-full pl-9 pr-2 py-3 rounded-xl bg-white text-ink text-sm font-medium border border-line focus:outline-hidden focus:ring-2 focus:ring-navy shadow-xs cursor-pointer"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? "Pax" : "Pax"}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Submit Button */}
      <div className="mt-6 flex justify-end">
        <PillButton
          type="submit"
          variant="blue"
          size="lg"
          className="w-full sm:w-auto px-8 py-3 text-sm font-semibold shadow-md flex items-center justify-center gap-2 cursor-pointer"
        >
          <Search className="w-4 h-4" />
          <span>Search Flights</span>
        </PillButton>
      </div>
    </form>
  );
}
