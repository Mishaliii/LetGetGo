import React from "react";
import { DEMO_AIRPORTS, type FlightOffer } from "@letgetgo/db";
import { Plane, PlaneTakeoff, PlaneLanding, Briefcase } from "lucide-react";

export interface FlightBookingTripCardProps {
  offer: FlightOffer;
  travelDateLabel?: string;
}

function getCityName(code: string, fallback?: string): string {
  return DEMO_AIRPORTS[code.toUpperCase()]?.city || fallback || code;
}

function extractTravelDateLabel(offerId: string): string {
  const match = offerId.match(/(\d{4}-\d{2}-\d{2})$/);
  if (!match) return "Scheduled departure";
  const d = new Date(`${match[1]}T00:00:00`);
  if (Number.isNaN(d.getTime())) return match[1]!;
  return d.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

export function FlightBookingTripCard({
  offer,
  travelDateLabel
}: FlightBookingTripCardProps) {
  const dateDisplay = travelDateLabel || extractTravelDateLabel(offer.id);
  const originCity = getCityName(offer.origin, offer.segments[0]?.originAirport);
  const destCity = getCityName(
    offer.destination,
    offer.segments[offer.segments.length - 1]?.destinationAirport
  );

  const segments =
    offer.segments.length > 0
      ? offer.segments
      : [
          {
            carrierName: offer.airline,
            carrierCode: offer.airlineCode,
            flightNumber: offer.airlineCode,
            origin: offer.origin,
            originAirport: offer.origin,
            destination: offer.destination,
            destinationAirport: offer.destination,
            departureTime: offer.departureTime,
            arrivalTime: offer.arrivalTime,
            duration: offer.duration,
            aircraft: "",
            cabinClass: "Economy"
          }
        ];

  return (
    <section
      aria-label="Ticket Details"
      className="bg-white rounded-md border border-line shadow-xs overflow-hidden"
    >
      <div className="px-5 py-3 border-b border-line">
        <h2 className="text-base font-bold text-navy">Ticket Details</h2>
      </div>

      <div className="p-4 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <Plane className="w-4 h-4 text-blue shrink-0" aria-hidden="true" />
            <h3 className="text-sm sm:text-base font-semibold text-ink">
              {`${originCity} - ${destCity} ${dateDisplay}`}
            </h3>
          </div>
          <a
            href="#baggage-fare-rules"
            className="text-xs sm:text-sm font-medium text-blue underline hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
          >
            Baggage and Fare Rules
          </a>
        </div>

        <div className="space-y-4">
          {segments.map((seg, idx) => (
            <div
              key={`${seg.flightNumber}-${idx}`}
              className="border border-line rounded-md p-4 sm:p-5 bg-white space-y-4"
            >
              <div className="grid grid-cols-1 md:grid-cols-[1fr_1.15fr_0.9fr_1.15fr] gap-4 items-center">
                {/* Carrier text + IATA code (no logo) */}
                <div className="space-y-1 text-xs">
                  <div className="font-bold text-navy text-sm">
                    {`${seg.carrierName} (${seg.carrierCode})`}
                  </div>
                  <div className="text-muted">{seg.cabinClass}</div>
                  {seg.flightNumber && (
                    <div className="font-mono text-ink">({seg.flightNumber})</div>
                  )}
                  {seg.aircraft && (
                    <div className="text-[11px] text-muted">
                      (Aircraft: {seg.aircraft})
                    </div>
                  )}
                </div>

                {/* Departure */}
                <div className="space-y-1">
                  <span className="text-[11px] text-muted block">{dateDisplay}</span>
                  <div className="text-base font-bold text-ink">
                    {seg.origin}{" "}
                    <span className="font-mono text-navy">{seg.departureTime}</span>
                  </div>
                  <p className="text-[11px] text-muted leading-snug">
                    {seg.originAirport}
                  </p>
                </div>

                {/* Duration */}
                <div className="flex flex-col md:items-center justify-center">
                  <div className="inline-flex items-center gap-1.5 text-sm font-bold text-ink pb-1 border-b border-line">
                    <PlaneTakeoff className="w-3.5 h-3.5 text-navy" aria-hidden="true" />
                    <span>{seg.duration}</span>
                    <PlaneLanding className="w-3.5 h-3.5 text-navy" aria-hidden="true" />
                  </div>
                  <span className="text-[11px] text-muted mt-1">Flight Duration</span>
                </div>

                {/* Arrival */}
                <div className="space-y-1 md:text-right">
                  <span className="text-[11px] text-muted block">{dateDisplay}</span>
                  <div className="text-base font-bold text-ink">
                    {seg.destination}{" "}
                    <span className="font-mono text-navy">{seg.arrivalTime}</span>
                  </div>
                  <p className="text-[11px] text-muted leading-snug">
                    {seg.destinationAirport}
                  </p>
                </div>
              </div>

              {/* Baggage footer inside ticket card */}
              {(offer.baggage?.checkin?.trim() || offer.baggage?.cabin?.trim()) && (
                <div className="pt-3 border-t border-dashed border-line flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink/80">
                  <Briefcase className="w-3.5 h-3.5 text-navy shrink-0" aria-hidden="true" />
                  {offer.baggage.checkin?.trim() && (
                    <span>{offer.baggage.checkin}</span>
                  )}
                  {offer.baggage.cabin?.trim() && (
                    <span>{offer.baggage.cabin}</span>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
