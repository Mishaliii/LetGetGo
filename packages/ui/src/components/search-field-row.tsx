"use client";

import { useState, type FormEvent } from "react";
import { PillButton } from "./pill-button";
import { ArrowLeftRight, Calendar, MapPin, Users } from "lucide-react";

export interface SearchFieldRowProps {
  initialOrigin?: string;
  initialDestination?: string;
  initialDepartureDate?: string;
  initialReturnDate?: string;
  tripType?: "oneway" | "roundtrip" | "multicity";
  isLoading?: boolean;
  error?: string;
  onSearch?: (searchParams: {
    origin: string;
    destination: string;
    departureDate: string;
    returnDate?: string;
    tripType: string;
    travelers: number;
  }) => void;
  className?: string;
}

export function SearchFieldRow({
  initialOrigin = "",
  initialDestination = "",
  initialDepartureDate = "",
  initialReturnDate = "",
  tripType = "roundtrip",
  isLoading = false,
  error,
  onSearch,
  className = ""
}: SearchFieldRowProps) {
  const [type, setType] = useState<"oneway" | "roundtrip" | "multicity">(tripType);
  const [origin, setOrigin] = useState(initialOrigin);
  const [destination, setDestination] = useState(initialDestination);
  const [departureDate, setDepartureDate] = useState(initialDepartureDate);
  const [returnDate, setReturnDate] = useState(initialReturnDate);
  const [travelers, setTravelers] = useState(1);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSwap = () => {
    const temp = origin;
    setOrigin(destination);
    setDestination(temp);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!origin.trim()) {
      setValidationError("Please enter an origin city or airport");
      return;
    }
    if (!destination.trim()) {
      setValidationError("Please enter a destination city or airport");
      return;
    }
    if (!departureDate) {
      setValidationError("Please select a departure date");
      return;
    }
    setValidationError(null);
    onSearch?.({
      origin,
      destination,
      departureDate,
      returnDate: type === "roundtrip" ? returnDate : undefined,
      tripType: type,
      travelers
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`bg-white rounded-2xl shadow-md border border-line p-4 sm:p-6 space-y-4 text-ink ${className}`}
    >
      {/* Trip Type Selector */}
      <div className="flex items-center gap-2 border-b border-line pb-3">
        {(["oneway", "roundtrip", "multicity"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setType(t)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors select-none ${
              type === t
                ? "bg-navy text-white shadow-sm"
                : "bg-line/40 text-ink hover:bg-line"
            }`}
          >
            {t === "oneway" ? "One Way" : t === "roundtrip" ? "Round Trip" : "Multicity"}
          </button>
        ))}
      </div>

      {/* Inputs Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
        {/* Origin */}
        <div className="lg:col-span-3 relative flex items-center">
          <MapPin className="absolute left-3.5 w-4 h-4 text-navy pointer-events-none" />
          <input
            type="text"
            value={origin}
            onChange={(e) => setOrigin(e.target.value)}
            placeholder="From where?"
            className="w-full pl-10 pr-3 py-2.5 rounded-lg border border-line bg-white text-sm text-ink placeholder:text-muted/60 focus:outline-none focus:border-navy"
          />
        </div>

        {/* Swap Button */}
        <div className="hidden lg:flex lg:col-span-1 justify-center">
          <button
            type="button"
            onClick={handleSwap}
            aria-label="Swap origin and destination"
            className="p-2 rounded-full border border-line text-navy hover:bg-ground transition-colors"
          >
            <ArrowLeftRight className="w-4 h-4" />
          </button>
        </div>

        {/* Destination */}
        <div className="lg:col-span-3 relative flex items-center">
          <MapPin className="absolute left-3.5 w-4 h-4 text-navy pointer-events-none" />
          <input
            type="text"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            placeholder="Where to?"
            className="w-full pl-10 pr-3 py-2.5 rounded-lg border border-line bg-white text-sm text-ink placeholder:text-muted/60 focus:outline-none focus:border-navy"
          />
        </div>

        {/* Dates (Native Inputs) */}
        <div className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div className="relative flex items-center">
            <Calendar className="absolute left-3 w-4 h-4 text-navy pointer-events-none" />
            <input
              type="date"
              value={departureDate}
              onChange={(e) => setDepartureDate(e.target.value)}
              aria-label="Departure Date"
              className="w-full pl-9 pr-2 py-2.5 rounded-lg border border-line bg-white text-xs sm:text-sm text-ink focus:outline-none focus:border-navy"
            />
          </div>

          {type === "roundtrip" ? (
            <div className="relative flex items-center">
              <Calendar className="absolute left-3 w-4 h-4 text-navy pointer-events-none" />
              <input
                type="date"
                value={returnDate}
                onChange={(e) => setReturnDate(e.target.value)}
                aria-label="Return Date"
                className="w-full pl-9 pr-2 py-2.5 rounded-lg border border-line bg-white text-xs sm:text-sm text-ink focus:outline-none focus:border-navy"
              />
            </div>
          ) : (
            <div className="relative flex items-center">
              <Users className="absolute left-3 w-4 h-4 text-navy pointer-events-none" />
              <select
                value={travelers}
                onChange={(e) => setTravelers(Number(e.target.value))}
                aria-label="Travelers"
                className="w-full pl-9 pr-2 py-2.5 rounded-lg border border-line bg-white text-xs sm:text-sm text-ink focus:outline-none focus:border-navy"
              >
                <option value={1}>1 Traveler</option>
                <option value={2}>2 Travelers</option>
                <option value={3}>3 Travelers</option>
                <option value={4}>4+ Travelers</option>
              </select>
            </div>
          )}
        </div>

        {/* Search Button */}
        <div className="lg:col-span-2 flex justify-end">
          <PillButton
            type="submit"
            variant="blue"
            size="md"
            isLoading={isLoading}
            className="w-full justify-center"
          >
            Search
          </PillButton>
        </div>
      </div>

      {(validationError || error) && (
        <div className="text-xs text-red font-medium pt-1">
          {validationError || error}
        </div>
      )}
    </form>
  );
}
