"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { Header, CategoryPills, Breadcrumb, Footer } from "@letgetgo/ui";
import type { HotelProperty, NearbyLandmark } from "@letgetgo/db";
import { MapPin, Star } from "lucide-react";
import { DemoBanner } from "../../../components/demo-banner";
import { StaysSearchBand } from "../../../components/stays-search-band";
import { ContextualWhatsApp } from "../../../components/contextual-whatsapp";
import { StayDetailGallery } from "../../../components/stay-detail-gallery";
import {
  StayOverviewsSection,
  StayExtraTabsContent
} from "../../../components/stay-detail-sections";
import { StayRoomsSection } from "../../../components/stay-rooms-section";

export type StayDetailTabKey =
  | "overviews"
  | "rooms"
  | "facilities"
  | "policies"
  | "reviews"
  | "map";

const VALID_TABS: StayDetailTabKey[] = [
  "overviews",
  "rooms",
  "facilities",
  "policies",
  "reviews",
  "map"
];

function normalizeTab(raw?: string | null): StayDetailTabKey {
  const candidate = (raw || "").toLowerCase();
  if (VALID_TABS.includes(candidate as StayDetailTabKey)) {
    return candidate as StayDetailTabKey;
  }
  return "overviews";
}

function calculateNights(startStr: string, endStr: string): number {
  const s = new Date(startStr).getTime();
  const e = new Date(endStr).getTime();
  if (Number.isNaN(s) || Number.isNaN(e) || e <= s) return 1;
  return Math.max(1, Math.round((e - s) / (1000 * 60 * 60 * 24)));
}

export interface HotelDetailClientProps {
  property: HotelProperty;
  checkin: string;
  checkout: string;
  guests?: number;
  destinationPropertyCount?: number;
  nearbyLandmarks?: NearbyLandmark[];
  initialTab?: string;
}

export function HotelDetailClient({
  property,
  checkin,
  checkout,
  guests = 2,
  destinationPropertyCount = 0,
  nearbyLandmarks = [],
  initialTab
}: HotelDetailClientProps) {
  const [activeTab, setActiveTab] = useState<StayDetailTabKey>(() =>
    normalizeTab(initialTab)
  );
  const [selectedRoomId, setSelectedRoomId] = useState<string>(
    property.rooms[0]?.id || ""
  );
  const tabsBarRef = useRef<HTMLDivElement>(null);

  const nights = calculateNights(checkin, checkout);

  const handleSelectTab = (tab: StayDetailTabKey, shouldScroll = false) => {
    setActiveTab(tab);
    if (shouldScroll && tabsBarRef.current) {
      tabsBarRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const tabItems: Array<{ key: StayDetailTabKey; label: string }> = [
    { key: "overviews", label: "Overviews" },
    { key: "rooms", label: "Rooms" },
    { key: "facilities", label: "Facilities" },
    { key: "policies", label: "Guest Policies" },
    { key: "reviews", label: "Reviews" },
    { key: "map", label: "Map" }
  ];

  const factBadges: string[] = [property.propertyType];
  if (property.amenities.includes("Free WiFi")) {
    factBadges.push("Free WiFi");
  }
  if (property.amenities.includes("Complimentary Breakfast")) {
    factBadges.push("Complimentary Breakfast");
  }

  const seeAllLabel =
    destinationPropertyCount > 0
      ? `See all ${destinationPropertyCount} properties in ${property.destination}`
      : `See all properties in ${property.destination}`;

  const destinationFilterHref = `/stays?destination=${encodeURIComponent(
    property.destination
  )}`;

  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between selection:bg-navy selection:text-white w-full overflow-x-hidden font-poppins">
      <Header variant="inner" activePath="/stays" />
      <CategoryPills activeCategory="hotels" />

      {property.isDemo && (
        <DemoBanner itemType="stay fares or room availability" />
      )}

      {/* Navy-to-red stays search band (matches legacy book-accomodation.html) */}
      <StaysSearchBand
        initialDestination={property.destination}
        initialCheckin={checkin}
        initialCheckout={checkout}
        initialGuests={guests}
        initialRooms={1}
      />

      {/* Legacy Breadcrumb + right-aligned "See all properties in {destination}" */}
      <div className="bg-white border-b border-line px-4 sm:px-6 lg:px-10 py-3">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <Breadcrumb
            items={[
              { label: "Home", href: "/" },
              { label: "Stays", href: "/stays" },
              { label: property.destination, href: destinationFilterHref },
              { label: property.name }
            ]}
          />
          <Link
            href={destinationFilterHref}
            data-testid="see-all-destination-link"
            className="text-mid-blue font-semibold hover:underline shrink-0"
          >
            {seeAllLabel}
          </Link>
        </div>
      </div>

      <main className="w-full flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-6 space-y-5">
        {/* Property Header Card (matches legacy .hotel-header) */}
        <section
          aria-label="Property summary"
          className="bg-white rounded-2xl border border-line p-5 sm:p-6 shadow-xs space-y-3"
        >
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <h1 className="text-xl sm:text-2xl font-bold text-navy break-words">
                {property.name}
              </h1>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                {property.hasReviews && property.ratingScore ? (
                  <span
                    aria-label={`Rated ${property.ratingScore} out of 5`}
                    className="inline-flex items-center gap-0.5 text-navy font-semibold"
                  >
                    <Star className="w-3.5 h-3.5 text-navy fill-navy" aria-hidden="true" />
                    <span>{property.ratingScore.toFixed(1)}</span>
                  </span>
                ) : null}
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-red shrink-0" aria-hidden="true" />
                  <span>
                    {property.area}, {property.destination}, India
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => handleSelectTab("map", true)}
                  className="text-mid-blue font-bold uppercase tracking-wide hover:underline cursor-pointer"
                >
                  See map
                </button>
              </div>

              {/* Badges strictly from real facts (no Best Seller / Hygiene Plus) */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {factBadges.map((badge) => (
                  <span
                    key={badge}
                    className="px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-ground text-navy border border-line"
                  >
                    {badge}
                  </span>
                ))}
                {property.isDemo && (
                  <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-red/10 text-red">
                    Sample
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-row md:flex-col items-center md:items-end justify-between gap-2 shrink-0 border-t md:border-t-0 pt-3 md:pt-0 border-line">
              <div className="text-left md:text-right">
                <div className="flex items-baseline gap-1 md:justify-end">
                  <span className="text-xs text-muted">From</span>
                  <span className="text-xl font-bold text-navy">
                    &#8377;{property.startingPriceInr.toLocaleString("en-IN")}
                  </span>
                  <span className="text-xs text-muted">/ night</span>
                </div>
                {property.isDemo && (
                  <span className="text-[11px] font-semibold text-red">Sample rate</span>
                )}
              </div>
              <button
                type="button"
                onClick={() => handleSelectTab("rooms", true)}
                className="px-5 py-2 rounded-full bg-gradient-brand text-white text-xs font-bold uppercase tracking-wide shadow-sm hover:opacity-95 transition-opacity cursor-pointer"
              >
                Select Room
              </button>
            </div>
          </div>
        </section>

        {/* Legacy .room_gallery block */}
        <StayDetailGallery
          slug={property.slug}
          propertyName={property.name}
          media={property.media}
          isDemo={property.isDemo}
        />

        {/* Sticky Tab Navigation (matches legacy .card-links.sticky) */}
        <div
          ref={tabsBarRef}
          className="sticky top-0 z-20 bg-white rounded-xl border border-line shadow-xs px-2 sm:px-4"
        >
          <nav
            role="tablist"
            aria-label="Stay details sections"
            className="flex items-center gap-1 sm:gap-2 overflow-x-auto"
          >
            {tabItems.map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  data-testid={`tab-${tab.key}`}
                  onClick={() => handleSelectTab(tab.key, false)}
                  className={`px-3 sm:px-4 py-3 text-xs sm:text-sm font-semibold whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                    isActive
                      ? "border-navy text-navy"
                      : "border-transparent text-muted hover:text-navy"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Active Tab Panel */}
        <div role="tabpanel" aria-label={activeTab}>
          {activeTab === "overviews" && (
            <StayOverviewsSection
              property={property}
              nearbyLandmarks={nearbyLandmarks}
              onSwitchTab={(tab) => handleSelectTab(tab, true)}
            />
          )}

          {activeTab === "rooms" && (
            <StayRoomsSection
              property={property}
              checkin={checkin}
              checkout={checkout}
              guests={guests}
              nights={nights}
              selectedRoomId={selectedRoomId}
              onSelectRoom={setSelectedRoomId}
            />
          )}

          {(activeTab === "facilities" ||
            activeTab === "policies" ||
            activeTab === "reviews" ||
            activeTab === "map") && (
            <StayExtraTabsContent activeTab={activeTab} property={property} />
          )}
        </div>
      </main>

      <ContextualWhatsApp destinationName={property.destination} />
      <Footer />
    </div>
  );
}
