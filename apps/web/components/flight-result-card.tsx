"use client";

import React, { useState } from "react";
import Link from "next/link";
import { DEMO_AIRPORTS, type FlightOffer } from "@letgetgo/db";
import { ChevronDown, ChevronUp, PlaneTakeoff, PlaneLanding } from "lucide-react";

export type FlightDetailTabId = "info" | "fare" | "baggage" | "cancellation";

export interface FlightResultCardProps {
  offer: FlightOffer;
  pax: number;
  defaultExpanded?: boolean;
  defaultTab?: FlightDetailTabId;
}

const DETAIL_TABS: Array<{ id: FlightDetailTabId; label: string }> = [
  { id: "info", label: "Flight Information" },
  { id: "fare", label: "Fare Details" },
  { id: "baggage", label: "Baggage Rules" },
  { id: "cancellation", label: "Cancellation Rules" }
];

function formatCityLabel(code: string, fallbackAirport?: string): string {
  const known = DEMO_AIRPORTS[code.toUpperCase()];
  if (known) return `${known.city}, India`;
  return fallbackAirport || code;
}

function formatInrFromPaise(paise: number): string {
  return `₹${Math.round(paise / 100).toLocaleString("en-IN")}`;
}

export function FlightResultCard({
  offer,
  pax,
  defaultExpanded = false,
  defaultTab = "info"
}: FlightResultCardProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const [activeTab, setActiveTab] = useState<FlightDetailTabId>(defaultTab);

  const originCity = formatCityLabel(offer.origin, offer.segments[0]?.originAirport);
  const destCity = formatCityLabel(
    offer.destination,
    offer.segments[offer.segments.length - 1]?.destinationAirport
  );

  const hasSegments = Array.isArray(offer.segments) && offer.segments.length > 0;
  const hasFareBreakdown =
    Boolean(offer.price) &&
    offer.price.totalPaise > 0 &&
    offer.price.totalInr > 0;
  const hasBaggage = Boolean(
    offer.baggage?.cabin?.trim() || offer.baggage?.checkin?.trim()
  );
  const hasCancellation = Boolean(offer.cancellationPolicy?.refundTerms?.trim());

  const infoItems: string[] = [];
  if (offer.meals?.trim()) infoItems.push(offer.meals.trim());
  if (offer.baggage?.checkin?.trim()) {
    infoItems.push(`CheckIn Baggage: ${offer.baggage.checkin.trim()}`);
  }

  return (
    <article
      data-testid={`flight-offer-${offer.id}`}
      className="bg-white rounded-md border border-line p-4 sm:p-5 shadow-xs hover:border-navy/50 transition-colors"
    >
      {/* Legacy .table summary grid */}
      <div className="grid grid-cols-1 md:grid-cols-[2fr_1.15fr] gap-4 items-center">
        {/* Airline name + route times */}
        <div className="space-y-3">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="inline-flex items-center justify-center rounded-full bg-ground border border-line px-2 py-0.5 text-[11px] font-mono font-bold text-navy">
              {offer.airlineCode}
            </span>
            <span className="text-sm font-semibold text-ink">
              {`${offer.airline} (${offer.airlineCode})`}
            </span>
            {offer.segments[0]?.flightNumber && (
              <span className="text-xs font-mono text-muted">
                {offer.segments[0].flightNumber}
              </span>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2 items-end">
            <div>
              <div className="text-xs text-ink">
                <span className="font-semibold">{offer.origin}</span>
                <span className="text-[11px] text-muted pl-1.5 hidden sm:inline">
                  {originCity}
                </span>
              </div>
              <span className="block text-lg font-bold text-ink mt-0.5">
                {offer.departureTime}
              </span>
            </div>

            <div className="text-center">
              <div className="text-sm font-bold text-ink">{offer.duration}</div>
              <div className="text-[11px] text-muted mt-0.5">
                {offer.stops === 0
                  ? "0 Stop"
                  : `${offer.stops} ${offer.stops === 1 ? "Stop" : "Stops"}${
                      offer.stopoverAirports?.length
                        ? ` (${offer.stopoverAirports.join(", ")})`
                        : ""
                    }`}
              </div>
            </div>

            <div className="text-right">
              <div className="text-xs text-ink">
                <span className="font-semibold">{offer.destination}</span>
                <span className="text-[11px] text-muted pl-1.5 hidden sm:inline">
                  {destCity}
                </span>
              </div>
              <span className="block text-lg font-bold text-ink mt-0.5">
                {offer.arrivalTime}
              </span>
            </div>
          </div>
        </div>

        {/* Fare & BOOK pill button */}
        <div className="flex items-center justify-between md:justify-end gap-4 pt-3 md:pt-0 border-t md:border-t-0 border-line">
          <div className="text-left md:text-right">
            <div className="flex items-center md:justify-end gap-1.5">
              <span className="text-xl font-bold text-ink">
                ₹{offer.price.totalInr.toLocaleString("en-IN")}
              </span>
              {offer.isDemo && (
                <span className="text-[10px] font-mono bg-navy text-white px-1.5 py-0.5 rounded">
                  Sample
                </span>
              )}
            </div>
            <span className="block text-[11px] text-muted">
              Total for {pax} {pax === 1 ? "passenger" : "passengers"}
            </span>
            {offer.emi && (
              <span className="block text-[11px] text-muted mt-0.5">
                {offer.emi.label || "No Cost EMI from"}{" "}
                <strong className="text-ink">
                  ₹{offer.emi.monthlyInr.toLocaleString("en-IN")}
                </strong>
              </span>
            )}
          </div>

          <Link
            href={`/flights/${offer.id}/book?pax=${pax}`}
            className="inline-flex items-center justify-center rounded-full bg-gradient-brand px-6 py-2 text-xs font-bold tracking-wide text-white hover:opacity-95 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue shrink-0"
          >
            BOOK
          </Link>
        </div>
      </div>

      {/* Bottom strip: provider perks/baggage + Flight Details trigger */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-3 mt-3 border-t border-line/60 text-xs">
        <div className="text-[11px] text-mid-blue">
          {infoItems.length > 0 ? infoItems.join(" | ") : ""}
        </div>
        <button
          type="button"
          aria-expanded={isExpanded}
          onClick={() => setIsExpanded((prev) => !prev)}
          className="inline-flex items-center gap-1 text-xs font-bold text-blue hover:underline cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue ml-auto"
        >
          <span>Flight Details</span>
          {isExpanded ? (
            <ChevronUp className="w-4 h-4" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-4 h-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Expandable 4-tab details drawer */}
      {isExpanded && (
        <div
          data-testid={`flight-details-panel-${offer.id}`}
          className="mt-4 pt-3 border-t border-line space-y-4"
        >
          <div
            role="tablist"
            aria-label={`Details for ${offer.airline} ${offer.segments[0]?.flightNumber || offer.id}`}
            className="flex flex-wrap gap-4 sm:gap-6 border-b border-line"
          >
            {DETAIL_TABS.map((tab) => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`pb-2 text-xs uppercase font-bold tracking-wide border-b-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue ${
                    isSelected
                      ? "text-red border-red"
                      : "text-muted border-transparent hover:text-red"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div role="tabpanel" className="rounded-lg border border-line p-4 bg-white">
            {activeTab === "info" &&
              (hasSegments ? (
                <div className="space-y-4">
                  {offer.segments.map((seg, idx) => (
                    <div
                      key={`${seg.flightNumber}-${idx}`}
                      className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_1fr_1fr] gap-3 items-center text-xs"
                    >
                      <div>
                        <span className="font-semibold text-ink block">
                          {seg.carrierName} ({seg.carrierCode})
                        </span>
                        <span className="font-mono text-muted block">
                          {seg.flightNumber} &bull; {seg.aircraft}
                        </span>
                        <span className="text-[11px] text-muted block">
                          {seg.cabinClass}
                        </span>
                      </div>
                      <div>
                        <div className="font-bold text-ink">
                          {seg.origin} {seg.departureTime}
                        </div>
                        <div className="text-[11px] text-muted">
                          {seg.originAirport}
                        </div>
                      </div>
                      <div className="flex flex-col sm:items-center">
                        <div className="flex items-center gap-1.5 text-ink font-semibold">
                          <PlaneTakeoff className="w-3.5 h-3.5 text-navy" aria-hidden="true" />
                          <span>{seg.duration}</span>
                          <PlaneLanding className="w-3.5 h-3.5 text-navy" aria-hidden="true" />
                        </div>
                        <span className="text-[11px] text-muted">Flight Duration</span>
                      </div>
                      <div className="sm:text-right">
                        <div className="font-bold text-ink">
                          {seg.destination} {seg.arrivalTime}
                        </div>
                        <div className="text-[11px] text-muted">
                          {seg.destinationAirport}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted">Not provided by this fare</p>
              ))}

            {activeTab === "fare" &&
              (hasFareBreakdown ? (
                <div className="space-y-2 text-xs">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pb-2 border-b border-line">
                    <div>
                      <span className="text-muted block">Base Fare</span>
                      <span className="font-semibold text-ink font-mono">
                        {formatInrFromPaise(offer.price.baseFarePaise)}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted block">Taxes</span>
                      <span className="font-semibold text-ink font-mono">
                        {formatInrFromPaise(offer.price.taxesPaise)}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted block">Fees</span>
                      <span className="font-semibold text-ink font-mono">
                        {formatInrFromPaise(offer.price.feesPaise)}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted block">
                        Total ({pax} {pax === 1 ? "passenger" : "passengers"})
                      </span>
                      <span className="font-bold text-navy font-mono">
                        ₹{offer.price.totalInr.toLocaleString("en-IN")}
                        {offer.isDemo ? " (Sample)" : ""}
                      </span>
                    </div>
                  </div>
                  {offer.sellerDisclosure?.trim() && (
                    <p className="text-[11px] text-muted">{offer.sellerDisclosure}</p>
                  )}
                </div>
              ) : (
                <p className="text-xs text-muted">Not provided by this fare</p>
              ))}

            {activeTab === "baggage" &&
              (hasBaggage ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="font-semibold text-ink block">Cabin Baggage</span>
                    <span className="text-muted">
                      {offer.baggage.cabin.trim() || "Not provided by this fare"}
                    </span>
                  </div>
                  <div>
                    <span className="font-semibold text-ink block">Check-in Baggage</span>
                    <span className="text-muted">
                      {offer.baggage.checkin.trim() || "Not provided by this fare"}
                    </span>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-muted">Not provided by this fare</p>
              ))}

            {activeTab === "cancellation" &&
              (hasCancellation ? (
                <div className="space-y-2 text-xs">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-semibold text-ink">
                      {offer.cancellationPolicy.refundable
                        ? "Refundable Fare"
                        : "Non-Refundable Fare"}
                    </span>
                    <span className="font-mono text-navy">
                      Standard penalty:{" "}
                      {formatInrFromPaise(offer.cancellationPolicy.penaltyFeePaise)}
                    </span>
                  </div>
                  <p className="text-ink/85">{offer.cancellationPolicy.refundTerms}</p>
                  {offer.sellerDisclosure?.trim() && (
                    <p className="text-[11px] text-muted">{offer.sellerDisclosure}</p>
                  )}
                </div>
              ) : (
                <p className="text-xs text-muted">Not provided by this fare</p>
              ))}
          </div>
        </div>
      )}
    </article>
  );
}
