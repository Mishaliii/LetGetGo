import React from "react";
import Link from "next/link";
import { getFlightProvider } from "@letgetgo/db";
import { Header, CategoryPills, Footer, PillButton } from "@letgetgo/ui";
import { FlightsResultsClient } from "./results-client";
import { ContextualWhatsApp } from "../../../components/contextual-whatsapp";
import { Plane } from "lucide-react";

interface ResultsPageProps {
  searchParams: Promise<{
    from?: string;
    to?: string;
    date?: string;
    returnDate?: string;
    pax?: string;
    trip?: "oneway" | "roundtrip";
    stops?: string;
    airline?: string;
    sort?: "cheapest" | "fastest" | "earliest" | "reset";
    maxPrice?: string;
  }>;
}

export const dynamic = "force-dynamic";

export default async function FlightResultsPage({ searchParams }: ResultsPageProps) {
  const params = await searchParams;

  const from = (params.from || "DEL").toUpperCase();
  const to = (params.to || "COK").toUpperCase();
  const date =
    params.date ||
    (() => {
      const d = new Date();
      d.setDate(d.getDate() + 1);
      return d.toISOString().split("T")[0]!;
    })();
  const pax = Math.max(1, params.pax ? parseInt(params.pax, 10) : 1);
  const trip = params.trip === "roundtrip" ? "roundtrip" : "oneway";
  const stops = params.stops;
  const airline = params.airline;
  const sort = params.sort;
  const maxPrice = params.maxPrice ? parseInt(params.maxPrice, 10) : undefined;

  let provider;
  try {
    provider = getFlightProvider();
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return (
      <div className="min-h-screen bg-ground text-ink flex flex-col justify-between font-poppins">
        <Header variant="inner" activePath="/flights" />
        <CategoryPills activeCategory="flights" />
        <main className="max-w-2xl mx-auto p-8 my-12 bg-white rounded-2xl border border-line text-center space-y-4">
          <h1 className="text-xl font-bold text-red">Configuration Guard</h1>
          <p className="text-xs text-ink/80">{message}</p>
        </main>
        <Footer />
      </div>
    );
  }

  // If no provider is configured and demo mode is off, show "Search through our partner" state
  if (!provider) {
    return (
      <div className="min-h-screen bg-ground text-ink flex flex-col justify-between font-poppins">
        <Header variant="inner" activePath="/flights" />
        <CategoryPills activeCategory="flights" />

        <main className="max-w-3xl mx-auto px-4 py-16 text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-white border border-line flex items-center justify-center mx-auto text-navy shadow-xs">
            <Plane className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h1 className="text-3xl font-extrabold text-navy">
              Search Through Our Licensed Airline Partners
            </h1>
            <p className="text-sm text-ink/75 max-w-lg mx-auto">
              Real airline inventory for {from} to {to} is fulfilled through our verified partner networks.
            </p>
          </div>
          <div className="pt-2">
            <Link href="/flights">
              <PillButton variant="primary" size="md">
                Modify Flight Search
              </PillButton>
            </Link>
          </div>
        </main>

        <ContextualWhatsApp destinationName="Partner Flights Desk" />
        <Footer />
      </div>
    );
  }

  // Perform search via provider
  const result = await provider.search({
    origin: from,
    destination: to,
    date,
    returnDate: params.returnDate,
    passengers: pax,
    tripType: trip,
    stops,
    airline,
    sort,
    maxPrice
  });

  return (
    <FlightsResultsClient
      initialResult={result}
      searchParams={{
        from,
        to,
        date,
        pax,
        trip,
        stops,
        airline,
        sort,
        maxPrice
      }}
    />
  );
}
