"use client";

import React, { useMemo, useState } from "react";
import type { HotelProperty } from "@letgetgo/db";
import { ChevronDown, RotateCcw, Search } from "lucide-react";

export interface StaysFilterToolbarProps {
  allProperties: HotelProperty[];
  minPriceInr: number;
  maxPriceInr: number;
  maxPriceVal: number | null;
  onPriceChange: (value: number) => void;
  activeTypes: string[];
  onTogglePropertyType: (type: string) => void;
  onClearPropertyTypes: () => void;
  hasAnyReviews: boolean;
  minRating: number;
  onMinRatingChange: (rating: number) => void;
  activeLocation: string;
  onLocationChange: (loc: string) => void;
  activeAmenities: string[];
  onToggleAmenity: (amenity: string) => void;
  onClearAmenities: () => void;
  onResetAll: () => void;
}

const CORE_PROPERTY_TYPES = [
  "Hotel",
  "Hotel/Apartments",
  "Resort",
  "Homestay",
  "Heritage Bungalow",
  "Boutique Villa"
];

const RATING_THRESHOLDS = [
  { label: "All", value: 0 },
  { label: "8+ Good", value: 8 },
  { label: "9+ Exceptional", value: 9 }
];

export function StaysFilterToolbar({
  allProperties,
  minPriceInr,
  maxPriceInr,
  maxPriceVal,
  onPriceChange,
  activeTypes,
  onTogglePropertyType,
  onClearPropertyTypes,
  hasAnyReviews,
  minRating,
  onMinRatingChange,
  activeLocation,
  onLocationChange,
  activeAmenities,
  onToggleAmenity,
  onClearAmenities,
  onResetAll
}: StaysFilterToolbarProps) {
  const [openMenu, setOpenMenu] = useState<
    "rating" | "location" | "more" | null
  >(null);
  const [locationDraft, setLocationDraft] = useState(activeLocation);

  const availableLocations = useMemo(() => {
    const set = new Set<string>();
    for (const p of allProperties) {
      if (p.destination?.trim()) set.add(p.destination.trim());
    }
    return Array.from(set);
  }, [allProperties]);

  const availableAmenities = useMemo(() => {
    const set = new Set<string>();
    for (const p of allProperties) {
      for (const a of p.amenities) {
        if (a?.trim()) set.add(a.trim());
      }
    }
    return Array.from(set);
  }, [allProperties]);

  const propertyTypeOptions = useMemo(() => {
    const merged = new Set<string>(CORE_PROPERTY_TYPES);
    for (const p of allProperties) {
      if (p.propertyType?.trim()) merged.add(p.propertyType.trim());
    }
    return Array.from(merged);
  }, [allProperties]);

  const effectiveMaxPrice =
    maxPriceVal !== null
      ? Math.min(Math.max(maxPriceVal, minPriceInr), maxPriceInr)
      : maxPriceInr;

  const toggleMenu = (menu: "rating" | "location" | "more") => {
    setOpenMenu((prev) => (prev === menu ? null : menu));
  };

  return (
    <section
      aria-label="Stays filters"
      className="w-full bg-white border-b border-line px-4 sm:px-6 lg:px-10 py-3.5 shadow-xs relative z-20"
    >
      <div className="max-w-7xl mx-auto flex flex-wrap items-center gap-4 lg:gap-6">
        {/* 1. Price/night slider (INR) */}
        {allProperties.length > 0 && (
          <div className="w-full sm:w-56 space-y-1 sm:pr-4 sm:border-r border-line">
            <div className="flex items-baseline justify-between gap-2 text-xs">
              <label htmlFor="stays-price-slider" className="font-semibold text-ink">
                Price/night
              </label>
              <span className="font-mono text-navy font-semibold">
                {maxPriceInr > minPriceInr
                  ? `₹${minPriceInr.toLocaleString("en-IN")} – ₹${effectiveMaxPrice.toLocaleString("en-IN")}`
                  : `₹${minPriceInr.toLocaleString("en-IN")}`}
              </span>
            </div>
            {maxPriceInr > minPriceInr && (
              <input
                id="stays-price-slider"
                type="range"
                min={minPriceInr}
                max={maxPriceInr}
                step={100}
                value={effectiveMaxPrice}
                onChange={(e) => onPriceChange(Number(e.target.value))}
                className="w-full h-1.5 bg-ground rounded-lg appearance-none cursor-pointer accent-navy"
              />
            )}
          </div>
        )}

        {/* 2. Property Type pills */}
        <div className="flex-1 min-w-[260px] space-y-1.5 lg:pr-4 lg:border-r border-line">
          <span className="text-xs font-semibold text-ink block">Property Type</span>
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Property Type">
            <button
              type="button"
              aria-pressed={activeTypes.length === 0}
              onClick={onClearPropertyTypes}
              className={`px-3 py-1 rounded-sm text-[11px] font-medium border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue ${
                activeTypes.length === 0
                  ? "bg-navy text-white border-navy font-semibold"
                  : "bg-white text-ink border-line hover:border-navy"
              }`}
            >
              All
            </button>
            {propertyTypeOptions.map((type) => {
              const active = activeTypes.includes(type);
              return (
                <button
                  key={type}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onTogglePropertyType(type)}
                  className={`px-3 py-1 rounded-sm text-[11px] font-medium border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue ${
                    active
                      ? "bg-navy text-white border-navy font-semibold"
                      : "bg-white text-ink border-line hover:border-navy"
                  }`}
                >
                  {type}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Guest rating (hidden unless at least one stay has real reviews) */}
        {hasAnyReviews && (
          <div className="relative">
            <span className="text-xs font-semibold text-ink block mb-1">
              Guest rating
            </span>
            <button
              type="button"
              aria-expanded={openMenu === "rating"}
              onClick={() => toggleMenu("rating")}
              className="inline-flex items-center justify-between gap-2 min-w-[110px] px-3 py-1.5 rounded-sm border border-line bg-white text-xs text-ink hover:border-navy cursor-pointer"
            >
              <span>{minRating > 0 ? `${minRating}+` : "All"}</span>
              <ChevronDown className="w-3.5 h-3.5 text-muted" aria-hidden="true" />
            </button>
            {openMenu === "rating" && (
              <div className="absolute left-0 mt-2 w-48 rounded-md border border-line bg-white shadow-lg p-2 space-y-1 z-30">
                {RATING_THRESHOLDS.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => {
                      onMinRatingChange(item.value);
                      setOpenMenu(null);
                    }}
                    className={`w-full text-left px-3 py-1.5 rounded-sm text-xs cursor-pointer ${
                      minRating === item.value
                        ? "bg-navy text-white font-semibold"
                        : "text-ink hover:bg-ground"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 4. Location popover */}
        <div className="relative">
          <span className="text-xs font-semibold text-ink block mb-1">
            Location
          </span>
          <button
            type="button"
            data-testid="stays-location-trigger"
            aria-expanded={openMenu === "location"}
            onClick={() => {
              setLocationDraft(activeLocation);
              toggleMenu("location");
            }}
            className="inline-flex items-center justify-between gap-2 min-w-[120px] px-3 py-1.5 rounded-sm border border-line bg-white text-xs text-ink hover:border-navy cursor-pointer"
          >
            <span className="truncate max-w-[120px]">
              {activeLocation || "All"}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-muted shrink-0" aria-hidden="true" />
          </button>
          {openMenu === "location" && (
            <div className="absolute left-0 sm:right-0 sm:left-auto mt-2 w-72 rounded-md border border-line bg-white shadow-lg p-4 space-y-3 z-30">
              <h3 className="text-xs font-bold text-navy">
                Find me a stay close to...
              </h3>
              <div className="space-y-2 text-xs">
                <label htmlFor="stays-location-select" className="block text-muted">
                  Popular destinations
                </label>
                <select
                  id="stays-location-select"
                  value={
                    availableLocations.includes(locationDraft)
                      ? locationDraft
                      : ""
                  }
                  onChange={(e) => setLocationDraft(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-sm border border-line bg-white text-ink text-xs"
                >
                  <option value="">All destinations</option>
                  {availableLocations.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
                <label htmlFor="stays-location-area" className="block text-muted">
                  Or area / neighborhood
                </label>
                <div className="flex items-center gap-1.5 border border-line rounded-sm px-2.5 py-1.5">
                  <input
                    id="stays-location-area"
                    type="text"
                    placeholder="Area or address keyword"
                    value={locationDraft}
                    onChange={(e) => setLocationDraft(e.target.value)}
                    className="w-full text-xs text-ink outline-none"
                  />
                  <Search className="w-3.5 h-3.5 text-muted shrink-0" aria-hidden="true" />
                </div>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-line">
                <button
                  type="button"
                  onClick={() => {
                    setLocationDraft("");
                    onLocationChange("");
                    setOpenMenu(null);
                  }}
                  className="text-xs font-semibold text-red hover:underline cursor-pointer"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onLocationChange(locationDraft.trim());
                    setOpenMenu(null);
                  }}
                  className="px-4 py-1.5 rounded-full bg-navy text-white text-xs font-semibold cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 5. More Filter (Amenities) */}
        <div className="relative">
          <span className="text-xs font-semibold text-ink block mb-1">
            More Filter
          </span>
          <button
            type="button"
            data-testid="stays-more-filter-trigger"
            aria-expanded={openMenu === "more"}
            onClick={() => toggleMenu("more")}
            className="inline-flex items-center justify-between gap-2 min-w-[120px] px-3 py-1.5 rounded-sm border border-line bg-white text-xs text-ink hover:border-navy cursor-pointer"
          >
            <span>
              {activeAmenities.length > 0
                ? `${activeAmenities.length} selected`
                : "All"}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-muted" aria-hidden="true" />
          </button>
          {openMenu === "more" && (
            <div className="absolute right-0 mt-2 w-72 rounded-md border border-line bg-white shadow-lg p-4 space-y-3 z-30">
              <h3 className="text-xs font-bold text-navy">Amenities</h3>
              <div className="space-y-2 max-h-56 overflow-y-auto">
                {availableAmenities.map((amenity) => (
                  <label
                    key={amenity}
                    className="flex items-center gap-2.5 text-xs text-ink cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={activeAmenities.includes(amenity)}
                      onChange={() => onToggleAmenity(amenity)}
                      className="w-4 h-4 accent-navy cursor-pointer"
                    />
                    <span>{amenity}</span>
                  </label>
                ))}
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-line">
                <button
                  type="button"
                  onClick={() => {
                    onClearAmenities();
                    setOpenMenu(null);
                  }}
                  className="text-xs font-semibold text-red hover:underline cursor-pointer"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => setOpenMenu(null)}
                  className="px-4 py-1.5 rounded-full bg-navy text-white text-xs font-semibold cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Reset All quick trigger */}
        <button
          type="button"
          onClick={onResetAll}
          className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-red hover:underline cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Reset All</span>
        </button>
      </div>
    </section>
  );
}
