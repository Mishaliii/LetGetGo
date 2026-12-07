import React from "react";
import Link from "next/link";
import {
  getFlightProvider,
  getKolkataTomorrowIsoDate,
  parseDepartureWindowParam,
  normalizeFlightSort,
  SAMPLE_PACKAGE_CARDS,
  type DepartureTimeWindow,
  type CanonicalFlightSort
} from "@letgetgo/db";
import { Header, CategoryPills, Footer, PillButton } from "@letgetgo/ui";
import { getPublishedDestinations } from "./catalogue";
import { DemoBanner } from "../components/demo-banner";
import { ContextualWhatsApp } from "../components/contextual-whatsapp";
import { FlightSearchBand } from "../components/flight-search-band";
import { FlightsGuideSections } from "../components/flights-guide-sections";
import { FlightsResultsClient } from "../app/flights/results/results-client";
import { Plane, AlertCircle } from "lucide-react";

export interface RawFlightSearchParams {
  from?: string;
  origin?: string;
  to?: string;
  destination?: string;
  date?: string;
  returnDate?: string;
  pax?: string;
  passengers?: string;
  trip?: string;
  stops?: string;
  airline?: string;
  sort?: string;
  maxPrice?: string;
  dep?: string;
}

export function hasExplicitFlightSearchParams(params: RawFlightSearchParams): boolean {
  return Boolean(
    params.from ||
      params.origin ||
      params.to ||
      params.destination ||
      params.date ||
      params.returnDate ||
      params.stops ||
      params.airline ||
      params.maxPrice ||
      params.dep ||
      params.sort
  );
}

  // Legacy default tomorrow helper superseded by getKolkataTomorrowIsoDate
  const getTomorrowIsoDate = getKolkataTomorrowIsoDate;
  void getTomorrowIsoDate;

export async function renderFlightsShellPage(
  params: RawFlightSearchParams,
  options: { showGateways?: boolean; mode?: "search" | "results" } = {}
) {
  const from = (params.from || params.origin || "DEL").toUpperCase();
  const to = (params.to || params.destination || "COK").toUpperCase();
  const date = params.date || getKolkataTomorrowIsoDate();
  const returnDate = params.returnDate || "";
  const rawPax = params.pax || params.passengers;
  const pax = Math.min(9, Math.max(1, rawPax ? parseInt(rawPax, 10) || 1 : 1));
  const trip: "oneway" | "roundtrip" =
    params.trip === "roundtrip" ? "roundtrip" : "oneway";

  const stops = params.stops;
  const airline = params.airline;
  const sort: CanonicalFlightSort | undefined =
    params.sort && params.sort !== "reset"
      ? normalizeFlightSort(params.sort)
      : undefined;
  const maxPrice = params.maxPrice ? parseInt(params.maxPrice, 10) || undefined : undefined;
  const parsedDep = parseDepartureWindowParam(params.dep);
  const dep: DepartureTimeWindow | undefined = parsedDep === "all" ? undefined : parsedDep;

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
          <div className="w-12 h-12 rounded-full bg-red/10 text-red flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-bold text-red">Flight Provider Configuration Required</h1>
          <p className="text-xs text-ink/80">{message}</p>
        </main>
        <Footer />
      </div>
    );
  }

  // Legacy Slice D3 `/flights` search + Kerala guide landing page
  if (options.mode === "search") {
    const destinations = await getPublishedDestinations();
    const isDemo = Boolean(provider?.isDemo);

    return (
      <div className="min-h-screen bg-white text-ink flex flex-col justify-between selection:bg-navy selection:text-white w-full overflow-x-hidden font-poppins">
        <Header variant="inner" activePath="/flights" />
        <CategoryPills activeCategory="flights" />
        {isDemo && <DemoBanner itemType="flight fares or seat availability" />}

        <main className="w-full flex-1">
          <FlightSearchBand
            initialOrigin={from}
            initialDestination={to}
            initialDate={date}
            initialReturnDate={returnDate}
            initialPax={pax}
            initialTripType={trip}
            targetPath="/flights/results"
            headingAs="h1"
          />

          {!provider && (
            <section className="max-w-4xl mx-auto px-4 pt-8 text-center">
              <div className="bg-ground/60 border border-line rounded-2xl p-6 space-y-2">
                <h2 className="text-base font-bold text-navy">
                  Search Through Our Airline Partners
                </h2>
                <p className="text-xs text-muted max-w-lg mx-auto">
                  Live airline fares are connected through licensed partner feeds. Browse our Kerala destination guide and airport gateways below.
                </p>
              </div>
            </section>
          )}

          <FlightsGuideSections
            destinations={destinations}
            samplePackages={isDemo ? SAMPLE_PACKAGE_CARDS : []}
            defaultDate={date}
            showDemoSamplePackages={isDemo}
          />
        </main>

        <ContextualWhatsApp destinationName="Flights Desk" />
        <Footer />
      </div>
    );
  }

  if (!provider) {
    return (
      <div className="min-h-screen bg-ground text-ink flex flex-col justify-between font-poppins">
        <Header variant="inner" activePath="/flights" />
        <CategoryPills activeCategory="flights" />

        <main className="w-full flex-1">
          <FlightSearchBand
            initialOrigin={from}
            initialDestination={to}
            initialDate={date}
            initialReturnDate={returnDate}
            initialPax={pax}
            initialTripType={trip}
            headingAs="h2"
          />

          <section className="max-w-3xl mx-auto px-4 py-16 text-center space-y-6">
            <div className="w-16 h-16 rounded-full bg-white border border-line flex items-center justify-center mx-auto text-navy shadow-xs">
              <Plane className="w-8 h-8" aria-hidden="true" />
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl sm:text-3xl font-bold text-navy">
                Search Through Our Airline Partners
              </h1>
              <p className="text-sm text-ink/75 max-w-lg mx-auto">
                Live airline inventory for {from} to {to} is served through licensed partner feeds. No sample fares are shown outside demo mode.
              </p>
            </div>
            <div className="pt-2">
              <Link href="/transfers">
                <PillButton variant="outline" size="md">
                  Browse Fixed-Price Transfers
                </PillButton>
              </Link>
            </div>
          </section>
        </main>

        <ContextualWhatsApp destinationName="Flights Desk" />
        <Footer />
      </div>
    );
  }

  try {
    // Load base route offers so client-side filter replaceState updates are instant and reversible
    const result = await provider.search({
      origin: from,
      destination: to,
      date,
      returnDate: returnDate || undefined,
      passengers: pax,
      tripType: trip
    });

    return (
      <FlightsResultsClient
        initialResult={result}
        searchParams={{
          from,
          to,
          date,
          returnDate: returnDate || undefined,
          pax,
          trip,
          stops,
          airline,
          sort,
          maxPrice,
          dep
        }}
        showGateways={options.showGateways}
      />
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Could not load flight schedules.";
    return (
      <div className="min-h-screen bg-ground text-ink flex flex-col justify-between font-poppins">
        <Header variant="inner" activePath="/flights" />
        <CategoryPills activeCategory="flights" />
        <main className="max-w-2xl mx-auto p-8 my-12 bg-white rounded-2xl border border-line text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-red/10 text-red flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-bold text-navy">Unable to Load Flight Results</h1>
          <p className="text-xs text-muted">{message}</p>
          <div>
            <Link href="/flights">
              <PillButton variant="outline" size="sm">
                Reset Search
              </PillButton>
            </Link>
          </div>
        </main>
        <ContextualWhatsApp destinationName="Flights Desk" />
        <Footer />
      </div>
    );
  }
}
