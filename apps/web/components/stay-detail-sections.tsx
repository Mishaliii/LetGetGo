"use client";

import React, { useMemo } from "react";
import {
  Wifi,
  Waves,
  Coffee,
  Wind,
  Car,
  Sparkles,
  Check,
  ShieldCheck,
  Building2,
  MapPin,
  Clock,
  Star,
  ArrowRight
} from "lucide-react";
import {
  extractStayWellnessGroups,
  type HotelProperty,
  type NearbyLandmark,
  type StayAmenity
} from "@letgetgo/db";
import { MapLibreSingle } from "./maplibre-single";

export function StayAmenityIcon({ amenity }: { amenity: StayAmenity | string }) {
  switch (amenity) {
    case "Free WiFi":
      return <Wifi className="w-4 h-4 text-navy shrink-0" aria-hidden="true" />;
    case "Swimming Pool":
      return <Waves className="w-4 h-4 text-navy shrink-0" aria-hidden="true" />;
    case "Complimentary Breakfast":
      return <Coffee className="w-4 h-4 text-navy shrink-0" aria-hidden="true" />;
    case "Air Conditioning":
      return <Wind className="w-4 h-4 text-navy shrink-0" aria-hidden="true" />;
    case "Free Parking":
      return <Car className="w-4 h-4 text-navy shrink-0" aria-hidden="true" />;
    case "Ayurvedic Spa":
      return <Sparkles className="w-4 h-4 text-navy shrink-0" aria-hidden="true" />;
    default:
      return <Check className="w-4 h-4 text-navy shrink-0" aria-hidden="true" />;
  }
}

interface StayOverviewsSectionProps {
  property: HotelProperty;
  nearbyLandmarks: NearbyLandmark[];
  onSwitchTab: (tab: "rooms" | "map" | "reviews") => void;
}

export function StayOverviewsSection({
  property,
  nearbyLandmarks,
  onSwitchTab
}: StayOverviewsSectionProps) {
  const wellnessGroups = useMemo(
    () => extractStayWellnessGroups(property),
    [property]
  );

  const maxGuestCapacity = useMemo(() => {
    if (property.rooms.length === 0) return 2;
    return Math.max(...property.rooms.map((r) => r.capacityGuests));
  }, [property.rooms]);

  const highlights = [
    {
      title: `${property.propertyType} in ${property.area}`,
      detail: `${property.location.address}. ${property.tagline}.`
    },
    {
      title: "Cancellation Policy",
      detail: property.cancellationPolicy.summary
    },
    {
      title: "Rooms & Occupancy",
      detail: `${property.rooms.length} room ${
        property.rooms.length === 1 ? "category" : "categories"
      } listed, accommodating up to ${maxGuestCapacity} guests per unit.`
    },
    {
      title: "Property Seller",
      detail: `${property.seller.name} — ${property.seller.disclosure}.`
    }
  ];

  const hasPublishedReviews = property.hasReviews && property.reviewCount > 0;

  return (
    <div className="space-y-6" data-testid="panel-overviews">
      {/* 1. Amenity icon strip */}
      <div className="bg-white rounded-2xl border border-line p-4 sm:p-5 shadow-xs">
        <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {property.amenities.map((amenity) => (
            <li
              key={amenity}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-ground/60 border border-line/70 text-xs font-medium text-navy"
            >
              <StayAmenityIcon amenity={amenity} />
              <span className="truncate">{amenity}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* 2. Property Highlights strictly from real stay data */}
      <div className="bg-white rounded-2xl border border-line p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-navy">Property Highlights</h2>
          <button
            type="button"
            onClick={() => onSwitchTab("rooms")}
            className="text-xs font-bold text-navy hover:underline inline-flex items-center gap-1 cursor-pointer self-start sm:self-auto"
          >
            <span>See room rates</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
        <p className="text-sm text-ink/85 leading-relaxed">{property.description}</p>
        <dl className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
          {highlights.map((item) => (
            <div
              key={item.title}
              className="p-4 rounded-xl bg-ground/50 border border-line/80 space-y-1"
            >
              <dt className="text-xs font-bold text-navy flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-mid-blue shrink-0" aria-hidden="true" />
                <span>{item.title}</span>
              </dt>
              <dd className="text-xs text-muted leading-relaxed pl-6">{item.detail}</dd>
            </div>
          ))}
        </dl>
      </div>

      {/* 3. Nearby landmarks + small MapLibre map + honest rating card */}
      <div className="bg-white rounded-2xl border border-line p-5 sm:p-6 shadow-xs">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-5 space-y-2">
            <div className="h-52 rounded-xl overflow-hidden border border-line">
              <MapLibreSingle
                name={property.name}
                slug={property.slug}
                district={property.destination}
                coordinates={[property.location.lng, property.location.lat]}
              />
            </div>
            <button
              type="button"
              onClick={() => onSwitchTab("map")}
              className="text-xs font-semibold text-navy hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5 text-red" aria-hidden="true" />
              <span>Open full map view</span>
            </button>
          </div>

          <div className="lg:col-span-4 space-y-3" data-testid="nearby-landmarks-card">
            <h3 className="text-sm font-bold text-navy">Nearby Landmarks</h3>
            {nearbyLandmarks.length > 0 ? (
              <ul className="divide-y divide-line border border-line rounded-xl bg-ground/40">
                {nearbyLandmarks.map((lm) => (
                  <li
                    key={lm.id}
                    className="px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="text-ink font-medium truncate">{lm.name}</span>
                    <span className="text-muted font-semibold shrink-0">
                      {lm.distanceKm.toFixed(1)} km
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-muted p-3.5 rounded-xl bg-ground/40 border border-line">
                No published nearby landmarks with verified coordinates in {property.destination} yet.
              </p>
            )}
          </div>

          <div className="lg:col-span-3 space-y-3">
            <div className="p-4 rounded-xl bg-ground/60 border border-line space-y-2">
              {hasPublishedReviews && property.ratingScore ? (
                <>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-mid-blue text-white text-sm font-bold">
                      {property.ratingScore.toFixed(1)}
                    </span>
                    <span className="text-xs font-bold text-navy">
                      {property.reviewCount} verified{" "}
                      {property.reviewCount === 1 ? "review" : "reviews"}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSwitchTab("reviews")}
                    className="text-xs font-semibold text-navy hover:underline cursor-pointer"
                  >
                    Read reviews
                  </button>
                </>
              ) : (
                <>
                  <p className="text-sm font-bold text-navy">No reviews yet</p>
                  <p className="text-[11px] text-muted leading-relaxed">
                    Guest ratings appear here only after moderated guest reviews are published.
                  </p>
                  <button
                    type="button"
                    onClick={() => onSwitchTab("reviews")}
                    className="text-xs font-semibold text-navy hover:underline cursor-pointer"
                  >
                    See Reviews tab
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 4. Conditional Wellness block — ONLY rendered when property has wellness data */}
      {wellnessGroups.length > 0 && (
        <div
          data-testid="stay-wellness-section"
          className="bg-white rounded-2xl border border-line p-5 sm:p-6 shadow-xs space-y-4"
        >
          <div>
            <h2 className="text-lg font-bold text-navy">Wellness</h2>
            <p className="text-xs text-muted mt-0.5">
              On-site wellness amenities listed for this property.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {wellnessGroups.map((group) => (
              <div
                key={group.title}
                className="p-4 rounded-xl bg-ground/50 border border-line space-y-2"
              >
                <div className="flex items-center gap-2 text-navy font-bold text-sm">
                  {group.title.toLowerCase().includes("spa") ? (
                    <Sparkles className="w-4 h-4 text-red shrink-0" aria-hidden="true" />
                  ) : (
                    <Waves className="w-4 h-4 text-mid-blue shrink-0" aria-hidden="true" />
                  )}
                  <h3>{group.title}</h3>
                </div>
                <ul className="space-y-1.5 text-xs text-ink">
                  {group.items.map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-mid-blue shrink-0" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function StayExtraTabsContent({
  activeTab,
  property
}: {
  activeTab: "facilities" | "policies" | "reviews" | "map";
  property: HotelProperty;
}) {
  if (activeTab === "facilities") {
    return (
      <div
        data-testid="panel-facilities"
        className="bg-white rounded-2xl border border-line p-5 sm:p-6 shadow-xs space-y-4"
      >
        <h2 className="text-lg font-bold text-navy">Facilities</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {property.amenities.map((amenity) => (
            <div
              key={amenity}
              className="flex items-center gap-3 p-3.5 rounded-xl bg-ground/50 border border-line"
            >
              <StayAmenityIcon amenity={amenity} />
              <span className="text-xs font-semibold text-navy">{amenity}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeTab === "policies") {
    return (
      <div
        data-testid="panel-policies"
        className="bg-white rounded-2xl border border-line p-5 sm:p-6 shadow-xs space-y-5"
      >
        <h2 className="text-lg font-bold text-navy">Guest Policies</h2>
        <div className="p-4 rounded-xl bg-ground/60 border border-line space-y-1">
          <p className="text-xs font-bold text-navy">Cancellation &amp; Refund Policy</p>
          <p className="text-xs text-ink">{property.cancellationPolicy.summary}</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl border border-line space-y-1">
            <span className="font-bold text-navy inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-navy" aria-hidden="true" />
              Check-in &amp; Check-out
            </span>
            <p className="text-muted">
              Check-in: {property.checkInTime || "2:00 PM"} &bull; Check-out:{" "}
              {property.checkOutTime || "11:00 AM"}
            </p>
          </div>
          <div className="p-4 rounded-xl border border-line space-y-1">
            <span className="font-bold text-navy inline-flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-navy" aria-hidden="true" />
              Seller &amp; Verification
            </span>
            <p className="text-muted">
              {property.seller.name} ({property.seller.disclosure})
            </p>
          </div>
        </div>
        <ul className="list-disc list-inside text-xs text-muted space-y-1">
          <li>Valid government photo ID is required for all guests at check-in.</li>
          {property.guestPolicy && <li>{property.guestPolicy}</li>}
          {property.isDemo ? (
            <li>Demo property listing: no real reservation or card charge occurs.</li>
          ) : (
            <li>Bookings are confirmed after supplier / ops verification.</li>
          )}
        </ul>
      </div>
    );
  }

  if (activeTab === "reviews") {
    const hasReviews =
      Boolean(property.reviews && property.reviews.length > 0) ||
      (property.hasReviews && property.reviewCount > 0);
    return (
      <div
        data-testid="panel-reviews"
        className="bg-white rounded-2xl border border-line p-5 sm:p-6 shadow-xs space-y-4"
      >
        <h2 className="text-lg font-bold text-navy">Reviews</h2>
        {hasReviews && property.reviews && property.reviews.length > 0 ? (
          <div className="space-y-3">
            {property.reviews.map((rev) => (
              <article
                key={rev.id}
                className="p-4 rounded-xl bg-ground/50 border border-line space-y-1.5"
              >
                <div className="flex items-center justify-between text-xs">
                  <strong className="text-navy">{rev.authorName}</strong>
                  <span className="inline-flex items-center gap-1 font-bold text-navy">
                    <Star className="w-3.5 h-3.5 text-navy fill-navy" aria-hidden="true" />
                    {rev.rating}/5
                  </span>
                </div>
                <p className="text-xs text-ink">{rev.body}</p>
              </article>
            ))}
          </div>
        ) : (
          <div
            data-testid="reviews-empty-state"
            className="p-6 rounded-xl bg-ground/50 border border-line text-center space-y-1.5"
          >
            <p className="text-sm font-bold text-navy">No reviews yet</p>
            <p className="text-xs text-muted">
              Verified reviews are displayed once guests complete a stay and pass moderation.
            </p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      data-testid="panel-map"
      className="bg-white rounded-2xl border border-line p-5 sm:p-6 shadow-xs space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-navy">Map &amp; Location</h2>
          <p className="text-xs text-muted mt-0.5">{property.location.address}</p>
        </div>
        <span className="text-[11px] text-muted font-mono">
          {property.location.lat.toFixed(4)}, {property.location.lng.toFixed(4)}
        </span>
      </div>
      <div className="h-80 sm:h-96 rounded-xl overflow-hidden border border-line">
        <MapLibreSingle
          name={property.name}
          slug={property.slug}
          district={property.destination}
          coordinates={[property.location.lng, property.location.lat]}
        />
      </div>
    </div>
  );
}
