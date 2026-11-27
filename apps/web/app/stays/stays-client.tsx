"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Header,
  CategoryPills,
  Footer
} from "@letgetgo/ui";
import { DemoBanner } from "../../components/demo-banner";
import { StaysSearchBand } from "../../components/stays-search-band";
import { ContextualWhatsApp } from "../../components/contextual-whatsapp";
import { LabelledPlaceholder } from "../../components/labelled-placeholder";
import type { HotelSearchResult, HotelProperty } from "@letgetgo/db";
import {
  Building2,
  MapPin,
  SlidersHorizontal,
  RotateCcw,
  ShieldCheck,
  ArrowRight,
  Info
} from "lucide-react";

interface StaysClientProps {
  initialResult: HotelSearchResult | null;
  searchParams: {
    destination?: string;
    checkin?: string;
    checkout?: string;
    guests?: number;
    rooms?: number;
    minPrice?: number;
    maxPrice?: number;
    propertyTypes?: string[];
    amenities?: string[];
    sort?: "price_asc" | "rating_desc" | "recommended";
  };
}

const PROPERTY_TYPE_OPTIONS = [
  "Resort",
  "Homestay",
  "Heritage Bungalow",
  "Boutique Villa"
];

const AMENITY_OPTIONS = [
  "Free WiFi",
  "Swimming Pool",
  "Complimentary Breakfast",
  "Air Conditioning",
  "Free Parking",
  "Ayurvedic Spa"
];

export function StaysClient({ initialResult, searchParams }: StaysClientProps) {
  const router = useRouter();
  const search = useSearchParams();

  const properties = initialResult?.properties || [];
  const [selectedPropertyId, setSelectedPropertyId] = useState<string>(
    properties[0]?.id || ""
  );
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  const selectedProperty: HotelProperty | null =
    properties.find((p) => p.id === selectedPropertyId) ||
    properties[0] ||
    null;

  const nights = initialResult?.nights || 1;
  const activeSort = searchParams.sort || "recommended";
  const activeTypes = searchParams.propertyTypes || [];
  const activeAmenities = searchParams.amenities || [];
  const activeMaxPrice = searchParams.maxPrice || 15000;

  const updateQuery = (updates: Record<string, string | undefined>) => {
    const current = new URLSearchParams(search.toString());
    Object.entries(updates).forEach(([k, v]) => {
      if (v === undefined || v === "" || v === "all") {
        current.delete(k);
      } else {
        current.set(k, v);
      }
    });
    router.push(`/stays?${current.toString()}`);
  };

  const handleTogglePropertyType = (type: string) => {
    const next = activeTypes.includes(type)
      ? activeTypes.filter((t) => t !== type)
      : [...activeTypes, type];
    updateQuery({ propertyType: next.length > 0 ? next.join(",") : undefined });
  };

  const handleToggleAmenity = (amenity: string) => {
    const next = activeAmenities.includes(amenity)
      ? activeAmenities.filter((a) => a !== amenity)
      : [...activeAmenities, amenity];
    updateQuery({ amenities: next.length > 0 ? next.join(",") : undefined });
  };

  const handleResetFilters = () => {
    const current = new URLSearchParams(search.toString());
    current.delete("propertyType");
    current.delete("amenities");
    current.delete("minPrice");
    current.delete("maxPrice");
    current.delete("sort");
    router.push(`/stays?${current.toString()}`);
  };

  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between selection:bg-navy selection:text-white w-full overflow-x-hidden font-poppins">
      <Header variant="inner" activePath="/stays" />
      <CategoryPills activeCategory="hotels" />

      {initialResult?.isDemo && (
        <DemoBanner itemType="stay fares or room availability" />
      )}

      {/* Main Search Filter Band */}
      <StaysSearchBand
        initialDestination={searchParams.destination || "all"}
        initialCheckin={searchParams.checkin}
        initialCheckout={searchParams.checkout}
        initialGuests={searchParams.guests || 2}
        initialRooms={searchParams.rooms || 1}
      />

      <main className="w-full flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Unconfigured / Real Mode Partner Fallback */}
        {!initialResult && (
          <div className="p-12 rounded-2xl bg-white border border-line text-center space-y-4 max-w-2xl mx-auto my-12 shadow-sm">
            <Building2 className="w-12 h-12 text-navy mx-auto" />
            <h2 className="text-2xl font-bold text-navy">Search through our partner</h2>
            <p className="text-sm text-muted">
              Live stays inventory in Kerala is connected through our licensed partner booking engines. No invented fares or availability are shown.
            </p>
            <a
              href="https://wa.me/919400000000?text=Hi%20LetGetGo%2C%20I%20am%20looking%20for%20verified%20stays%20in%20Kerala."
              className="inline-block px-6 py-2.5 rounded-full bg-navy text-white text-xs font-bold hover:bg-navy/90 shadow transition-all"
            >
              Contact Verified Travel Partner
            </a>
          </div>
        )}

        {initialResult && (
          <div className="space-y-6">
            {/* Top Toolbar: Results count & Sort */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-line shadow-sm">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsMobileFilterOpen(!isMobileFilterOpen)}
                  className="lg:hidden flex items-center gap-2 px-3 py-2 text-xs font-semibold text-navy bg-ground border border-line rounded-xl"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>Filters</span>
                </button>
                <div>
                  <h1 className="text-lg font-bold text-navy">
                    {initialResult.destination === "all" || !initialResult.destination ? "Kerala" : initialResult.destination} Stays
                  </h1>
                  <p className="text-xs text-muted">
                    {initialResult.totalResults} sample properties &bull; {nights} {nights === 1 ? "night" : "nights"}
                  </p>
                </div>
              </div>

              {/* Sort pills */}
              <div className="flex items-center gap-1.5 self-stretch sm:self-auto overflow-x-auto pb-1 sm:pb-0">
                <span className="text-xs text-muted font-medium mr-1 hidden md:inline">Sort:</span>
                {[
                  { key: "recommended", label: "Recommended" },
                  { key: "price_asc", label: "Lowest Price" },
                  { key: "rating_desc", label: "Highest Price" }
                ].map((sortOption) => (
                  <button
                    key={sortOption.key}
                    type="button"
                    onClick={() => updateQuery({ sort: sortOption.key })}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                      activeSort === sortOption.key
                        ? "bg-navy text-white shadow-sm"
                        : "bg-ground text-navy hover:bg-slate-200"
                    }`}
                  >
                    {sortOption.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 3-Column Layout: Filter Sidebar (Left), Results (Center), Stay Summary (Right) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* ============================================================== */}
              {/* Left Column: Filter Sidebar */}
              {/* ============================================================== */}
              <aside
                className={`lg:col-span-3 bg-white p-5 rounded-2xl border border-line space-y-6 shadow-sm ${
                  isMobileFilterOpen ? "block" : "hidden lg:block"
                }`}
              >
                <div className="flex items-center justify-between pb-3 border-b border-line">
                  <span className="text-sm font-bold text-navy uppercase tracking-wider flex items-center gap-2">
                    <SlidersHorizontal className="w-4 h-4 text-red" /> Filter Stays
                  </span>
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="text-xs text-red font-semibold hover:underline flex items-center gap-1"
                  >
                    <RotateCcw className="w-3 h-3" /> Reset
                  </button>
                </div>

                {/* Price Filter */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-navy uppercase tracking-wider flex items-center justify-between">
                    <span>Max Price per Night</span>
                    <span className="text-red font-bold">₹{activeMaxPrice.toLocaleString("en-IN")}</span>
                  </label>
                  <input
                    type="range"
                    min={2000}
                    max={15000}
                    step={500}
                    value={activeMaxPrice}
                    onChange={(e) => updateQuery({ maxPrice: e.target.value })}
                    className="w-full accent-navy cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] text-muted font-medium">
                    <span>₹2,000</span>
                    <span>₹15,000</span>
                  </div>
                </div>

                {/* Property Type Filter */}
                <div className="space-y-2 pt-2 border-t border-line">
                  <span className="text-xs font-semibold text-navy uppercase tracking-wider block">
                    Property Type
                  </span>
                  <div className="space-y-1.5">
                    {PROPERTY_TYPE_OPTIONS.map((type) => {
                      const isChecked = activeTypes.includes(type);
                      return (
                        <label
                          key={type}
                          className="flex items-center gap-2.5 text-xs text-ink hover:text-navy cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleTogglePropertyType(type)}
                            className="w-4 h-4 rounded border-line text-navy focus:ring-navy"
                          />
                          <span>{type}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Amenities Filter */}
                <div className="space-y-2 pt-2 border-t border-line">
                  <span className="text-xs font-semibold text-navy uppercase tracking-wider block">
                    Amenities
                  </span>
                  <div className="space-y-1.5">
                    {AMENITY_OPTIONS.map((amenity) => {
                      const isChecked = activeAmenities.includes(amenity);
                      return (
                        <label
                          key={amenity}
                          className="flex items-center gap-2.5 text-xs text-ink hover:text-navy cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleToggleAmenity(amenity)}
                            className="w-4 h-4 rounded border-line text-navy focus:ring-navy"
                          />
                          <span>{amenity}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </aside>

              {/* ============================================================== */}
              {/* Center Column: Stays Result Cards */}
              {/* ============================================================== */}
              <div className="lg:col-span-6 space-y-4">
                {properties.length === 0 ? (
                  <div className="bg-white p-8 rounded-2xl border border-line text-center space-y-3">
                    <p className="font-semibold text-navy">No properties match your filter criteria.</p>
                    <p className="text-xs text-muted max-w-sm mx-auto">
                      Try broadening your search dates, adjusting the price ceiling, or clearing amenity filters.
                    </p>
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="inline-block mt-2 px-4 py-2 text-xs font-semibold rounded-full bg-navy text-white hover:bg-navy/90"
                    >
                      Reset All Filters
                    </button>
                  </div>
                ) : (
                  properties.map((property) => {
                    const isSelected = property.id === selectedPropertyId;
                    const totalStayInr = property.startingPriceInr * nights;

                    return (
                      <article
                        key={property.id}
                        data-testid="stay-card"
                        onClick={() => setSelectedPropertyId(property.id)}
                        className={`bg-white rounded-2xl border transition-all cursor-pointer p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:gap-5 shadow-sm hover:shadow-md ${
                          isSelected
                            ? "border-navy ring-2 ring-navy/10"
                            : "border-line hover:border-slate-300"
                        }`}
                      >
                        {/* Property Thumbnail */}
                        <div className="relative w-full sm:w-44 h-36 sm:h-auto rounded-xl overflow-hidden shrink-0">
                          <LabelledPlaceholder
                            title={property.name}
                            category={property.propertyType}
                            src={property.heroImage}
                            isDemo={property.isDemo}
                            caption={property.heroImage?.includes("/photos/") ? "Illustrative photo" : undefined}
                            alt={property.heroImage?.includes("/photos/") ? "Modern hotel room with twin beds, crisp white linens, and contemporary decor" : property.name}
                            aspect="h-full min-h-[140px]"
                            sizes="(max-width: 640px) 100vw, 176px"
                          />
                        </div>

                        {/* Content */}
                        <div className="flex-1 flex flex-col justify-between space-y-3">
                          <div>
                            <div className="flex items-center gap-1.5 text-xs text-muted mb-1">
                              <MapPin className="w-3.5 h-3.5 text-red shrink-0" />
                              <span>{property.area}, {property.destination}</span>
                            </div>
                            <h2 className="text-base sm:text-lg font-bold text-navy leading-snug">
                              {property.name}
                            </h2>
                            <p className="text-xs text-slate-600 line-clamp-2 mt-1">
                              {property.tagline}
                            </p>
                            {/* Amenities pills */}
                            <div className="flex flex-wrap gap-1.5 mt-2">
                              {property.amenities.slice(0, 3).map((amenity) => (
                                <span
                                  key={amenity}
                                  className="text-[10px] font-medium px-2 py-0.5 bg-ground text-navy rounded-md"
                                >
                                  {amenity}
                                </span>
                              ))}
                              {property.amenities.length > 3 && (
                                <span className="text-[10px] text-muted">
                                  +{property.amenities.length - 3} more
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Pricing & Actions */}
                          <div className="pt-3 border-t border-line flex items-center justify-between gap-3">
                            <div>
                              <div className="flex items-baseline gap-1.5">
                                <span className="text-base sm:text-lg font-extrabold text-navy">
                                  ₹{property.startingPriceInr.toLocaleString("en-IN")}
                                </span>
                                <span className="text-xs text-muted">/ night</span>
                                <span className="px-1.5 py-0.5 text-[10px] font-bold bg-red/10 text-red rounded">
                                  Sample
                                </span>
                              </div>
                              <p className="text-[11px] text-muted">
                                Total: ₹{totalStayInr.toLocaleString("en-IN")} ({nights} {nights === 1 ? "night" : "nights"})
                              </p>
                            </div>

                            <div className="flex items-center gap-2">
                              <Link
                                href={`/stays/${property.slug}?checkin=${initialResult.checkin}&checkout=${initialResult.checkout}&guests=${initialResult.guests}`}
                                className="px-3 py-1.5 text-xs font-semibold text-navy bg-ground hover:bg-slate-200 rounded-xl transition-all"
                              >
                                Details
                              </Link>
                              <Link
                                href={`/stays/${property.slug}/book?room=${property.rooms[0]?.id}&checkin=${initialResult.checkin}&checkout=${initialResult.checkout}&guests=${initialResult.guests}`}
                                className="px-3.5 py-1.5 text-xs font-bold text-white bg-navy hover:bg-navy/90 rounded-xl shadow-sm transition-all"
                              >
                                Book Now
                              </Link>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })
                )}
              </div>

              {/* ============================================================== */}
              {/* Right Column: Selected Stay Details Panel (Desktop) */}
              {/* ============================================================== */}
              <aside className="hidden lg:block lg:col-span-3 bg-white p-5 rounded-2xl border border-line shadow-sm space-y-4 sticky top-6">
                {selectedProperty ? (
                  <div className="space-y-4">
                    <div className="relative w-full h-40 rounded-xl overflow-hidden">
                      <LabelledPlaceholder
                        title={selectedProperty.name}
                        category={selectedProperty.propertyType}
                        src={selectedProperty.heroImage}
                        isDemo={selectedProperty.isDemo}
                        caption={selectedProperty.heroImage?.includes("/photos/") ? "Illustrative photo" : undefined}
                        alt={selectedProperty.heroImage?.includes("/photos/") ? "Modern hotel room with twin beds, crisp white linens, and contemporary decor" : selectedProperty.name}
                        aspect="h-40"
                        sizes="260px"
                      />
                    </div>

                    <div>
                      <span className="text-[11px] font-bold text-navy/70 uppercase tracking-wider">
                        {selectedProperty.destination} &bull; {selectedProperty.propertyType}
                      </span>
                      <h3 className="text-base font-bold text-navy mt-0.5">
                        {selectedProperty.name}
                      </h3>
                      <p className="text-xs text-muted mt-1">
                        {selectedProperty.area}
                      </p>
                    </div>

                    <div className="p-3 rounded-xl bg-ground/60 border border-line space-y-1.5 text-xs">
                      <div className="flex justify-between text-muted">
                        <span>Check-in:</span>
                        <strong className="text-navy">{initialResult.checkin}</strong>
                      </div>
                      <div className="flex justify-between text-muted">
                        <span>Check-out:</span>
                        <strong className="text-navy">{initialResult.checkout}</strong>
                      </div>
                      <div className="flex justify-between text-muted">
                        <span>Duration:</span>
                        <strong className="text-navy">{nights} {nights === 1 ? "night" : "nights"}</strong>
                      </div>
                      <div className="flex justify-between text-muted">
                        <span>Lead Room:</span>
                        <strong className="text-navy">{selectedProperty.rooms[0]?.name}</strong>
                      </div>
                    </div>

                    {/* Total Price Summary */}
                    <div className="pt-2 border-t border-line space-y-1">
                      <div className="flex justify-between items-baseline">
                        <span className="text-xs text-muted">Total Sample Fare:</span>
                        <span className="text-lg font-extrabold text-navy">
                          ₹{(selectedProperty.startingPriceInr * nights).toLocaleString("en-IN")}
                        </span>
                      </div>
                      <p className="text-[10px] text-muted">
                        Includes estimated taxes &amp; service charges.
                      </p>
                    </div>

                    <Link
                      href={`/stays/${selectedProperty.slug}/book?room=${selectedProperty.rooms[0]?.id}&checkin=${initialResult.checkin}&checkout=${initialResult.checkout}&guests=${initialResult.guests}`}
                      className="w-full h-11 rounded-xl bg-navy hover:bg-navy/90 text-white font-bold text-xs flex items-center justify-center gap-2 shadow transition-all"
                    >
                      <span>Proceed to Book</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>

                    <div className="flex items-center gap-2 text-[11px] text-muted pt-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>{selectedProperty.cancellationPolicy.summary}</span>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12 text-muted text-xs space-y-2">
                    <Info className="w-8 h-8 text-slate-300 mx-auto" />
                    <p className="font-medium text-navy">Select a stay to view details</p>
                    <p>Click on any property card to view room pricing and policy summary.</p>
                  </div>
                )}
              </aside>
            </div>
          </div>
        )}
      </main>

      <ContextualWhatsApp destinationName="Kerala" />
      <Footer />
    </div>
  );
}
