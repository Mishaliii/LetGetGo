import React from "react";
import Link from "next/link";
import { Header, CategoryPills, Footer, PillButton } from "@letgetgo/ui";
import { Plane, ArrowLeft } from "lucide-react";

export default function FlightOfferNotFound() {
  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between font-poppins">
      <Header variant="inner" activePath="/flights" />
      <CategoryPills activeCategory="flights" />

      <main className="w-full flex-1 max-w-xl mx-auto px-4 py-16 text-center space-y-6">
        <div className="w-16 h-16 rounded-full bg-white border border-line flex items-center justify-center mx-auto text-navy shadow-xs">
          <Plane className="w-8 h-8 text-navy" />
        </div>

        <div className="space-y-2">
          <span className="text-xs uppercase tracking-widest text-muted font-mono font-semibold block">
            404 &bull; Offer Not Found
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-navy">
            Flight Offer Unavailable
          </h1>
          <p className="text-xs sm:text-sm text-ink/75 max-w-md mx-auto leading-relaxed">
            This flight offer may have expired, or the fare allocation has been refreshed by the carrier.
          </p>
        </div>

        <div className="pt-2 flex justify-center gap-3">
          <Link href="/flights">
            <PillButton variant="primary" size="md" className="flex items-center gap-1.5 text-xs">
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Flight Search</span>
            </PillButton>
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
