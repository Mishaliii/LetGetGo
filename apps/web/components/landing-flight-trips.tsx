import React from "react";
import Link from "next/link";
import { Plane, ChevronLeft, ChevronRight } from "lucide-react";

export interface FlightTripItem {
  id: string;
  origin: string;
  destination: string;
  airlineLabel: string;
  sampleFareText: string;
  targetUrl: string;
}

const SAMPLE_FLIGHT_TRIPS: FlightTripItem[] = [
  {
    id: "f1",
    origin: "Cochin (COK)",
    destination: "Bengaluru (BLR)",
    airlineLabel: "Sample Air • Non-stop",
    sampleFareText: "₹ 2,450 Sample",
    targetUrl: "/flights?origin=COK&destination=BLR"
  },
  {
    id: "f2",
    origin: "Trivandrum (TRV)",
    destination: "Mumbai (BOM)",
    airlineLabel: "Sample Air • Direct",
    sampleFareText: "₹ 3,850 Sample",
    targetUrl: "/flights?origin=TRV&destination=BOM"
  },
  {
    id: "f3",
    origin: "Calicut (CCJ)",
    destination: "Delhi (DEL)",
    airlineLabel: "Sample Air • 1-stop",
    sampleFareText: "₹ 4,950 Sample",
    targetUrl: "/flights?origin=CCJ&destination=DEL"
  },
  {
    id: "f4",
    origin: "Kannur (CNN)",
    destination: "Chennai (MAA)",
    airlineLabel: "Sample Air • Non-stop",
    sampleFareText: "₹ 2,950 Sample",
    targetUrl: "/flights?origin=CNN&destination=MAA"
  },
  {
    id: "f5",
    origin: "Cochin (COK)",
    destination: "Dubai (DXB)",
    airlineLabel: "Sample Air • Gulf Gateway",
    sampleFareText: "₹ 8,900 Sample",
    targetUrl: "/flights?origin=COK&destination=DXB"
  },
  {
    id: "f6",
    origin: "Trivandrum (TRV)",
    destination: "Hyderabad (HYD)",
    airlineLabel: "Sample Air • Non-stop",
    sampleFareText: "₹ 3,100 Sample",
    targetUrl: "/flights?origin=TRV&destination=HYD"
  },
  {
    id: "f7",
    origin: "Cochin (COK)",
    destination: "Kolkata (CCU)",
    airlineLabel: "Sample Air • 1-stop",
    sampleFareText: "₹ 5,400 Sample",
    targetUrl: "/flights?origin=COK&destination=CCU"
  },
  {
    id: "f8",
    origin: "Calicut (CCJ)",
    destination: "Bengaluru (BLR)",
    airlineLabel: "Sample Air • Non-stop",
    sampleFareText: "₹ 2,200 Sample",
    targetUrl: "/flights?origin=CCJ&destination=BLR"
  }
];

export function LandingFlightTrips({ surface = "white" }: { surface?: "white" | "ground" } = {}) {
  if (SAMPLE_FLIGHT_TRIPS.length === 0) {
    return null;
  }

  // Arrows are only shown if scrollable; here 8 flights fit in 2 rows of 4 on desktop, so hide arrows on desktop
  const showScrollArrows = false;

  return (
    <section className={`w-full ${surface === "ground" ? "bg-ground" : "bg-white"} border-b border-line py-12 md:py-16`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
      <div className="flex items-center justify-between border-b border-line pb-4 mb-6">
        <h2 className="text-xl sm:text-2xl font-bold text-navy">
          Explore Our Flight Trips
        </h2>
        <div className="flex items-center gap-2">
          <Link
            href="/flights"
            className="text-xs font-semibold text-navy hover:text-red transition-colors whitespace-nowrap"
          >
            View more &rarr;
          </Link>
          {showScrollArrows && (
            <div className="hidden sm:flex items-center gap-1">
              <button
                type="button"
                className="w-6 h-6 rounded-full border border-line bg-white flex items-center justify-center text-muted hover:text-navy hover:border-navy transition-colors"
                aria-label="Previous flight trips"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                className="w-6 h-6 rounded-full border border-line bg-white flex items-center justify-center text-muted hover:text-navy hover:border-navy transition-colors"
                aria-label="Next flight trips"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* On Mobile: Horizontal Swipe Row with Scroll Snap; on sm+: 4-Col Grid with min-w-0 */}
      <div className="flex sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-4 overflow-x-auto sm:overflow-visible snap-x snap-mandatory pb-4 sm:pb-0 scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0">
        {SAMPLE_FLIGHT_TRIPS.map((flight) => (
          <Link
            key={flight.id}
            href={flight.targetUrl}
            className="bg-white rounded-xl border border-line p-3.5 hover:shadow-md transition-shadow flex flex-col justify-between gap-3 group min-w-0 snap-start shrink-0 w-[280px] sm:w-auto"
          >
            <div className="flex items-start gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-navy/10 text-navy flex items-center justify-center shrink-0 mt-0.5">
                <Plane className="w-4 h-4 text-navy" />
              </div>
              <p className="text-xs font-bold text-navy group-hover:text-red transition-colors leading-snug break-words">
                {flight.origin} &rarr; {flight.destination}
              </p>
            </div>

            <div className="pt-2 border-t border-line flex items-end justify-between gap-2 min-w-0">
              <p className="text-[11px] text-muted leading-snug break-words">
                {flight.airlineLabel}
              </p>
              <div className="text-right shrink-0">
                <span className="text-xs font-bold text-navy font-poppins block whitespace-nowrap">
                  {flight.sampleFareText}
                </span>
                <span className="text-[10px] text-navy font-semibold underline block group-hover:text-red">
                  Book
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
      </div>
    </section>
  );
}
