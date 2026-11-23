"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Header, CategoryPills, Footer, Badge, PillButton } from "@letgetgo/ui";
import { DemoBanner } from "../../../components/demo-banner";
import { ContextualWhatsApp } from "../../../components/contextual-whatsapp";
import type { FlightOffer } from "@letgetgo/db";
import {
  Plane,
  Clock,
  ArrowRight,
  ShieldCheck,
  Luggage,
  Receipt,
  FileText,
  AlertTriangle,
  RefreshCw
} from "lucide-react";

interface OfferClientProps {
  offer: FlightOffer;
}

export function FlightOfferClient({ offer }: OfferClientProps) {
  const [activeTab, setActiveTab] = useState<"info" | "fare" | "baggage" | "cancellation">("info");
  const [isExpired, setIsExpired] = useState(false);
  const [minutesRemaining, setMinutesRemaining] = useState(15);

  useEffect(() => {
    // 15-minute simulated offer expiry calculation
    const createdTime = new Date(offer.createdAt).getTime();
    const expiryTime = createdTime + 15 * 60 * 1000;

    const checkExpiry = () => {
      const now = Date.now();
      const diffMs = expiryTime - now;
      if (diffMs <= 0) {
        setIsExpired(true);
        setMinutesRemaining(0);
      } else {
        setIsExpired(false);
        setMinutesRemaining(Math.ceil(diffMs / 60000));
      }
    };

    checkExpiry();
    const interval = setInterval(checkExpiry, 15000);
    return () => clearInterval(interval);
  }, [offer.createdAt]);

  const segment = offer.segments[0]!;

  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between selection:bg-navy selection:text-white w-full overflow-x-hidden font-poppins">
      <Header variant="inner" activePath="/flights" />
      <CategoryPills activeCategory="flights" />
      {offer.isDemo && <DemoBanner itemType="flight fares or seat availability" />}

      <main className="w-full flex-1">
        {/* ==================================================================
            Breadcrumb & Page Header
           ================================================================== */}
        <section className="bg-white border-b border-line px-4 sm:px-6 md:px-12 py-6 w-full">
          <div className="max-w-7xl mx-auto space-y-4">
            <div className="flex items-center gap-2 text-xs font-mono text-muted">
              <Link href="/" className="hover:text-navy">
                Home
              </Link>
              <span>/</span>
              <Link href="/flights" className="hover:text-navy">
                Flights
              </Link>
              <span>/</span>
              <Link
                href={`/flights/results?from=${offer.origin}&to=${offer.destination}`}
                className="hover:text-navy"
              >
                {offer.origin} &rarr; {offer.destination}
              </Link>
              <span>/</span>
              <span className="text-navy font-semibold truncate">{segment.flightNumber}</span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Badge variant="info">{offer.airline}</Badge>
                  <span className="text-xs font-mono text-muted">
                    {segment.flightNumber} &bull; {offer.origin} to {offer.destination}
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold text-navy flex items-center gap-2">
                  <span>{offer.origin}</span>
                  <ArrowRight className="w-5 h-5 text-red" />
                  <span>{offer.destination}</span>
                </h1>
              </div>

              {/* Expiry Badge */}
              <div>
                {isExpired ? (
                  <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red/10 text-red border border-red/20 text-xs font-semibold">
                    <AlertTriangle className="w-4 h-4" />
                    <span>Fare Offer Expired</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-ground text-ink border border-line text-xs font-mono font-medium">
                    <Clock className="w-3.5 h-3.5 text-navy" />
                    <span>Fare guaranteed for {minutesRemaining} min</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ==================================================================
            Expired Warning Banner (if offer > 15m)
           ================================================================== */}
        {isExpired && (
          <div className="bg-red/10 border-b border-red/20 px-4 sm:px-6 md:px-12 py-4">
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
              <div className="flex items-center gap-2.5 text-red text-xs sm:text-sm font-medium">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <span>
                  This fare offer has expired. Airline pricing and seat allocations update frequently.
                </span>
              </div>
              <Link href={`/flights/results?from=${offer.origin}&to=${offer.destination}`}>
                <PillButton variant="red" size="sm" className="text-xs flex items-center gap-1.5">
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Refresh Fare Results</span>
                </PillButton>
              </Link>
            </div>
          </div>
        )}

        {/* ==================================================================
            Main Content: Tabs & Fare Summary Card
           ================================================================== */}
        <section className="px-4 sm:px-6 md:px-12 py-8 max-w-7xl mx-auto w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Tabbed Dossier */}
            <div className="lg:col-span-8 bg-white rounded-2xl border border-line shadow-xs overflow-hidden">
              {/* Tab Navigation */}
              <div className="flex border-b border-line overflow-x-auto bg-ground/30">
                {[
                  { id: "info", label: "Flight Information", icon: Plane },
                  { id: "fare", label: "Fare Details", icon: Receipt },
                  { id: "baggage", label: "Baggage", icon: Luggage },
                  { id: "cancellation", label: "Cancellation Policy", icon: FileText }
                ].map((t) => {
                  const Icon = t.icon;
                  const isActive = activeTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setActiveTab(t.id as typeof activeTab)}
                      className={`px-5 py-4 text-xs font-semibold flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                        isActive
                          ? "border-navy text-navy bg-white"
                          : "border-transparent text-ink/75 hover:text-navy hover:bg-ground/60"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{t.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Tab 1: Flight Information */}
              {activeTab === "info" && (
                <div className="p-6 sm:p-8 space-y-6">
                  <div className="flex items-center justify-between pb-4 border-b border-line">
                    <div>
                      <span className="text-xs uppercase font-mono text-muted tracking-wider block">
                        Operating Carrier
                      </span>
                      <h2 className="text-lg font-bold text-navy">{offer.airline}</h2>
                    </div>
                    <span className="text-xs font-mono px-3 py-1 bg-ground rounded-full border border-line text-navy font-semibold">
                      {offer.stops === 0 ? "Direct Non-stop" : `${offer.stops} Stop`}
                    </span>
                  </div>

                  {/* Flight Segment Timeline */}
                  <div className="bg-ground/40 rounded-xl p-6 border border-line space-y-6">
                    <div className="flex items-start gap-4">
                      <div className="flex flex-col items-center">
                        <div className="w-3 h-3 rounded-full bg-navy mt-1"></div>
                        <div className="w-0.5 h-16 bg-line"></div>
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-baseline gap-2">
                          <span className="text-xl font-bold text-navy">{segment.departureTime}</span>
                          <span className="text-xs font-mono font-semibold text-ink/80">{segment.origin}</span>
                        </div>
                        <p className="text-xs text-muted">{segment.originAirport}</p>
                      </div>
                    </div>

                    <div className="pl-7 -mt-3 text-xs font-mono text-muted flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{segment.duration} flight time &bull; Aircraft: {segment.aircraft}</span>
                    </div>

                    <div className="flex items-start gap-4">
                      <div className="flex flex-col items-center">
                        <div className="w-3 h-3 rounded-full bg-red"></div>
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-baseline gap-2">
                          <span className="text-xl font-bold text-navy">{segment.arrivalTime}</span>
                          <span className="text-xs font-mono font-semibold text-ink/80">{segment.destination}</span>
                        </div>
                        <p className="text-xs text-muted">{segment.destinationAirport}</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-ground/80 border border-line/60 text-xs text-ink/80 space-y-1">
                    <strong className="block text-navy font-semibold">Check-in Information:</strong>
                    <p>Airport check-in counters open 2.5 hours prior to departure and close 45 minutes before departure.</p>
                  </div>
                </div>
              )}

              {/* Tab 2: Fare Breakdown */}
              {activeTab === "fare" && (
                <div className="p-6 sm:p-8 space-y-6">
                  <div>
                    <h2 className="text-base font-bold text-navy mb-1">Detailed Fare Breakdown</h2>
                    <p className="text-xs text-muted">All statutory passenger taxes and airline surcharges itemized.</p>
                  </div>

                  <div className="space-y-3 py-4 border-t border-b border-line text-xs">
                    <div className="flex justify-between">
                      <span className="text-ink/80">Base Airfare:</span>
                      <span className="font-mono font-medium text-navy">
                        ₹{Math.round(offer.price.baseFarePaise / 100).toLocaleString("en-IN")}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-ink/80">GST &amp; Statutory Taxes:</span>
                      <span className="font-mono font-medium text-navy">
                        ₹{Math.round(offer.price.taxesPaise / 100).toLocaleString("en-IN")}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-ink/80">User Development Fee (UDF/Airport):</span>
                      <span className="font-mono font-medium text-navy">
                        ₹{Math.round(offer.price.feesPaise / 100).toLocaleString("en-IN")}
                      </span>
                    </div>
                    <div className="flex justify-between font-bold text-sm text-navy pt-3 border-t border-line">
                      <span>Total Indicative Price (Sample):</span>
                      <span className="font-mono">
                        ₹{offer.price.totalInr.toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-muted leading-relaxed">
                    Prices are shown in Indian Rupees (INR). In live mode, fares are guaranteed once booking confirmation is issued by the airline partner.
                  </p>
                </div>
              )}

              {/* Tab 3: Baggage Allowance */}
              {activeTab === "baggage" && (
                <div className="p-6 sm:p-8 space-y-6">
                  <div>
                    <h2 className="text-base font-bold text-navy mb-1">Standard Baggage Allowance</h2>
                    <p className="text-xs text-muted">Allowances included per ticketed passenger.</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-5 rounded-xl bg-ground border border-line space-y-2">
                      <Luggage className="w-6 h-6 text-navy" />
                      <h4 className="text-sm font-bold text-navy">Cabin Baggage</h4>
                      <p className="text-xs text-ink/80 leading-relaxed">
                        {offer.baggage.cabin}. Must fit in the overhead bin or under the seat in front.
                      </p>
                    </div>

                    <div className="p-5 rounded-xl bg-ground border border-line space-y-2">
                      <Luggage className="w-6 h-6 text-red" />
                      <h4 className="text-sm font-bold text-navy">Check-in Baggage</h4>
                      <p className="text-xs text-ink/80 leading-relaxed">
                        {offer.baggage.checkin}. Maximum dimensions: 158 cm (length + width + height).
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab 4: Plain Cancellation Policy */}
              {activeTab === "cancellation" && (
                <div className="p-6 sm:p-8 space-y-6">
                  <div>
                    <h2 className="text-base font-bold text-navy mb-1">Cancellation &amp; Refund Terms</h2>
                    <p className="text-xs text-muted">Transparent terms written in plain language (AGENTS.md &sect;3).</p>
                  </div>

                  <div className="p-5 rounded-xl bg-ground border border-line space-y-3 text-xs leading-relaxed text-ink/80">
                    <div className="flex items-center gap-2 font-bold text-navy">
                      <ShieldCheck className="w-4 h-4 text-navy" />
                      <span>Refundable Fare Conditions</span>
                    </div>
                    <p>{offer.cancellationPolicy.refundTerms}</p>
                    <p>
                      <strong>Standard Airline Cancellation Fee:</strong> ₹{Math.round(offer.cancellationPolicy.penaltyFeePaise / 100).toLocaleString("en-IN")} per passenger.
                    </p>
                    <p className="text-muted pt-2 border-t border-line/60">
                      Cancellation requests can be initiated in 1-click on your booking tracker page. Refunds are credited back to the original payment source within 5–7 banking days.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Right: Sticky Fare Summary Card */}
            <aside className="lg:col-span-4 sticky top-20 space-y-4">
              <div className="bg-white rounded-2xl border border-line p-6 sm:p-8 shadow-xs space-y-6">
                <div>
                  <span className="text-xs font-mono uppercase tracking-wider text-muted font-semibold block">
                    Fare Summary &bull; Sample
                  </span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-3xl font-extrabold text-navy">
                      ₹{offer.price.totalInr.toLocaleString("en-IN")}
                    </span>
                    <span className="text-xs text-muted font-mono font-medium">
                      Sample
                    </span>
                  </div>
                  <span className="text-xs text-ink/75 mt-0.5 block">
                    Includes taxes &amp; baggage allowance
                  </span>
                </div>

                <div className="space-y-2.5 py-4 border-t border-b border-line text-xs">
                  <div className="flex justify-between">
                    <span className="text-ink/80">Carrier:</span>
                    <span className="font-semibold text-navy">{offer.airline}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink/80">Flight:</span>
                    <span className="font-mono text-navy">{segment.flightNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink/80">Route:</span>
                    <span className="font-semibold text-navy">{offer.origin} &rarr; {offer.destination}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink/80">Fare Status:</span>
                    <span className="text-navy font-semibold">Instant Confirmation</span>
                  </div>
                </div>

                {/* Seller Disclosure */}
                <div className="p-3 rounded-xl bg-ground text-[11px] text-ink/75 leading-relaxed border border-line/60">
                  <strong className="block text-navy font-semibold mb-0.5">Seller Disclosure:</strong>
                  {offer.sellerDisclosure}
                </div>

                {/* Action Button */}
                {isExpired ? (
                  <Link href={`/flights/results?from=${offer.origin}&to=${offer.destination}`} className="block w-full">
                    <PillButton variant="red" size="lg" className="w-full text-xs font-semibold py-3 shadow-xs">
                      Fare Expired &bull; Refresh Results
                    </PillButton>
                  </Link>
                ) : (
                  <Link href={`/flights/${offer.id}/book`} className="block w-full">
                    <PillButton variant="blue" size="lg" className="w-full text-xs font-semibold py-3 shadow-md">
                      Proceed to Booking &rarr;
                    </PillButton>
                  </Link>
                )}
              </div>
            </aside>
          </div>
        </section>
      </main>

      <ContextualWhatsApp destinationName={`${offer.origin} to ${offer.destination} Flight`} />
      <Footer />
    </div>
  );
}
