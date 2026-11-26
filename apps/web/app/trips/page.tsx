import React from "react";
import Link from "next/link";
import { Header, Footer, Badge } from "@letgetgo/ui";
import { ArrowRight, Plus } from "lucide-react";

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
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between font-poppins">
      <Header variant="inner" />
      <main className="w-full flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-8">
        <div className="flex items-center gap-3">
          <Badge variant="navy">Trip Space</Badge>
          <span className="text-xs text-muted font-medium">Collaborative Group Hub</span>
        </div>

        <div className="space-y-3">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-navy">
            Group Trip Space: {destination}
          </h1>
          <p className="text-sm text-muted max-w-2xl leading-relaxed">
            Coordinate multi-day Kerala itineraries with friends, vote on stays via group polls, link fixed-price verified road transfers, and manage shared expenses.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-line p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-navy">Ready to plan your group adventure?</h2>
              <p className="text-xs text-muted">
                Create a dedicated Trip Space in under a minute with custom duration and corridor stops.
              </p>
            </div>

            <Link
              href={`/trip/new?title=${encodeURIComponent(`Kerala Group Adventure - ${destination}`)}&duration=5`}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-navy hover:bg-navy/90 text-white text-xs font-semibold shadow-xs transition-colors shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Create Group Trip Space</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-line">
            <Link
              href="/trip/demo-kerala-corridor-trip"
              className="p-4 rounded-xl border border-line bg-ground hover:border-navy/40 transition-colors space-y-2 group"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-navy group-hover:underline">Explore Sample Group Trip</span>
                <ArrowRight className="w-3.5 h-3.5 text-navy group-hover:translate-x-0.5 transition-transform" />
              </div>
              <p className="text-[11px] text-muted leading-relaxed">
                Central Kerala Corridor (Kochi - Munnar - Alappuzha) with sample itinerary stops, group polls, and verified transfer booking.
              </p>
            </Link>

            <Link
              href="/plan"
              className="p-4 rounded-xl border border-line bg-ground hover:border-navy/40 transition-colors space-y-2 group"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-navy group-hover:underline">Plan with AI First</span>
                <ArrowRight className="w-3.5 h-3.5 text-navy group-hover:translate-x-0.5 transition-transform" />
              </div>
              <p className="text-[11px] text-muted leading-relaxed">
                Generate a custom Kerala itinerary using our grounded AI planner, then save directly into a collaborative group space.
              </p>
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
