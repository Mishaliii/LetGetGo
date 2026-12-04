"use client";

import React, { useMemo } from "react";
import type { DepartureTimeWindow, FlightOffer } from "@letgetgo/db";

export interface FlightFiltersSidebarProps {
  offers: FlightOffer[];
  tripType: "oneway" | "roundtrip";
  hideMultiCheckIn: boolean;
  onHideMultiCheckInChange: (checked: boolean) => void;
  activeDepWindow: DepartureTimeWindow;
  onDepWindowSelect: (dep: DepartureTimeWindow) => void;
  activeRetWindow: DepartureTimeWindow;
  onRetWindowSelect: (dep: DepartureTimeWindow) => void;
  selectedStops: string[];
  onStopToggle: (stopCode: string) => void;
  minFareInr: number;
  maxFareInr: number;
  maxPriceVal: number | null;
  onPriceChange: (value: number) => void;
  selectedAirlines: string[];
  onAirlineToggle: (code: string) => void;
  onResetAll: () => void;
  idPrefix?: string;
}

const TIME_WINDOW_BUTTONS: Array<{
  id: Exclude<DepartureTimeWindow, "all">;
  label: string;
  ariaLabel: string;
}> = [
  { id: "early_morning", label: "Before 6 am", ariaLabel: "Before 6 am (00:00 to 05:59)" },
  { id: "morning", label: "6 am - 12 pm", ariaLabel: "6 am to 12 pm (06:00 to 11:59)" },
  { id: "afternoon", label: "12 pm - 6 pm", ariaLabel: "12 pm to 6 pm (12:00 to 17:59)" },
  { id: "evening", label: "After 6 pm", ariaLabel: "After 6 pm (18:00 to 23:59)" }
];

const STOP_BUTTONS: Array<{ code: string; label: string }> = [
  { code: "0", label: "0 Stop" },
  { code: "1", label: "1 Stop" },
  { code: "2+", label: "2 Stop" }
];

export function FlightFiltersSidebar({
  offers,
  tripType,
  hideMultiCheckIn,
  onHideMultiCheckInChange,
  activeDepWindow,
  onDepWindowSelect,
  activeRetWindow,
  onRetWindowSelect,
  selectedStops,
  onStopToggle,
  minFareInr,
  maxFareInr,
  maxPriceVal,
  onPriceChange,
  selectedAirlines,
  onAirlineToggle,
  onResetAll,
  idPrefix = "desktop"
}: FlightFiltersSidebarProps) {
  const supportsMultiCheckIn = useMemo(
    () => offers.some((o) => typeof o.multiFlightCheckIn === "boolean"),
    [offers]
  );

  const supportsDeparture = useMemo(
    () => offers.some((o) => Boolean(o.departureTime?.trim())),
    [offers]
  );

  const supportsReturn = useMemo(
    () =>
      tripType === "roundtrip" &&
      offers.some((o) => Boolean(o.returnDepartureTime?.trim())),
    [offers, tripType]
  );

  const supportsStops = useMemo(
    () => offers.some((o) => typeof o.stops === "number"),
    [offers]
  );

  const airlineOptions = useMemo(() => {
    const map = new Map<string, { code: string; name: string; minInr: number }>();
    for (const offer of offers) {
      const code = offer.airlineCode.toUpperCase();
      const existing = map.get(code);
      if (!existing || offer.price.totalInr < existing.minInr) {
        map.set(code, {
          code,
          name: offer.airline,
          minInr: offer.price.totalInr
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => a.minInr - b.minInr);
  }, [offers]);

  const effectiveMaxPrice =
    maxPriceVal !== null
      ? Math.min(Math.max(maxPriceVal, minFareInr), maxFareInr)
      : maxFareInr;

  const isFilteredByPrice =
    maxFareInr > minFareInr && effectiveMaxPrice < maxFareInr;

  return (
    <div className="bg-white rounded-lg border border-line shadow-xs overflow-hidden">
      {/* Header matching legacy .card-header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-line">
        <h2 className="text-base font-bold text-ink">Filters</h2>
        <button
          type="button"
          onClick={onResetAll}
          className="text-xs font-medium text-muted hover:text-red underline-offset-2 hover:underline cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
        >
          Reset All
        </button>
      </div>

      {/* Hide multi flight check-in (hidden unless provider supports it) */}
      {supportsMultiCheckIn && (
        <div className="px-5 py-3 border-b border-line">
          <label
            htmlFor={`${idPrefix}-hide-multi-checkin`}
            className="flex items-center gap-2.5 text-xs text-ink cursor-pointer"
          >
            <input
              id={`${idPrefix}-hide-multi-checkin`}
              type="checkbox"
              checked={hideMultiCheckIn}
              onChange={(e) => onHideMultiCheckInChange(e.target.checked)}
              className="w-4 h-4 rounded text-navy accent-navy cursor-pointer"
            />
            <span>Hide multi flight check-in</span>
          </label>
        </div>
      )}

      {/* Departure Time-Window Grid */}
      {supportsDeparture && (
        <fieldset className="px-5 py-4 border-b border-line">
          <legend className="text-sm font-bold text-ink mb-3">Departure</legend>
          <div className="grid grid-cols-2 gap-2.5">
            {TIME_WINDOW_BUTTONS.map((btn) => {
              const isActive = activeDepWindow === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  aria-label={btn.ariaLabel}
                  aria-pressed={isActive}
                  onClick={() => onDepWindowSelect(isActive ? "all" : btn.id)}
                  className={`rounded-sm px-2 py-2.5 text-[11px] font-medium text-center border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue ${
                    isActive
                      ? "bg-navy text-white border-navy font-semibold"
                      : "bg-ground/60 text-navy border-line/60 hover:border-navy/40"
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      {/* Return Time-Window Grid (hidden unless provider returns return-leg departure timestamps) */}
      {supportsReturn && (
        <fieldset className="px-5 py-4 border-b border-line">
          <legend className="text-sm font-bold text-ink mb-3">Return</legend>
          <div className="grid grid-cols-2 gap-2.5">
            {TIME_WINDOW_BUTTONS.map((btn) => {
              const isActive = activeRetWindow === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  aria-label={`Return ${btn.ariaLabel}`}
                  aria-pressed={isActive}
                  onClick={() => onRetWindowSelect(isActive ? "all" : btn.id)}
                  className={`rounded-sm px-2 py-2.5 text-[11px] font-medium text-center border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue ${
                    isActive
                      ? "bg-navy text-white border-navy font-semibold"
                      : "bg-ground/60 text-navy border-line/60 hover:border-navy/40"
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      {/* Stop Group */}
      {supportsStops && (
        <fieldset className="px-5 py-4 border-b border-line">
          <legend className="text-sm font-bold text-ink mb-3">Stop</legend>
          <div className="grid grid-cols-2 gap-2.5">
            {STOP_BUTTONS.map((stop) => {
              const isActive = selectedStops.includes(stop.code);
              return (
                <button
                  key={stop.code}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => onStopToggle(stop.code)}
                  className={`rounded-sm px-2 py-2.5 text-[11px] font-medium text-center border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue ${
                    isActive
                      ? "bg-navy text-white border-navy font-semibold"
                      : "bg-ground/60 text-navy border-line/60 hover:border-navy/40"
                  }`}
                >
                  {stop.label}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      {/* Price Range Slider in INR */}
      {offers.length > 0 && (
        <div className="px-5 py-4 border-b border-line space-y-2.5">
          <div className="flex items-baseline justify-between gap-2">
            <label
              htmlFor={`${idPrefix}-price-slider`}
              className="text-sm font-bold text-ink"
            >
              Price
            </label>
            <span className="text-xs font-mono text-navy font-semibold">
              {isFilteredByPrice
                ? `Up to ₹${effectiveMaxPrice.toLocaleString("en-IN")}`
                : `₹${minFareInr.toLocaleString("en-IN")} – ₹${maxFareInr.toLocaleString("en-IN")}`}
            </span>
          </div>
          {maxFareInr > minFareInr ? (
            <>
              <input
                id={`${idPrefix}-price-slider`}
                type="range"
                min={minFareInr}
                max={maxFareInr}
                step={50}
                value={effectiveMaxPrice}
                onChange={(e) => onPriceChange(Number(e.target.value))}
                className="w-full h-1.5 bg-ground rounded-lg appearance-none cursor-pointer accent-navy"
              />
              <div className="flex justify-between text-[11px] text-muted font-mono">
                <span>₹{minFareInr.toLocaleString("en-IN")}</span>
                <span>₹{maxFareInr.toLocaleString("en-IN")}</span>
              </div>
            </>
          ) : (
            <p className="text-xs text-muted">
              Single fare ₹{minFareInr.toLocaleString("en-IN")}
            </p>
          )}
        </div>
      )}

      {/* Preferred Airlines (dynamically derived from provider offers; text + IATA code, no logos) */}
      {airlineOptions.length > 0 && (
        <fieldset className="px-5 py-4">
          <legend className="text-sm font-bold text-ink mb-3">
            Preferred Airlines
          </legend>
          <div className="space-y-2.5">
            {airlineOptions.map((airline) => {
              const checked = selectedAirlines.includes(airline.code);
              const inputId = `${idPrefix}-airline-${airline.code.toLowerCase()}`;
              return (
                <div
                  key={airline.code}
                  className="flex items-center justify-between gap-2 text-xs"
                >
                  <label
                    htmlFor={inputId}
                    className="flex items-center gap-2.5 cursor-pointer min-w-0 flex-1"
                  >
                    <input
                      id={inputId}
                      type="checkbox"
                      checked={checked}
                      onChange={() => onAirlineToggle(airline.code)}
                      className="w-4 h-4 rounded text-navy accent-navy cursor-pointer shrink-0"
                    />
                    <span className="text-ink truncate">
                      {`${airline.name} (${airline.code})`}
                    </span>
                  </label>
                  <span className="text-ink font-semibold font-mono shrink-0">
                    ₹{airline.minInr.toLocaleString("en-IN")}
                  </span>
                </div>
              );
            })}
          </div>
        </fieldset>
      )}
    </div>
  );
}
