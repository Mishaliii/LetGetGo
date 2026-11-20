import React from "react";
import { Header, Footer, Badge } from "@letgetgo/ui";

interface FlightsPageProps {
  searchParams: Promise<{
    origin?: string;
    destination?: string;
    date?: string;
    passengers?: string;
  }>;
}

export default async function FlightsPage({ searchParams }: FlightsPageProps) {
  const params = await searchParams;
  const origin = params.origin ? params.origin.toUpperCase() : "DEL";
  const destination = params.destination ? params.destination.toUpperCase() : "COK";

  return (
    <div className="min-h-screen bg-white text-ink flex flex-col justify-between font-poppins">
      <Header variant="inner" />
      <main className="w-full flex-1 max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <div className="flex items-center gap-3">
          <Badge variant="info">Partner Flights</Badge>
          <span className="text-xs text-muted">Direct &amp; connecting flights to Kerala gateways</span>
        </div>
        <h1 className="text-3xl font-extrabold text-navy">
          Flights: {origin} &rarr; {destination}
        </h1>
        <p className="text-muted text-sm">
          Airport Gateways: {origin} to {destination} {params.date ? `on ${params.date}` : ""} {params.passengers ? `(${params.passengers} pax)` : ""}
        </p>
        <div className="p-8 rounded-2xl border border-line bg-ground text-center space-y-2">
          <p className="font-semibold text-navy">Search Through Licensed Flight Partners</p>
          <p className="text-xs text-muted max-w-md mx-auto">
            Live partner search coming in Slice C3. Real airline schedules and transparent fare breakdowns without hidden fees.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
