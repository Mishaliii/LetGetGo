import React from "react";
import { Header, Footer, Badge } from "@letgetgo/ui";

interface TripsPageProps {
  searchParams: Promise<{
    destination?: string;
    people?: string;
  }>;
}

export default async function TripsPage({ searchParams }: TripsPageProps) {
  const params = await searchParams;
  const destination = params.destination ? params.destination.toUpperCase() : "KERALA";

  return (
    <div className="min-h-screen bg-white text-ink flex flex-col justify-between font-poppins">
      <Header variant="inner" />
      <main className="w-full flex-1 max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <div className="flex items-center gap-3">
          <Badge variant="navy">Trip Space</Badge>
          <span className="text-xs text-muted">Collaborative group planning</span>
        </div>
        <h1 className="text-3xl font-extrabold text-navy">
          Group Trip: {destination}
        </h1>
        <p className="text-muted text-sm">
          {params.people ? `${params.people} travelers` : "Group collaboration"} &bull; Shared notes, polls &amp; split billing
        </p>
        <div className="p-8 rounded-2xl border border-line bg-ground text-center space-y-2">
          <p className="font-semibold text-navy">Shared Trip Space</p>
          <p className="text-xs text-muted max-w-md mx-auto">
            Invite friends via WhatsApp to vote on dates, select stays, and coordinate road transfers.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
