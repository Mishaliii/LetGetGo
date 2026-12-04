"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Header, CategoryPills, Footer, PillButton } from "@letgetgo/ui";
import { DemoBanner } from "../../components/demo-banner";
import { StaysSearchBand } from "../../components/stays-search-band";
import { StaysFilterToolbar } from "../../components/stays-filter-toolbar";
import { StaysResultCard } from "../../components/stays-result-card";
import { StaysMapPanel } from "../../components/stays-map-panel";
import { ContextualWhatsApp } from "../../components/contextual-whatsapp";
import {
  filterHotelProperties,
  normalizeStaySort,
  sortHotelProperties,
  type HotelSearchResult,
  type StaySortOption
} from "@letgetgo/db";
import { Building2, List, Map as MapIcon } from "lucide-react";

interface StaysClientProps {
  initialResult: HotelSearchResult | null;
  searchParams: {
    destination?: string;
    location?: string;
    checkin?: string;
    checkout?: string;
    guests?: number;
    rooms?: number;
    minPrice?: number;
    maxPrice?: number;
    minRating?: number;
    propertyTypes?: string[];
    amenities?: string[];
    sort?: StaySortOption;
  };
}

// Top Viewed is omitted until real view counts exist; Distance is shown only when a destination or visitor location is known.
const BASE_SORT_TABS: Array<{ id: StaySortOption; label: string }> = [
  { id: "recommended", label: "Best Match" },
  { id: "price_asc", label: "Lowest Price First" }
];

function formatDistanceDestination(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

export function StaysClient({ initialResult, searchParams }: StaysClientProps) {
  const pathname = usePathname();
  const liveSearch = useSearchParams();

  const baseProperties = useMemo(
    () => initialResult?.properties || [],
    [initialResult?.properties]
  );

  const { minPriceInr, maxPriceInr } = useMemo(() => {
    if (baseProperties.length === 0) return { minPriceInr: 0, maxPriceInr: 0 };
    const prices = baseProperties.map((p) => p.startingPriceInr);
    return {
      minPriceInr: Math.min(...prices),
      maxPriceInr: Math.max(...prices)
    };
  }, [baseProperties]);

  const hasAnyReviews = useMemo(
    () => baseProperties.some((p) => p.hasReviews && p.reviewCount > 0),
    [baseProperties]
  );

  const [activeTypes, setActiveTypes] = useState<string[]>(
    searchParams.propertyTypes || []
  );
  const [activeAmenities, setActiveAmenities] = useState<string[]>(
    searchParams.amenities || []
  );
  const [maxPriceVal, setMaxPriceVal] = useState<number | null>(
    searchParams.maxPrice ?? null
  );
  const [activeLocation, setActiveLocation] = useState<string>(
    searchParams.location || ""
  );
  const [minRating, setMinRating] = useState<number>(
    searchParams.minRating || 0
  );
  const [activeSort, setActiveSort] = useState<StaySortOption>(
    searchParams.sort || "recommended"
  );
  const [visitorCoords, setVisitorCoords] = useState<[number, number] | null>(null);
  const [selectedPropertyId, setSelectedPropertyId] = useState<string>(
    baseProperties[0]?.id || ""
  );
  const [showMobileMap, setShowMobileMap] = useState(false);

  // Passively read visitor geolocation when permission is already granted (no unsolicited prompt)
  useEffect(() => {
    if (typeof window === "undefined") return;
    let active = true;

    const readCachedCoords = () => {
      try {
        const cached = window.sessionStorage.getItem("lgg_visitor_coords");
        if (cached) {
          const parsed = JSON.parse(cached) as { lat?: number; lng?: number };
          if (typeof parsed.lat === "number" && typeof parsed.lng === "number" && active) {
            setVisitorCoords([parsed.lat, parsed.lng]);
          }
        }
      } catch {
        // ignore storage errors
      }
    };

    Promise.resolve().then(readCachedCoords);

    const requestIfGranted = () => {
      if (!("geolocation" in navigator)) return;
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          if (!active) return;
          const coords: [number, number] = [pos.coords.latitude, pos.coords.longitude];
          setVisitorCoords(coords);
          try {
            window.sessionStorage.setItem(
              "lgg_visitor_coords",
              JSON.stringify({ lat: pos.coords.latitude, lng: pos.coords.longitude })
            );
          } catch {
            // ignore storage errors
          }
        },
        () => {
          // ignore refused/unavailable geolocation
        },
        { timeout: 6000, maximumAge: 300000 }
      );
    };

    if ("permissions" in navigator && typeof navigator.permissions.query === "function") {
      navigator.permissions
        .query({ name: "geolocation" as PermissionName })
        .then((status) => {
          if (!active) return;
          if (status.state === "granted") {
            requestIfGranted();
          }
          status.onchange = () => {
            if (active && status.state === "granted") {
              requestIfGranted();
            }
          };
        })
        .catch(() => {
          // permissions query unsupported
        });
    }

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const syncFromParams = (sp: URLSearchParams) => {
      const pt = sp.get("propertyType");
      setActiveTypes(pt ? pt.split(",").map((s) => s.trim()).filter(Boolean) : []);
      const am = sp.get("amenities");
      setActiveAmenities(am ? am.split(",").map((s) => s.trim()).filter(Boolean) : []);
      const rawMax = sp.get("maxPrice");
      setMaxPriceVal(rawMax ? parseInt(rawMax, 10) || null : null);
      setActiveLocation(sp.get("location") || "");
      const rawRating = sp.get("minRating");
      setMinRating(rawRating ? parseFloat(rawRating) || 0 : 0);
      setActiveSort(normalizeStaySort(sp.get("sort")));
    };

    syncFromParams(new URLSearchParams(liveSearch.toString()));
    const onPopState = () => syncFromParams(new URLSearchParams(window.location.search));
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [liveSearch]);

  const replaceUrlFilterParams = (updates: Record<string, string | undefined>) => {
    if (typeof window === "undefined") return;
    const current = new URLSearchParams(window.location.search);
    Object.entries(updates).forEach(([k, v]) => {
      if (!v || v === "all") current.delete(k);
      else current.set(k, v);
    });
    const qs = current.toString();
    window.history.replaceState(
      window.history.state,
      "",
      qs ? `${pathname}?${qs}` : pathname
    );
  };

  const knownDestination = useMemo(() => {
    const loc = activeLocation.trim();
    if (loc && loc.toLowerCase() !== "all") return formatDistanceDestination(loc);
    const dest = (searchParams.destination || "").trim();
    if (dest && dest.toLowerCase() !== "all") return formatDistanceDestination(dest);
    return "";
  }, [activeLocation, searchParams.destination]);

  const sortTabs = useMemo(() => {
    const tabs = [...BASE_SORT_TABS];
    if (knownDestination) {
      tabs.push({ id: "distance", label: `Distance from ${knownDestination}` });
    } else if (visitorCoords) {
      tabs.push({ id: "distance", label: "Distance from you" });
    }
    return tabs;
  }, [knownDestination, visitorCoords]);

  const effectiveSort: StaySortOption = sortTabs.some((t) => t.id === activeSort)
    ? activeSort
    : "recommended";

  const filteredProperties = useMemo(() => {
    const matched = filterHotelProperties(baseProperties, {
      location: activeLocation || undefined,
      propertyTypes: activeTypes.length > 0 ? activeTypes : undefined,
      amenities: activeAmenities.length > 0 ? activeAmenities : undefined,
      minRating: hasAnyReviews && minRating > 0 ? minRating : undefined,
      maxPrice:
        maxPriceVal !== null && maxPriceInr > minPriceInr && maxPriceVal < maxPriceInr
          ? maxPriceVal
          : undefined
    });
    return sortHotelProperties(matched, effectiveSort, {
      referenceCoords: knownDestination ? null : visitorCoords,
      destination: knownDestination || undefined
    });
  }, [
    baseProperties,
    activeLocation,
    activeTypes,
    activeAmenities,
    hasAnyReviews,
    minRating,
    maxPriceVal,
    maxPriceInr,
    minPriceInr,
    effectiveSort,
    knownDestination,
    visitorCoords
  ]);

  const handleTogglePropertyType = (type: string) => {
    const next = activeTypes.includes(type)
      ? activeTypes.filter((t) => t !== type)
      : [...activeTypes, type];
    setActiveTypes(next);
    replaceUrlFilterParams({
      propertyType: next.length > 0 ? next.join(",") : undefined
    });
  };

  const handleToggleAmenity = (amenity: string) => {
    const next = activeAmenities.includes(amenity)
      ? activeAmenities.filter((a) => a !== amenity)
      : [...activeAmenities, amenity];
    setActiveAmenities(next);
    replaceUrlFilterParams({
      amenities: next.length > 0 ? next.join(",") : undefined
    });
  };

  const handleResetFilters = () => {
    setActiveTypes([]);
    setActiveAmenities([]);
    setMaxPriceVal(null);
    setActiveLocation("");
    setMinRating(0);
    setActiveSort("recommended");
    replaceUrlFilterParams({
      propertyType: undefined,
      amenities: undefined,
      maxPrice: undefined,
      location: undefined,
      minRating: undefined,
      sort: undefined
    });
  };

  const bookingParams = new URLSearchParams();
  if (initialResult?.checkin) bookingParams.set("checkin", initialResult.checkin);
  if (initialResult?.checkout) bookingParams.set("checkout", initialResult.checkout);
  if (initialResult?.guests) bookingParams.set("guests", String(initialResult.guests));
  const bookingQueryString = bookingParams.toString();

  const effectiveSelectedId = filteredProperties.some((p) => p.id === selectedPropertyId)
    ? selectedPropertyId
    : filteredProperties[0]?.id || "";

  const nights = initialResult?.nights || 1;

  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between selection:bg-navy selection:text-white w-full overflow-x-hidden font-poppins">
      <Header variant="inner" activePath="/stays" />
      <CategoryPills activeCategory="stays" />
      {initialResult?.isDemo && (
        <DemoBanner itemType="stay fares or room availability" />
      )}

      <main className="w-full flex-1">
        <StaysSearchBand
          initialDestination={searchParams.destination}
          initialCheckin={initialResult?.checkin || searchParams.checkin}
          initialCheckout={initialResult?.checkout || searchParams.checkout}
          initialGuests={initialResult?.guests || searchParams.guests}
          initialRooms={initialResult?.roomsCount || searchParams.rooms}
        />

        {!initialResult ? (
          <section className="max-w-3xl mx-auto px-4 py-16 text-center space-y-5">
            <div className="w-16 h-16 rounded-full bg-white border border-line flex items-center justify-center mx-auto text-navy shadow-xs">
              <Building2 className="w-8 h-8" aria-hidden="true" />
            </div>
            <h2 className="text-2xl font-bold text-navy">
              Search Through Our Stay Partners
            </h2>
            <p className="text-sm text-ink/75 max-w-lg mx-auto">
              Live Kerala stay availability is served through our catalogue or licensed partners. No sample stays are shown outside demo mode.
            </p>
            <div className="pt-2">
              <Link href="/transfers">
                <PillButton variant="outline" size="md">
                  Browse Fixed-Price Transfers
                </PillButton>
              </Link>
            </div>
          </section>
        ) : (
          <>
            <StaysFilterToolbar
              allProperties={baseProperties}
              minPriceInr={minPriceInr}
              maxPriceInr={maxPriceInr}
              maxPriceVal={maxPriceVal}
              onPriceChange={(val) => {
                const next = val >= maxPriceInr ? null : val;
                setMaxPriceVal(next);
                replaceUrlFilterParams({
                  maxPrice: next !== null ? String(next) : undefined
                });
              }}
              activeTypes={activeTypes}
              onTogglePropertyType={handleTogglePropertyType}
              onClearPropertyTypes={() => {
                setActiveTypes([]);
                replaceUrlFilterParams({ propertyType: undefined });
              }}
              hasAnyReviews={hasAnyReviews}
              minRating={minRating}
              onMinRatingChange={(rating) => {
                setMinRating(rating);
                replaceUrlFilterParams({
                  minRating: rating > 0 ? String(rating) : undefined
                });
              }}
              activeLocation={activeLocation}
              onLocationChange={(loc) => {
                setActiveLocation(loc);
                replaceUrlFilterParams({ location: loc || undefined });
              }}
              activeAmenities={activeAmenities}
              onToggleAmenity={handleToggleAmenity}
              onClearAmenities={() => {
                setActiveAmenities([]);
                replaceUrlFilterParams({ amenities: undefined });
              }}
              onResetAll={handleResetFilters}
            />

            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-6 space-y-4">
              {/* Mobile Map Toggle + Results Header */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs sm:text-sm font-semibold text-navy">
                  {filteredProperties.length}{" "}
                  {filteredProperties.length === 1 ? "stay" : "stays"} found in{" "}
                  <span className="capitalize">
                    {searchParams.destination === "all" || !searchParams.destination
                      ? "Kerala"
                      : searchParams.destination}
                  </span>{" "}
                  ({nights} {nights === 1 ? "night" : "nights"})
                </p>

                <button
                  type="button"
                  aria-expanded={showMobileMap}
                  onClick={() => setShowMobileMap((prev) => !prev)}
                  className="lg:hidden inline-flex items-center gap-1.5 rounded-full border border-navy bg-white px-4 py-1.5 text-xs font-semibold text-navy hover:bg-ground cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
                >
                  {showMobileMap ? (
                    <>
                      <List className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>List</span>
                    </>
                  ) : (
                    <>
                      <MapIcon className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Map</span>
                    </>
                  )}
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* Left: Sort Tabs + Result Cards */}
                <div
                  className={`lg:col-span-8 space-y-4 ${
                    showMobileMap ? "hidden lg:block" : "block"
                  }`}
                >
                  <div
                    role="tablist"
                    aria-label="Sort stays"
                    className="bg-white rounded-md border border-line flex flex-wrap items-center overflow-hidden"
                  >
                    <span className="px-4 py-3 text-xs font-bold text-ink border-r border-line bg-ground/35">
                      Sort
                    </span>
                    {sortTabs.map((tab) => {
                      const active = effectiveSort === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => {
                            setActiveSort(tab.id);
                            replaceUrlFilterParams({
                              sort: tab.id === "recommended" ? undefined : tab.id
                            });
                          }}
                          className={`flex-1 min-w-[110px] px-3 py-3 text-xs font-semibold text-center border-b-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue ${
                            active
                              ? "text-navy border-red bg-ground/20"
                              : "text-muted border-transparent hover:text-navy"
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  {filteredProperties.length === 0 ? (
                    <div className="bg-white p-10 rounded-md border border-line text-center space-y-3 shadow-xs">
                      <p className="font-bold text-navy text-base">
                        No stays matching your filters
                      </p>
                      <p className="text-xs text-muted max-w-sm mx-auto">
                        Try clearing property type, price range, location, or amenity filters to see all available Kerala stays.
                      </p>
                      <button
                        type="button"
                        onClick={handleResetFilters}
                        className="px-5 py-2.5 rounded-full bg-navy text-white text-xs font-semibold hover:bg-navy/90 cursor-pointer"
                      >
                        Reset All
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {filteredProperties.map((property) => (
                        <StaysResultCard
                          key={property.id}
                          property={property}
                          nights={nights}
                          isSelected={property.id === effectiveSelectedId}
                          queryString={bookingQueryString}
                          onSelect={() => setSelectedPropertyId(property.id)}
                        />
                      ))}
                    </div>
                  )}
                </div>

                {/* Right: MapLibre Panel (hidden behind "Map" toggle on phone) */}
                <aside
                  aria-label="Stays map"
                  className={`lg:col-span-4 lg:sticky lg:top-20 ${
                    showMobileMap ? "block" : "hidden lg:block"
                  }`}
                >
                  <StaysMapPanel
                    properties={filteredProperties}
                    selectedPropertyId={effectiveSelectedId}
                    queryString={bookingQueryString}
                    onSelectProperty={setSelectedPropertyId}
                    isVisibleOnMobile={showMobileMap}
                  />
                </aside>
              </div>
            </section>
          </>
        )}
      </main>

      <ContextualWhatsApp destinationName="Kerala Stays Desk" />
      <Footer />
    </div>
  );
}
