import React from "react";
import Link from "next/link";
import { Header, CategoryPills, Footer, Badge } from "@letgetgo/ui";
import { formatFlightDateReadable } from "@letgetgo/db";
import { DemoBanner } from "../../../components/demo-banner";
import { ContextualWhatsApp } from "../../../components/contextual-whatsapp";
import { CheckCircle2, MapPin, Plane, AlertTriangle } from "lucide-react";

interface ConfirmationPageProps {
  searchParams: Promise<{
    mode?: string;
    ref?: string;
    property?: string;
    name?: string;
    seller?: string;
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

  const isRealRequest = params.mode === "request";
  const bookingRef = params.ref || (isRealRequest ? "LGG-STAY-REQ" : "DEMO-STAY-SAMPLE");
  const propertyName = params.name || "Sample Kerala Stay";
  const sellerName = params.seller || "Listed Property Partner";
  const roomName = params.room || "Selected Room";
  const checkin = formatFlightDateReadable(params.checkin || "") || "Pending check-in date";
  const checkout = formatFlightDateReadable(params.checkout || "") || "Pending check-out date";
  const nights = params.nights || "2";
  const guestName = params.guest || "Guest";
  const totalInr = params.total ? parseInt(params.total, 10) : 0;

  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between selection:bg-navy selection:text-white w-full overflow-x-hidden font-poppins">
      <Header variant="inner" activePath="/stays" />
      <CategoryPills activeCategory="hotels" />
      {!isRealRequest && <DemoBanner itemType="stay reservation or availability" />}

      <main className="w-full flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        {!isRealRequest ? (
          <div className="p-4 rounded-2xl bg-notice-bg border border-line flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red shrink-0 mt-0.5" aria-hidden="true" />
            <div className="text-xs text-ink space-y-1">
              <strong className="font-bold text-navy">Demo Booking Notice:</strong>
              <p>
                This is a closing demo confirmation screen. No payment card was requested or
                charged, and no reservation was dispatched to any hotel or supplier.
              </p>
            </div>
          </div>
        ) : null}

        <div className="bg-white rounded-3xl border border-line p-6 sm:p-10 shadow-xs text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-ground border border-line flex items-center justify-center mx-auto text-navy">
            <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
          </div>

          <div className="space-y-2">
            <Badge variant="navy">
              {isRealRequest ? "Booking Request Received" : "Demo Reservation Preview"}
            </Badge>
            <h1 className="text-2xl sm:text-3xl font-bold text-navy">
              {isRealRequest ? "Stay Request Submitted" : "Stay Demo Summary"}
            </h1>
            <p className="text-xs sm:text-sm text-muted max-w-lg mx-auto">
              Reference: <strong className="font-mono text-navy">{bookingRef}</strong> &bull; Guest:{" "}
              <strong className="text-navy">{guestName}</strong>
            </p>
            {isRealRequest && (
              <p className="text-xs text-muted max-w-lg mx-auto">
                Our ops desk will verify availability with {sellerName} before payment checkout.
              </p>
            )}
          </div>

          <div className="max-w-xl mx-auto bg-ground rounded-2xl border border-line p-5 text-left space-y-3 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-line gap-2">
              <span className="font-bold text-navy text-sm">{propertyName}</span>
              {!isRealRequest && (
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red/10 text-red">
                  Sample
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-muted">
              <div>
                <span className="block text-[11px]">Room Type:</span>
                <strong className="text-navy">{roomName}</strong>
              </div>
              <div>
                <span className="block text-[11px]">Duration:</span>
                <strong className="text-navy">
                  {nights} {nights === "1" ? "night" : "nights"}
                </strong>
              </div>
              <div>
                <span className="block text-[11px]">Check-in Date:</span>
                <strong className="text-navy">{checkin} (from 2:00 PM)</strong>
              </div>
              <div>
                <span className="block text-[11px]">Check-out Date:</span>
                <strong className="text-navy">{checkout} (until 11:00 AM)</strong>
              </div>
              <div className="sm:col-span-2">
                <span className="block text-[11px]">Seller:</span>
                <strong className="text-navy">{sellerName}</strong>
              </div>
            </div>

            {totalInr > 0 && (
              <div className="pt-3 border-t border-line flex items-baseline justify-between font-bold">
                <span className="text-navy">
                  {isRealRequest ? "Estimated Total:" : "Total Sample Amount:"}
                </span>
                <span className="text-lg text-navy">
                  &#8377;{totalInr.toLocaleString("en-IN")}
                </span>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-line space-y-4">
            <p className="text-xs font-semibold text-muted uppercase tracking-wider">
              Explore More Kerala Experiences
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/stays"
                className="px-5 py-2.5 rounded-full bg-navy text-white text-xs font-bold hover:opacity-95 shadow-xs transition-opacity"
              >
                Back to Stays Search
              </Link>
              <Link
                href="/destinations"
                className="px-5 py-2.5 rounded-full bg-ground text-navy text-xs font-bold hover:bg-line border border-line transition-colors inline-flex items-center gap-2"
              >
                <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Explore Kerala Destinations</span>
              </Link>
              <Link
                href="/flights"
                className="px-5 py-2.5 rounded-full bg-ground text-navy text-xs font-bold hover:bg-line border border-line transition-colors inline-flex items-center gap-2"
              >
                <Plane className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Book Flights to Kerala</span>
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
