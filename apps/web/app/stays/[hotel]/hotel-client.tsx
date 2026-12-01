"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Header,
  Breadcrumb,
  Footer
} from "@letgetgo/ui";
import { DemoBanner } from "../../../components/demo-banner";
import { ContextualWhatsApp } from "../../../components/contextual-whatsapp";
import { LabelledPlaceholder } from "../../../components/labelled-placeholder";
import { getApprovedPhotoByPath } from "../../../lib/photo-manifest";
import { MapLibreSingle } from "../../../components/maplibre-single";
import type { HotelProperty, RoomOption } from "@letgetgo/db";
import { calculateStayPrice } from "@letgetgo/db";
import {
  Building2,
  MapPin,
  Users,
  Check,
  ShieldCheck,
  ArrowRight,
  ImageIcon,
  Clock
} from "lucide-react";

interface HotelDetailClientProps {
  property: HotelProperty;
  checkin?: string;
  checkout?: string;
  guests?: number;
}

export function HotelDetailClient({
  property,
  checkin,
  checkout,
  guests = 2
}: HotelDetailClientProps) {
  const defaultCheckin = checkin || "2026-12-01";
  const defaultCheckout = checkout || "2026-12-03";

  const calculateNights = (startStr: string, endStr: string) => {
    const s = new Date(startStr).getTime();
    const e = new Date(endStr).getTime();
    if (isNaN(s) || isNaN(e) || e <= s) return 1;
    return Math.max(1, Math.round((e - s) / (1000 * 60 * 60 * 24)));
  };

  const [activeTab, setActiveTab] = useState<
    "overview" | "rooms" | "amenities" | "policies" | "location"
  >("overview");

  const [selectedRoomId, setSelectedRoomId] = useState<string>(
    property.rooms[0]?.id || ""
  );

  const selectedRoom: RoomOption =
    property.rooms.find((r) => r.id === selectedRoomId) ||
    property.rooms[0] ||
    ({
      id: "default-room",
      name: "Standard Room",
      description: "Standard room",
      capacityGuests: 2,
      bedType: "1 Queen Bed",
      pricePerNightPaise: property.startingPricePaise,
      pricePerNightInr: property.startingPriceInr,
      inclusions: ["Breakfast included"],
      availableRooms: 1
    } as RoomOption);

  const nights = calculateNights(defaultCheckin, defaultCheckout);
  const priceBreakdown = calculateStayPrice(selectedRoom, nights, 1);

  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between selection:bg-navy selection:text-white w-full overflow-x-hidden font-poppins">
      <Header variant="inner" activePath="/stays" />

      {property.isDemo && (
        <DemoBanner itemType="stay fares or room availability" />
      )}

      {/* Breadcrumb row */}
      <div className="bg-white border-b border-line px-4 sm:px-6 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between text-xs text-muted">
          <Breadcrumb
            items={[
              { label: "Home", href: "/" },
              { label: "Stays", href: "/stays" },
              { label: property.destination, href: `/stays?destination=${property.destination}` },
              { label: property.name }
            ]}
          />
          <Link
            href={`/stays?destination=${property.destination}`}
            className="text-navy font-semibold hover:underline hidden sm:inline"
          >
            &larr; Back to Stays in {property.destination}
          </Link>
        </div>
      </div>

      <main className="w-full flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* ============================================================== */}
        {/* Property Header & Hero Collage */}
        {/* ============================================================== */}
        <section className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-navy text-white">
                  {property.propertyType}
                </span>
                <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-red/10 text-red">
                  Sample Stay (Demo)
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-navy">
                {property.name}
              </h1>
              <div className="flex items-center gap-2 text-xs text-muted mt-1.5">
                <MapPin className="w-4 h-4 text-red shrink-0" />
                <span>{property.location.address}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href={`/stays/${property.slug}/photos`}
                className="px-4 py-2 text-xs font-bold text-navy bg-white hover:bg-slate-50 border border-line rounded-xl flex items-center gap-2 shadow-sm transition-all"
              >
                <ImageIcon className="w-4 h-4 text-red" />
                <span>View All Photos ({property.media.length})</span>
              </Link>
            </div>
          </div>

          {/* Photos Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 h-80 sm:h-96 rounded-2xl overflow-hidden">
            <div className="relative md:col-span-2 h-full">
              <LabelledPlaceholder
                title={property.name}
                category="Room"
                src={property.media[0]?.url || property.heroImage}
                isDemo={property.isDemo}
                caption={
                  (property.media[0]?.url || property.heroImage)?.includes("/photos/")
                    ? "Illustrative photo"
                    : undefined
                }
                alt={
                  getApprovedPhotoByPath(property.media[0]?.url || property.heroImage)?.alt ||
                  property.name
                }
                aspect="h-full"
                priority
                sizes="(max-width: 768px) 100vw, 50vw"
              />
            </div>
            <div className="relative hidden md:block h-full">
              <LabelledPlaceholder
                title={`${property.name} Room`}
                category="Room"
                src={property.media[1]?.url}
                isDemo={property.isDemo}
                caption={property.media[1]?.url?.includes("/photos/") ? "Illustrative photo" : undefined}
                alt={getApprovedPhotoByPath(property.media[1]?.url)?.alt || `${property.name} Room`}
                aspect="h-full"
                sizes="25vw"
              />
            </div>
            <div className="relative hidden md:flex flex-col gap-3 h-full">
              <div className="relative flex-1 rounded-xl overflow-hidden">
                <LabelledPlaceholder
                  title={`${property.name} Dining`}
                  category="Dining"
                  src={property.media[2]?.url}
                  isDemo={property.isDemo}
                  caption={property.media[2]?.url?.includes("/photos/") ? "Illustrative photo" : undefined}
                  alt={getApprovedPhotoByPath(property.media[2]?.url)?.alt || `${property.name} Dining`}
                  aspect="h-full"
                  sizes="25vw"
                />
              </div>
              <div className="relative flex-1 rounded-xl overflow-hidden flex flex-col">
                <div className="flex-1 min-h-0">
                  <LabelledPlaceholder
                    title={`${property.name} Grounds`}
                    category="Grounds"
                    src={property.media[3]?.url}
                    isDemo={property.isDemo}
                    caption={property.media[3]?.url?.includes("/photos/") ? "Illustrative photo" : undefined}
                    alt={getApprovedPhotoByPath(property.media[3]?.url)?.alt || `${property.name} Grounds`}
                    aspect="h-full"
                    sizes="25vw"
                  />
                </div>
                <Link
                  href={`/stays/${property.slug}/photos`}
                  className="bg-navy hover:bg-navy/90 text-white font-bold text-xs py-2 px-3 flex items-center justify-center gap-1.5 transition-all shrink-0"
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>+ See all {property.media.length} photos</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================== */}
        {/* Tab Row Navigation */}
        {/* ============================================================== */}
        <div className="border-b border-line flex items-center gap-2 overflow-x-auto pb-1">
          {[
            { key: "overview", label: "Overview" },
            { key: "rooms", label: "Rooms & Rates" },
            { key: "amenities", label: "Amenities" },
            { key: "policies", label: "Policies & Terms" },
            { key: "location", label: "Location" }
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key as any)}
              className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all border-b-2 whitespace-nowrap ${
                activeTab === tab.key
                  ? "border-navy text-navy bg-white shadow-sm"
                  : "border-transparent text-muted hover:text-navy hover:bg-white/50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* ============================================================== */}
        {/* 2-Column Content + Sticky Summary */}
        {/* ============================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Tab Content (Left 8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            {/* 1. Overview Tab */}
            {activeTab === "overview" && (
              <div className="bg-white p-6 sm:p-8 rounded-2xl border border-line shadow-sm space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-navy">About this property</h2>
                  <p className="text-sm text-slate-700 leading-relaxed mt-3">
                    {property.description}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-ground border border-line space-y-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-navy">
                    <Building2 className="w-4 h-4 text-red" />
                    <span>Property Host &amp; Seller Information</span>
                  </div>
                  <p className="text-xs text-muted">
                    {property.seller.disclosure}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="p-4 rounded-xl border border-line space-y-1">
                    <span className="text-xs text-muted flex items-center gap-1.5 font-medium">
                      <Clock className="w-3.5 h-3.5 text-navy" /> Check-in &amp; Check-out
                    </span>
                    <p className="text-xs font-bold text-navy">
                      Check-in: 2:00 PM &bull; Check-out: 11:00 AM
                    </p>
                  </div>
                  <div className="p-4 rounded-xl border border-line space-y-1">
                    <span className="text-xs text-muted flex items-center gap-1.5 font-medium">
                      <Users className="w-3.5 h-3.5 text-navy" /> Guest Policy
                    </span>
                    <p className="text-xs font-bold text-navy">
                      Couples, families, and solo travellers welcome
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* 2. Rooms & Rates Tab */}
            {activeTab === "rooms" && (
              <div className="space-y-4">
                <div className="bg-white p-6 rounded-2xl border border-line shadow-sm">
                  <h2 className="text-xl font-bold text-navy">Available Room Types</h2>
                  <p className="text-xs text-muted mt-1">
                    Select a room option below to update your stay fare summary.
                  </p>
                </div>

                {property.rooms.map((room) => {
                  const isSelected = room.id === selectedRoomId;
                  const roomPrice = calculateStayPrice(room, nights, 1);

                  return (
                    <div
                      key={room.id}
                      onClick={() => setSelectedRoomId(room.id)}
                      className={`bg-white p-6 rounded-2xl border transition-all cursor-pointer space-y-4 shadow-sm ${
                        isSelected
                          ? "border-navy ring-2 ring-navy/15"
                          : "border-line hover:border-slate-300"
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-base font-bold text-navy">
                              {room.name}
                            </h3>
                            {isSelected && (
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                                Selected
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-muted mt-0.5">{room.description}</p>
                        </div>
                        <div className="text-right">
                          <div className="flex items-baseline gap-1 sm:justify-end">
                            <span className="text-lg font-extrabold text-navy">
                              ₹{room.pricePerNightInr.toLocaleString("en-IN")}
                            </span>
                            <span className="text-xs text-muted">/ night</span>
                          </div>
                          <p className="text-[11px] text-muted">
                            Total: ₹{roomPrice.totalInr.toLocaleString("en-IN")} ({nights}n)
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 pt-2 border-t border-line">
                        <span className="flex items-center gap-1 font-medium">
                          <Users className="w-3.5 h-3.5 text-navy" /> Up to {room.capacityGuests} guests
                        </span>
                        <span>&bull;</span>
                        <span>{room.bedType}</span>
                        <span>&bull;</span>
                        <span className="text-emerald-700 font-medium">
                          {room.availableRooms} rooms left
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {room.inclusions.map((inc) => (
                          <span
                            key={inc}
                            className="text-[11px] font-medium px-2.5 py-1 bg-ground text-navy rounded-lg flex items-center gap-1.5"
                          >
                            <Check className="w-3 h-3 text-emerald-600" />
                            <span>{inc}</span>
                          </span>
                        ))}
                      </div>

                      <div className="flex justify-end pt-2">
                        <button
                          type="button"
                          onClick={() => setSelectedRoomId(room.id)}
                          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
                            isSelected
                              ? "bg-navy text-white shadow"
                              : "bg-ground text-navy hover:bg-slate-200"
                          }`}
                        >
                          {isSelected ? "Selected Room" : "Select this Room"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* 3. Amenities Tab */}
            {activeTab === "amenities" && (
              <div className="bg-white p-6 sm:p-8 rounded-2xl border border-line shadow-sm space-y-6">
                <h2 className="text-xl font-bold text-navy">Property Amenities</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {property.amenities.map((amenity) => (
                    <div
                      key={amenity}
                      className="flex items-center gap-3 p-3.5 rounded-xl bg-ground border border-line/60"
                    >
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="text-xs font-semibold text-navy">{amenity}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 4. Policies Tab */}
            {activeTab === "policies" && (
              <div className="bg-white p-6 sm:p-8 rounded-2xl border border-line shadow-sm space-y-6">
                <h2 className="text-xl font-bold text-navy">Stay &amp; Cancellation Policies</h2>
                <div className="space-y-4 text-xs text-slate-700 leading-relaxed">
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1">
                    <strong className="text-emerald-950 font-bold block">
                      Cancellation &amp; Refund Terms
                    </strong>
                    <p className="text-emerald-900">
                      {property.cancellationPolicy.summary}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <strong className="text-navy font-bold block">Important Information</strong>
                    <ul className="list-disc list-inside space-y-1 text-muted">
                      <li>Government-issued photo identification is required at check-in.</li>
                      <li>This is demo inventory for LetGetGo web platform evaluation.</li>
                      <li>No actual payment is collected on this platform.</li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* 5. Location Tab */}
            {activeTab === "location" && (
              <div className="bg-white p-6 sm:p-8 rounded-2xl border border-line shadow-sm space-y-4">
                <div>
                  <h2 className="text-xl font-bold text-navy">Property Location</h2>
                  <p className="text-xs text-muted mt-1">{property.location.address}</p>
                </div>
                <div className="h-80 rounded-2xl overflow-hidden border border-line">
                  <MapLibreSingle
                    name={property.name}
                    slug={property.slug}
                    district={property.destination}
                    coordinates={[property.location.lng, property.location.lat]}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Sticky Right Fare Summary Panel (Right 4 cols) */}
          <aside className="lg:col-span-4 bg-white p-6 rounded-2xl border border-line shadow-sm space-y-5 sticky top-6">
            <div className="flex items-center justify-between pb-3 border-b border-line">
              <span className="text-xs font-bold text-navy uppercase tracking-wider">
                Price Summary
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red/10 text-red">
                Sample Fare
              </span>
            </div>

            {/* Selected Room & Dates */}
            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-muted">
                <span>Room Type:</span>
                <strong className="text-navy text-right">{selectedRoom.name}</strong>
              </div>
              <div className="flex justify-between text-muted">
                <span>Check-in:</span>
                <strong className="text-navy">{defaultCheckin}</strong>
              </div>
              <div className="flex justify-between text-muted">
                <span>Check-out:</span>
                <strong className="text-navy">{defaultCheckout}</strong>
              </div>
              <div className="flex justify-between text-muted">
                <span>Stay Duration:</span>
                <strong className="text-navy">{nights} {nights === 1 ? "night" : "nights"}</strong>
              </div>
            </div>

            {/* Itemized Paise Breakdown */}
            <div className="p-3.5 rounded-xl bg-ground border border-line space-y-2 text-xs">
              <div className="flex justify-between text-muted">
                <span>Base Fare ({nights}n):</span>
                <span>₹{(priceBreakdown.baseFarePaise / 100).toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between text-muted">
                <span>Estimated Taxes (12% GST):</span>
                <span>₹{(priceBreakdown.taxesPaise / 100).toLocaleString("en-IN")}</span>
              </div>
              <div className="pt-2 border-t border-line/60 flex justify-between items-baseline font-bold">
                <span className="text-navy">Total Amount:</span>
                <span className="text-xl text-navy">
                  ₹{priceBreakdown.totalInr.toLocaleString("en-IN")}
                </span>
              </div>
            </div>

            {/* Book Now Button */}
            <Link
              href={`/stays/${property.slug}/book?room=${selectedRoom.id}&checkin=${defaultCheckin}&checkout=${defaultCheckout}&guests=${guests}`}
              className="w-full h-12 rounded-xl bg-navy hover:bg-navy/90 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-all active:scale-[0.99]"
            >
              <span>Book This Room</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            {/* Seller & Guarantee */}
            <div className="pt-2 border-t border-line space-y-2 text-[11px] text-muted">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{property.cancellationPolicy.summary}</span>
              </div>
              <p className="text-[10px] text-slate-500">
                Seller: {property.seller.name}. All sample fares in INR.
              </p>
            </div>
          </aside>
        </div>
      </main>

      <ContextualWhatsApp destinationName={property.destination} />
      <Footer />
    </div>
  );
}
