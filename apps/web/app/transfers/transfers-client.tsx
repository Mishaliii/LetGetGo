"use client";

import React, { useState } from "react";
import Link from "next/link";
import { PillButton, Badge } from "@letgetgo/ui";
import { ResponsivePhoto } from "../../components/responsive-photo";
import {
  Users,
  Briefcase,
  Navigation,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  MapPin,
  Calendar
} from "lucide-react";
import type { TransferOffer, DemoTransferRoute } from "@letgetgo/db";
import { MapLibreSingle } from "../../components/maplibre-single";
import { getApprovedPhoto, getPhotoAttribution } from "../../lib/photo-manifest";

interface TransfersClientProps {
  route: DemoTransferRoute | null;
  offers: TransferOffer[];
  initialOrigin: string;
  initialDestination: string;
  initialPassengers: number;
  initialDate: string;
  isDemo: boolean;
}

const POPULAR_ROUTES = [
  { origin: "COK", destination: "MUNNAR", label: "Cochin Airport → Munnar Hills" },
  { origin: "COK", destination: "ALAPPUZHA", label: "Cochin Airport → Alleppey Backwaters" },
  { origin: "COK", destination: "FORT-KOCHI", label: "Cochin Airport → Fort Kochi Heritage" },
  { origin: "TRV", destination: "VARKALA", label: "Trivandrum Airport → Varkala Cliff" },
  { origin: "TRV", destination: "KOVALAM", label: "Trivandrum Airport → Kovalam Beach" },
  { origin: "CCJ", destination: "WAYANAD", label: "Calicut Airport → Wayanad Rainforest" }
];

export function TransfersClient({
  route,
  offers,
  initialOrigin,
  initialDestination,
  initialPassengers,
  initialDate,
  isDemo
}: TransfersClientProps) {
  const [origin, setOrigin] = useState<string>(initialOrigin);
  const [destination, setDestination] = useState<string>(initialDestination);
  const [passengers, setPassengers] = useState<number>(initialPassengers);
  const [date, setDate] = useState<string>(initialDate);

  const activeRoute = route;

  return (
    <div className="w-full space-y-8">
      {/* Search & Route Selection Card */}
      <section className="bg-white rounded-3xl border border-line p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-6 border-b border-line">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <Badge variant="navy">Fixed-Price Transfers</Badge>
              {isDemo && (
                <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-200">
                  Sample Fares
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-navy tracking-tight">
              Point-to-Point &amp; Airport Transfers
            </h1>
            <p className="text-xs sm:text-sm text-ink/70 mt-1">
              Guaranteed fixed rates across Kerala. All tolls, parking, and driver allowances included.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start md:self-auto text-xs text-muted">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Driver included
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Total price shown before you pay
            </span>
          </div>
        </div>

        {/* Popular Route Fast-Pills */}
        <div className="mb-6">
          <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-muted block mb-2">
            Popular Kerala Transfer Routes:
          </span>
          <div className="flex flex-wrap gap-2">
            {POPULAR_ROUTES.map((p) => {
              const isActive =
                origin.toUpperCase() === p.origin && destination.toUpperCase() === p.destination;
              return (
                <Link
                  key={p.label}
                  href={`/transfers?origin=${p.origin}&destination=${p.destination}&passengers=${passengers}&date=${date}`}
                  className={`text-xs px-3 py-1.5 rounded-full transition-all border ${
                    isActive
                      ? "bg-navy text-white border-navy font-medium"
                      : "bg-ground text-ink/80 border-line hover:border-navy hover:text-navy"
                  }`}
                >
                  {p.label}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Search Controls Form */}
        <form
          method="GET"
          action="/transfers"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {/* Pickup Origin */}
          <div>
            <label htmlFor="origin-input" className="block text-xs font-semibold text-navy mb-1">
              Pickup Point / Airport
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-muted absolute left-3 top-3 pointer-events-none" />
              <select
                id="origin-input"
                name="origin"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 text-xs rounded-xl border border-line bg-ground focus:bg-white focus:outline-none focus:border-navy text-ink"
              >
                <option value="COK">Cochin International Airport (COK)</option>
                <option value="TRV">Trivandrum International Airport (TRV)</option>
                <option value="CCJ">Calicut International Airport (CCJ)</option>
                <option value="CNN">Kannur International Airport (CNN)</option>
                <option value="FORT-KOCHI">Fort Kochi Heritage</option>
                <option value="MUNNAR">Munnar Tea Hills</option>
                <option value="ALAPPUZHA">Alappuzha Backwaters</option>
              </select>
            </div>
          </div>

          {/* Destination */}
          <div>
            <label htmlFor="dest-input" className="block text-xs font-semibold text-navy mb-1">
              Drop-off Destination
            </label>
            <div className="relative">
              <Navigation className="w-4 h-4 text-muted absolute left-3 top-3 pointer-events-none" />
              <select
                id="dest-input"
                name="destination"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 text-xs rounded-xl border border-line bg-ground focus:bg-white focus:outline-none focus:border-navy text-ink"
              >
                <option value="MUNNAR">Munnar Tea Hills</option>
                <option value="ALAPPUZHA">Alappuzha Backwaters</option>
                <option value="FORT-KOCHI">Fort Kochi Heritage Zone</option>
                <option value="VARKALA">Varkala Cliff &amp; Beach</option>
                <option value="KOVALAM">Kovalam Lighthouse Beach</option>
                <option value="WAYANAD">Wayanad Rainforest (Kalpetta)</option>
                <option value="KUMARAKOM">Kumarakom Bird Sanctuary</option>
              </select>
            </div>
          </div>

          {/* Travel Date */}
          <div>
            <label htmlFor="date-input" className="block text-xs font-semibold text-navy mb-1">
              Pickup Date
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-muted absolute left-3 top-3 pointer-events-none" />
              <input
                id="date-input"
                name="date"
                type="date"
                value={date}
                min={new Date().toISOString().split("T")[0]}
                onChange={(e) => setDate(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-line bg-ground focus:bg-white focus:outline-none focus:border-navy text-ink font-mono"
              />
            </div>
          </div>

          {/* Passengers */}
          <div>
            <label htmlFor="passengers-input" className="block text-xs font-semibold text-navy mb-1">
              Passengers
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Users className="w-4 h-4 text-muted absolute left-3 top-3 pointer-events-none" />
                <select
                  id="passengers-input"
                  name="passengers"
                  value={passengers}
                  onChange={(e) => setPassengers(Number(e.target.value))}
                  className="w-full pl-9 pr-3 py-2.5 text-xs rounded-xl border border-line bg-ground focus:bg-white focus:outline-none focus:border-navy text-ink"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((num) => (
                    <option key={num} value={num}>
                      {num} {num === 1 ? "Passenger" : "Passengers"}
                    </option>
                  ))}
                </select>
              </div>
              <PillButton type="submit" variant="primary" size="md" className="shrink-0 px-4">
                Update
              </PillButton>
            </div>
          </div>
        </form>
      </section>

      {/* Route Summary & Map Scene */}
      {activeRoute && (
        <section className="bg-white rounded-3xl border border-line overflow-hidden shadow-xs grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Badge variant="navy">Fixed-Fare Route</Badge>
                <span className="text-xs font-mono text-muted">{activeRoute.highwayName}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-navy flex items-center gap-2 flex-wrap">
                <span>{activeRoute.originName}</span>
                <ArrowRight className="w-5 h-5 text-red shrink-0" />
                <span>{activeRoute.destinationName}</span>
              </h2>
              <p className="text-xs sm:text-sm text-ink/80 leading-relaxed">
                {activeRoute.description}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-4 border-t border-line text-xs">
              <div className="bg-ground p-3 rounded-xl border border-line">
                <span className="text-[10px] uppercase font-mono text-muted block mb-0.5">Distance</span>
                <span className="font-bold text-navy font-mono text-sm">{activeRoute.distanceKm} km</span>
              </div>
              <div className="bg-ground p-3 rounded-xl border border-line">
                <span className="text-[10px] uppercase font-mono text-muted block mb-0.5">Typical Duration</span>
                <span className="font-bold text-navy font-mono text-sm">~{Math.round(activeRoute.typicalDurationMinutes / 60)} hrs</span>
              </div>
              <div className="bg-ground p-3 rounded-xl border border-line col-span-2 sm:col-span-1">
                <span className="text-[10px] uppercase font-mono text-muted block mb-0.5">Tolls &amp; Parking</span>
                <span className="font-bold text-emerald-700 font-mono text-sm">100% Included</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 h-64 lg:h-auto min-h-[220px] bg-ground border-t lg:border-t-0 lg:border-l border-line relative">
            <MapLibreSingle
              name={`${activeRoute.originName} to ${activeRoute.destinationName}`}
              slug={activeRoute.slug}
              coordinates={activeRoute.destCoords}
              className="w-full h-full min-h-[220px]"
            />
          </div>
        </section>
      )}

      {/* Vehicle Options & Pricing Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-navy">Available Vehicle Categories</h3>
            <p className="text-xs text-muted">Fixed total fare in INR. Guaranteed price with no surge or meter surprises.</p>
          </div>
          <span className="text-xs font-mono text-muted hidden sm:inline">
            Showing {offers.length} vehicle categories
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {offers.map((offer) => {
            const vehicleSlot =
              offer.vehicle.code === "sedan"
                ? "car-sedan"
                : offer.vehicle.code === "innova"
                ? "car-mpv"
                : "car-traveller";
            const vehiclePhoto = getApprovedPhoto(vehicleSlot);
            const vehicleAttribution = getPhotoAttribution(vehiclePhoto);
            return (
            <div
              key={offer.id}
              data-testid={`vehicle-card-${offer.vehicle.code}`}
              className="bg-white rounded-3xl border border-line p-6 shadow-xs flex flex-col justify-between hover:shadow-md transition-all space-y-6"
            >
              <div className="space-y-4">
                {vehiclePhoto?.path && (
                  <div className="relative w-full h-40 rounded-2xl overflow-hidden bg-ground border border-line">
                    <ResponsivePhoto
                      src={vehiclePhoto.path}
                      alt={vehiclePhoto.alt || `${offer.vehicle.name} illustrative transfer photo`}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                    />
                    <span className="absolute bottom-2 left-2 bg-navy text-white text-[10px] font-medium px-2 py-0.5 rounded-full">
                      Illustrative photo
                    </span>
                    {vehicleAttribution && (
                      <span
                        data-testid="photo-attribution"
                        className="absolute bottom-2 right-2 bg-navy text-white text-[10px] font-medium px-2 py-0.5 rounded-full"
                      >
                        Photo: {vehicleAttribution}
                      </span>
                    )}
                  </div>
                )}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-muted font-bold block mb-1">
                      {offer.vehicle.code}
                    </span>
                    <h4 className="text-lg font-bold text-navy">{offer.vehicle.name}</h4>
                  </div>
                  {offer.isDemo && (
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200">
                      Sample
                    </span>
                  )}
                </div>

                <p className="text-xs text-ink/70 leading-relaxed">
                  {offer.vehicle.description}
                </p>

                {/* Capacity Badges */}
                <div className="flex items-center gap-3 text-xs font-mono text-navy bg-ground p-3 rounded-2xl border border-line">
                  <span className="flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-muted" />
                    <span>Up to {offer.vehicle.passengerCapacity} pax</span>
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1.5">
                    <Briefcase className="w-4 h-4 text-muted" />
                    <span>{offer.vehicle.luggageCapacity} bags</span>
                  </span>
                </div>

                {/* Features List */}
                <ul className="space-y-2 text-xs text-ink/80">
                  {offer.vehicle.features.map((feat) => (
                    <li key={feat} className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Price & CTA */}
              <div className="pt-4 border-t border-line space-y-3">
                <div className="flex items-baseline justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-mono text-muted block">Fixed Total Fare</span>
                    <span className="text-2xl font-extrabold text-navy font-poppins">
                      ₹{offer.pricing.totalAmountInr.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                    Tolls Included
                  </span>
                </div>

                <Link
                  href={`/transfers/book?route=${offer.routeSlug}&vehicle=${offer.vehicle.code}&passengers=${passengers}&date=${date}`}
                  className="block w-full"
                >
                  <PillButton
                    variant="primary"
                    size="md"
                    className="w-full font-semibold shadow-xs justify-center"
                  >
                    <span>Book this car</span>
                    <ArrowRight className="w-4 h-4 ml-1.5" />
                  </PillButton>
                </Link>
              </div>
            </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
