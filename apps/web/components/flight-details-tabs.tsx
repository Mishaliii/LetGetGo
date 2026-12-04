"use client";

import React, { useState } from "react";
import type { FlightOffer } from "@letgetgo/db";
import { PlaneTakeoff, PlaneLanding } from "lucide-react";

export type FlightDetailTabId = "info" | "fare" | "baggage" | "cancellation";

const DETAIL_TABS: Array<{ id: FlightDetailTabId; label: string }> = [
  { id: "info", label: "Flight Information" },
  { id: "fare", label: "Fare Details" },
  { id: "baggage", label: "Baggage Rules" },
  { id: "cancellation", label: "Cancellation Rules" }
];

function formatInrFromPaise(paise: number): string {
  return `₹${Math.round(paise / 100).toLocaleString("en-IN")}`;
}

export interface FlightDetailsTabsProps {
  offer: FlightOffer;
  pax: number;
  defaultTab?: FlightDetailTabId;
}

export function FlightDetailsTabs({
  offer,
  pax,
  defaultTab = "info"
}: FlightDetailsTabsProps) {
  const [activeTab, setActiveTab] = useState<FlightDetailTabId>(defaultTab);

  const hasSegments = Array.isArray(offer.segments) && offer.segments.length > 0;
  const hasFareBreakdown =
    Boolean(offer.price) &&
    offer.price.totalPaise > 0 &&
    offer.price.totalInr > 0;
  const hasBaggage = Boolean(
    offer.baggage?.cabin?.trim() || offer.baggage?.checkin?.trim()
  );
  const hasCancellation = Boolean(offer.cancellationPolicy?.refundTerms?.trim());

  return (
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
                  className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-center text-xs"
                >
                  <div>
                    <span className="font-semibold text-ink block">
                      {`${seg.carrierName} (${seg.carrierCode})`}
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
                    <div className="text-[11px] text-muted">{seg.originAirport}</div>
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
                    <div className="text-[11px] text-muted">{seg.destinationAirport}</div>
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
  );
}
