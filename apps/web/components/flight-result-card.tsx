"use client";

import React, { useState } from "react";
import Link from "next/link";
import { DEMO_AIRPORTS, type FlightOffer } from "@letgetgo/db";
import { ChevronDown, ChevronUp } from "lucide-react";
import {
  FlightDetailsTabs,
  type FlightDetailTabId
} from "./flight-details-tabs";

export type { FlightDetailTabId };

export interface FlightResultCardProps {
  offer: FlightOffer;
  pax: number;
  defaultExpanded?: boolean;
  defaultTab?: FlightDetailTabId;
}

function formatCityLabel(code: string, fallbackAirport?: string): string {
  const known = DEMO_AIRPORTS[code.toUpperCase()];
  if (known) return `${known.city}, India`;
  return fallbackAirport || code;
}

export function FlightResultCard({
  offer,
  pax,
  defaultExpanded = false,
  defaultTab = "info"
}: FlightResultCardProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  const originCity = formatCityLabel(offer.origin, offer.segments[0]?.originAirport);
  const destCity = formatCityLabel(
    offer.destination,
    offer.segments[offer.segments.length - 1]?.destinationAirport
  );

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
      <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_auto] gap-4 items-center">
        <div className="space-y-3 min-w-0">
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

        <div
          data-testid="flight-offer-price-actions"
          className="flex items-center justify-between md:justify-end gap-4 pt-3 md:pt-0 border-t md:border-t-0 border-line shrink-0"
        >
          <div className="text-left md:text-right shrink-0">
            <div className="flex items-center md:justify-end gap-1.5 whitespace-nowrap">
              <span
                data-testid="flight-offer-price"
                className="text-xl font-bold text-ink whitespace-nowrap"
              >
                ₹{offer.price.totalInr.toLocaleString("en-IN")}
              </span>
              {offer.isDemo && (
                <span
                  data-testid="flight-offer-sample"
                  className="text-[10px] font-mono bg-navy text-white px-1.5 py-0.5 rounded shrink-0 whitespace-nowrap"
                >
                  Sample
                </span>
              )}
            </div>
            <span className="block text-[11px] text-muted whitespace-nowrap">
              Total for {pax} {pax === 1 ? "passenger" : "passengers"}
            </span>
            {offer.emi && (
              <span className="block text-[11px] text-muted mt-0.5 whitespace-nowrap">
                {offer.emi.label || "No Cost EMI from"}{" "}
                <strong className="text-ink">
                  ₹{offer.emi.monthlyInr.toLocaleString("en-IN")}
                </strong>
              </span>
            )}
          </div>

          <Link
            href={`/flights/${offer.id}/book?pax=${pax}`}
            data-testid="flight-offer-book"
            className="inline-flex items-center justify-center rounded-full bg-gradient-brand px-6 py-2 text-xs font-bold tracking-wide text-white hover:opacity-95 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue shrink-0 whitespace-nowrap"
          >
            BOOK
          </Link>
        </div>
      </div>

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

      {isExpanded && (
        <FlightDetailsTabs offer={offer} pax={pax} defaultTab={defaultTab} />
      )}
    </article>
  );
}
