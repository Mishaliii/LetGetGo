import React from "react";
import Link from "next/link";
import { PillButton } from "@letgetgo/ui";
import { KERALA_AIRPORT_GATEWAYS } from "../lib/flights-gateways";

export interface FlightGatewaysSectionProps {
  date: string;
  pax: number;
}

export function FlightGatewaysSection({ date, pax }: FlightGatewaysSectionProps) {
  return (
    <section className="bg-white border-t border-line px-4 sm:px-6 lg:px-10 py-10 w-full">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between border-b border-line pb-3 gap-2">
          <div>
            <h2 className="text-xl font-bold text-navy">Kerala Airport Gateways</h2>
            <p className="text-xs text-muted mt-1">
              Choose the closest international airport to your Kerala itinerary.
            </p>
          </div>
          <span className="text-xs font-mono text-muted">4 International Airports</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {KERALA_AIRPORT_GATEWAYS.map((gateway) => (
            <div
              key={gateway.code}
              className="bg-ground/40 rounded-2xl border border-line p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <span className="text-xs font-mono font-bold text-navy bg-white px-2.5 py-1 rounded-md border border-line inline-block mb-2">
                  {gateway.code}
                </span>
                <h3 className="text-base font-bold text-navy">{gateway.city}</h3>
                <p className="text-xs text-muted mt-0.5">{gateway.airport}</p>
                <p className="text-xs text-ink/80 mt-2 leading-relaxed">{gateway.hubFor}</p>
              </div>

              <Link
                href={`/flights?from=DEL&to=${gateway.code}&date=${date}&pax=${pax}&trip=oneway`}
              >
                <PillButton variant="outline" size="sm" className="text-xs w-full">
                  Search DEL &rarr; {gateway.code}
                </PillButton>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
