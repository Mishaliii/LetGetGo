import React from "react";
import { Header, Footer, Badge } from "@letgetgo/ui";

interface TransfersPageProps {
  searchParams: Promise<{
    origin?: string;
    destination?: string;
    date?: string;
    passengers?: string;
  }>;
}

export default async function TransfersPage({ searchParams }: TransfersPageProps) {
  const params = await searchParams;
  const origin = params.origin ? params.origin.toUpperCase() : "KOCHI";
  const destination = params.destination ? params.destination.toUpperCase() : "MUNNAR";

  return (
    <div className="min-h-screen bg-white text-ink flex flex-col justify-between font-poppins">
      <Header variant="inner" />
      <main className="w-full flex-1 max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <div className="flex items-center gap-3">
          <Badge variant="navy">Verified Transfers</Badge>
          <span className="text-xs text-muted">Fixed-price Kerala road journeys</span>
        </div>
        <h1 className="text-3xl font-extrabold text-navy">
          {origin} &rarr; {destination}
        </h1>
        <p className="text-muted text-sm">
          Route: {origin} to {destination} {params.passengers ? `| ${params.passengers} passengers` : ""}
        </p>
        <div className="p-8 rounded-2xl border border-line bg-ground text-center space-y-2">
          <p className="font-semibold text-navy">Fixed Fares &amp; Verified Local Drivers</p>
          <p className="text-xs text-muted max-w-md mx-auto">
            Ghat-road certified drivers, AC sedans and Innovas. Real fare calculation and WhatsApp booking ready.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
