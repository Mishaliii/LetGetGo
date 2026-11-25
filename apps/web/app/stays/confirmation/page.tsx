import React from "react";
import Link from "next/link";
import { Header, CategoryPills, Footer, Badge } from "@letgetgo/ui";
import { DemoBanner } from "../../../components/demo-banner";
import { ContextualWhatsApp } from "../../../components/contextual-whatsapp";
import {
  CheckCircle2,
  MapPin,
  AlertTriangle,
  Plane
} from "lucide-react";

interface ConfirmationPageProps {
  searchParams: Promise<{
    ref?: string;
    property?: string;
    name?: string;
    room?: string;
    checkin?: string;
    checkout?: string;
    nights?: string;
    guest?: string;
    total?: string;
  }>;
}

export const dynamic = "force-dynamic";

export default async function StayConfirmationPage({
  searchParams
}: ConfirmationPageProps) {
  const params = await searchParams;

  const bookingRef = params.ref || "DEMO-STAY-849102";
  const propertyName = params.name || "Sample Backwater Retreat";
  const roomName = params.room || "Heritage Cottage";
  const checkin = params.checkin || "2026-12-01";
  const checkout = params.checkout || "2026-12-03";
  const nights = params.nights || "2";
  const guestName = params.guest || "Rahul Sharma";
  const totalInr = params.total ? parseInt(params.total, 10) : 12400;

  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between selection:bg-navy selection:text-white w-full overflow-x-hidden font-poppins">
      <Header variant="inner" activePath="/stays" />
      <CategoryPills activeCategory="hotels" />
      <DemoBanner itemType="stay reservation or availability" />

      <main className="w-full flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        {/* Mandatory Demo Mode Warning Callout */}
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-950 space-y-1">
            <strong className="font-bold">
              Demo Booking Notice (AGENTS.md &sect;3b Compliance):
            </strong>
            <p>
              This is a simulated demo booking. No payment card was requested or charged, and no reservation was dispatched to any hotel, resort, or supplier.
            </p>
          </div>
        </div>

        {/* Confirmation Hero Card */}
        <div className="bg-white rounded-3xl border border-line p-6 sm:p-10 shadow-sm text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto text-emerald-600">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <Badge variant="navy">Demo Reservation Confirmed</Badge>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-navy">
              Stay Simulation Complete!
            </h1>
            <p className="text-xs sm:text-sm text-muted max-w-lg mx-auto">
              Booking Reference: <strong className="font-mono text-navy">{bookingRef}</strong> &bull; Guest: <strong className="text-navy">{guestName}</strong>
            </p>
          </div>

          {/* Stay Details Summary Block */}
          <div className="max-w-xl mx-auto bg-ground rounded-2xl border border-line p-5 text-left space-y-3 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-line">
              <span className="font-bold text-navy text-sm">{propertyName}</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red/10 text-red">
                Sample Stay
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-muted">
              <div>
                <span className="block text-[11px]">Room Type:</span>
                <strong className="text-navy">{roomName}</strong>
              </div>
              <div>
                <span className="block text-[11px]">Duration:</span>
                <strong className="text-navy">{nights} {nights === "1" ? "night" : "nights"}</strong>
              </div>
              <div>
                <span className="block text-[11px]">Check-in Date:</span>
                <strong className="text-navy">{checkin} (from 2:00 PM)</strong>
              </div>
              <div>
                <span className="block text-[11px]">Check-out Date:</span>
                <strong className="text-navy">{checkout} (until 11:00 AM)</strong>
              </div>
            </div>

            <div className="pt-3 border-t border-line flex items-baseline justify-between font-bold">
              <span className="text-navy">Total Sample Amount:</span>
              <span className="text-lg text-navy">₹{totalInr.toLocaleString("en-IN")}</span>
            </div>
          </div>

          {/* Contextual Next Step Actions */}
          <div className="pt-4 border-t border-line space-y-4">
            <p className="text-xs font-semibold text-muted uppercase tracking-wider">
              Explore More Kerala Experiences
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/kerala"
                className="px-5 py-2.5 rounded-xl bg-navy text-white text-xs font-bold hover:bg-navy/90 shadow transition-all flex items-center gap-2"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>Explore Kerala Destinations</span>
              </Link>
              <Link
                href="/flights"
                className="px-5 py-2.5 rounded-xl bg-ground text-navy text-xs font-bold hover:bg-slate-200 border border-line transition-all flex items-center gap-2"
              >
                <Plane className="w-3.5 h-3.5" />
                <span>Book Flights to Kerala</span>
              </Link>
              <Link
                href="/stays"
                className="px-5 py-2.5 rounded-xl bg-ground text-navy text-xs font-bold hover:bg-slate-200 border border-line transition-all"
              >
                Back to Stays Search
              </Link>
            </div>
          </div>
        </div>
      </main>

      <ContextualWhatsApp destinationName="Kerala" />
      <Footer />
    </div>
  );
}
