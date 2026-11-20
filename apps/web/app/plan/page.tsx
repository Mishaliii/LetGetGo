import React from "react";
import { Header, Footer, Badge } from "@letgetgo/ui";

interface PlanPageProps {
  searchParams: Promise<{
    destination?: string;
    start?: string;
  }>;
}

export default async function PlanPage({ searchParams }: PlanPageProps) {
  const params = await searchParams;
  const destination = params.destination ? params.destination.toUpperCase() : "KERALA";

  return (
    <div className="min-h-screen bg-white text-ink flex flex-col justify-between font-poppins">
      <Header variant="inner" />
      <main className="w-full flex-1 max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <div className="flex items-center gap-3">
          <Badge variant="navy">Itinerary Planner</Badge>
          <span className="text-xs text-muted">AI-crafted Kerala itineraries</span>
        </div>
        <h1 className="text-3xl font-extrabold text-navy">
          Custom Route: {destination}
        </h1>
        <div className="p-8 rounded-2xl border border-line bg-ground text-center space-y-2">
          <p className="font-semibold text-navy">Day-wise Kerala Route Builder</p>
          <p className="text-xs text-muted max-w-md mx-auto">
            AI planner with verified stops, Ghat road driving times, and curated local stays.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
