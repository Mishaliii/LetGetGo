import React from "react";
import Link from "next/link";
import { Header, CategoryPills, Footer, Badge, PillButton } from "@letgetgo/ui";
import { DemoBanner } from "../../../components/demo-banner";
import { ContextualWhatsApp } from "../../../components/contextual-whatsapp";
import {
  CheckCircle2,
  Car,
  ArrowRight,
  AlertTriangle
} from "lucide-react";

interface ConfirmationPageProps {
  searchParams: Promise<{
    code?: string;
    offerId?: string;
    carrier?: string;
    flight?: string;
    from?: string;
    to?: string;
    pax?: string;
    paxName?: string;
    total?: string;
  }>;
}

export const dynamic = "force-dynamic";

export default async function FlightConfirmationPage({ searchParams }: ConfirmationPageProps) {
  const params = await searchParams;

  const code = params.code || "DEMO-FL-83921";
  const carrier = params.carrier || "Sample Air (SA)";
  const flightNumber = params.flight || "SA-101";
  const origin = (params.from || "DEL").toUpperCase();
  const destination = (params.to || "COK").toUpperCase();
  const pax = Math.min(9, Math.max(1, params.pax ? parseInt(params.pax, 10) || 1 : 1));
  const passengerName = params.paxName || "Traveller";
  const totalInr = params.total ? parseInt(params.total, 10) || 5490 : 5490;

  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between selection:bg-navy selection:text-white w-full overflow-x-hidden font-poppins">
      <Header variant="inner" activePath="/flights" />
      <CategoryPills activeCategory="flights" />
      <DemoBanner itemType="flight fares or seat availability" />

      <main className="w-full flex-1 max-w-4xl mx-auto px-4 sm:px-6 md:px-8 py-10 space-y-8">
        {/* Demo Mode Notice & Confirmation Card */}
        <div className="bg-white rounded-3xl border border-line p-6 sm:p-10 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-line">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-navy/10 text-navy flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-7 h-7 text-navy" aria-hidden="true" />
              </div>
              <div>
                <span className="text-xs uppercase font-mono tracking-widest text-muted block font-semibold">
                  Demo Complete
                </span>
                <h1 className="text-2xl sm:text-3xl font-bold text-navy">
                  This Is a Demo Booking
                </h1>
              </div>
            </div>

            <div className="text-left sm:text-right">
              <span className="text-[11px] font-mono text-muted block">Demo Reference</span>
              <span className="text-sm font-mono font-bold text-navy bg-ground px-3 py-1 rounded-md border border-line inline-block mt-0.5">
                {code}
              </span>
            </div>
          </div>

          {/* Explicit Demo Disclosure */}
          <div
            role="note"
            className="p-4 rounded-2xl bg-ground border border-line text-xs text-ink leading-relaxed flex items-start gap-3"
          >
            <AlertTriangle className="w-5 h-5 text-red shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <strong className="font-semibold text-navy block mb-0.5">
                Demo Mode Notice: Zero Payment &amp; Zero Supplier Action
              </strong>
              This page ends a demo booking flow. <strong>No payment was taken</strong>, no card or bank details were collected, and <strong>nothing was sent to an airline supplier</strong>.
            </div>
          </div>

          {/* Itinerary Summary */}
          <div className="bg-ground/40 rounded-2xl p-6 border border-line space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted pb-2 border-b border-line/60">
              <span>
                Passenger: <strong className="text-navy">{passengerName}</strong> ({pax}{" "}
                {pax === 1 ? "passenger" : "passengers"})
              </span>
              <span>
                Total Sample Price:{" "}
                <strong className="text-navy">₹{totalInr.toLocaleString("en-IN")} Sample</strong>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
              <div>
                <span className="text-xs font-mono text-muted block">Carrier</span>
                <span className="text-base font-bold text-navy">{carrier}</span>
                <span className="text-xs font-mono text-ink/75 block">{flightNumber}</span>
              </div>

              <div className="text-center">
                <div className="flex items-center justify-center gap-2 text-navy font-bold text-lg">
                  <span>{origin}</span>
                  <ArrowRight className="w-4 h-4 text-red" aria-hidden="true" />
                  <span>{destination}</span>
                </div>
                <span className="text-[11px] text-muted font-mono">Route</span>
              </div>

              <div className="text-left sm:text-right">
                <span className="text-xs font-mono text-muted block">Mode</span>
                <Badge variant="info">Demo Only</Badge>
              </div>
            </div>

            <div className="pt-3 border-t border-line/60 text-xs text-ink/80 space-y-1">
              <p>
                <strong>Cancellation &amp; Refund Terms:</strong> Full refund minus ₹1,500 fee if cancelled 24+ hours before departure; statutory taxes refundable within 24 hours. (Demo simulation only; no charge was made.)
              </p>
              <p>
                <strong>Seller Disclosure:</strong> Demo mode fare display. In live mode, flight inventory is supplied by licensed airline partners.
              </p>
            </div>
          </div>

          <div className="flex justify-between items-center text-xs text-muted pt-2">
            <span>No charges occur in demo mode.</span>
            <Link href="/flights" className="font-semibold text-navy hover:underline">
              Search another flight &rarr;
            </Link>
          </div>
        </div>

        {/* Plain Next-Step Transfer Card */}
        <div className="bg-white rounded-3xl border border-line p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <Car className="w-5 h-5 text-red" aria-hidden="true" />
            <h2 className="text-lg font-bold text-navy">
              Next Step: Ground Transfer from {destination}
            </h2>
          </div>

          <p className="text-xs text-ink/80 leading-relaxed">
            Explore fixed-price airport transfer options from {destination} to Kerala destinations such as Munnar, Fort Kochi, or Alappuzha.
          </p>

          <div className="p-4 rounded-2xl bg-ground border border-line flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold text-navy block">
                {destination === "COK"
                  ? "Cochin Airport to Munnar & Fort Kochi"
                  : `${destination} Airport Ground Transfers`}
              </span>
              <span className="text-xs text-muted">
                Private AC Sedan/SUV &bull; Fixed route fares
              </span>
            </div>

            <Link href="/transfers">
              <PillButton variant="primary" size="md" className="text-xs shrink-0 font-semibold shadow-xs">
                Browse Transfers &rarr;
              </PillButton>
            </Link>
          </div>
        </div>
      </main>

      <ContextualWhatsApp destinationName={`${destination} Arrival Flights`} />
      <Footer />
    </div>
  );
}
