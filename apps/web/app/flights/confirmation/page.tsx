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
    paxName?: string;
    total?: string;
  }>;
}

export const dynamic = "force-dynamic";

export default async function FlightConfirmationPage({ searchParams }: ConfirmationPageProps) {
  const params = await searchParams;

  const code = params.code || "DEMO-FL-83921";
  const carrier = params.carrier || "Sample Air";
  const flightNumber = params.flight || "SA-101";
  const origin = (params.from || "DEL").toUpperCase();
  const destination = (params.to || "COK").toUpperCase();
  const passengerName = params.paxName || "Traveller";
  const totalInr = params.total ? parseInt(params.total, 10) : 5490;

  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between selection:bg-navy selection:text-white w-full overflow-x-hidden font-poppins">
      <Header variant="inner" activePath="/flights" />
      <CategoryPills activeCategory="flights" />
      <DemoBanner itemType="flight fares or seat availability" />

      <main className="w-full flex-1 max-w-4xl mx-auto px-4 sm:px-6 md:px-8 py-10 space-y-8">
        {/* ==================================================================
            Demo Mode Notice & Confirmation Card
           ================================================================== */}
        <div className="bg-white rounded-3xl border border-line p-6 sm:p-10 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-line">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-navy/10 text-navy flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-7 h-7 text-navy" />
              </div>
              <div>
                <span className="text-xs uppercase font-mono tracking-widest text-muted block font-semibold">
                  Demo Reservation Complete
                </span>
                <h1 className="text-2xl sm:text-3xl font-bold text-navy">
                  Booking Confirmed (Simulation)
                </h1>
              </div>
            </div>

            <div className="text-left sm:text-right">
              <span className="text-[11px] font-mono text-muted block">Confirmation Code</span>
              <span className="text-sm font-mono font-bold text-navy bg-ground px-3 py-1 rounded-md border border-line inline-block mt-0.5">
                {code}
              </span>
            </div>
          </div>

          {/* Explicit AGENTS.md §3b Demo Banner */}
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 leading-relaxed flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <strong className="font-semibold block mb-0.5">
                Mandatory Demo Mode Disclosure (AGENTS.md &sect;3b):
              </strong>
              This page concludes a simulated booking demonstration. <strong>No real airline tickets were issued</strong>, no seat was reserved with an airline carrier, <strong>zero payment was collected</strong>, and no database records were written.
            </div>
          </div>

          {/* Itinerary Details */}
          <div className="bg-ground/40 rounded-2xl p-6 border border-line space-y-4">
            <div className="flex items-center justify-between text-xs font-mono text-muted pb-2 border-b border-line/60">
              <span>Passenger: <strong>{passengerName}</strong></span>
              <span>Total Simulated: <strong>₹{totalInr.toLocaleString("en-IN")} Sample</strong></span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
              <div>
                <span className="text-xs font-mono text-muted block">Operating Carrier</span>
                <span className="text-base font-bold text-navy">{carrier}</span>
                <span className="text-xs font-mono text-ink/75 block">{flightNumber}</span>
              </div>

              <div className="text-center">
                <div className="flex items-center justify-center gap-2 text-navy font-bold text-lg">
                  <span>{origin}</span>
                  <ArrowRight className="w-4 h-4 text-red" />
                  <span>{destination}</span>
                </div>
                <span className="text-[11px] text-muted font-mono">Gateway Route</span>
              </div>

              <div className="text-left sm:text-right">
                <span className="text-xs font-mono text-muted block">Status</span>
                <Badge variant="success">Demo Confirmed</Badge>
              </div>
            </div>
          </div>

          <div className="flex justify-between items-center text-xs text-muted pt-2">
            <span>Need assistance? Our local desk is standing by.</span>
            <Link href="/flights" className="font-semibold text-navy hover:underline">
              Search another flight &rarr;
            </Link>
          </div>
        </div>

        {/* ==================================================================
            Connected Next-Step Offer (USER_FLOWS.md §5)
           ================================================================== */}
        <div className="bg-white rounded-3xl border border-line p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Car className="w-5 h-5 text-red" />
              <h2 className="text-lg font-bold text-navy">
                Next Step: Verified Ground Transfer from {destination}
              </h2>
            </div>
            <span className="text-xs font-mono text-muted hidden sm:inline-block">
              Zero Surge Pricing
            </span>
          </div>

          <p className="text-xs text-ink/80 leading-relaxed">
            Avoid airport taxi queues and dynamic surge charges. Book a verified inter-city transfer from {destination} airport gate directly to your stay in Munnar, Fort Kochi, or Alappuzha.
          </p>

          <div className="p-4 rounded-2xl bg-ground border border-line flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold text-navy block">
                {destination === "COK" ? "Cochin Airport to Munnar High Range" : `${destination} Airport Gateway Transfer`}
              </span>
              <span className="text-xs text-muted">
                Private AC Sedan/SUV &bull; Experienced hill-road driver &bull; Upfront fixed fare
              </span>
            </div>

            <Link href="/transfers">
              <PillButton variant="primary" size="md" className="text-xs shrink-0 font-semibold shadow-xs">
                Request Airport Transfer &rarr;
              </PillButton>
            </Link>
          </div>
        </div>
      </main>

      <ContextualWhatsApp destinationName={`${origin} to ${destination} Confirmation`} />
      <Footer />
    </div>
  );
}
