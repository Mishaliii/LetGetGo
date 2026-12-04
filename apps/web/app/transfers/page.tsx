import React from "react";
import { Header, CategoryPills, Footer, Breadcrumb } from "@letgetgo/ui";
import { DemoBanner } from "../../components/demo-banner";
import { getTransfersSearch } from "../../lib/transfers";
import { TransfersClient } from "./transfers-client";
import { ContextualWhatsApp } from "../../components/contextual-whatsapp";

export const revalidate = 60;

interface TransfersPageProps {
  searchParams?: Promise<{
    origin?: string;
    destination?: string;
    date?: string;
    passengers?: string;
  }>;
}

export default async function TransfersPage({ searchParams }: TransfersPageProps) {
  const params = searchParams ? await searchParams : {};
  const origin = params.origin || "COK";
  const destination = params.destination || "MUNNAR";
  const passengers = params.passengers ? parseInt(params.passengers, 10) : 2;
  const date = params.date || new Date().toISOString().split("T")[0]!;

  const { searchResult, isDemo } = await getTransfersSearch(
    origin,
    destination,
    date,
    passengers
  );

  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between selection:bg-navy selection:text-white w-full overflow-x-hidden font-poppins">
      {/* Header matching site layout */}
      <Header variant="inner" />
      <CategoryPills activeCategory="cars" />
      {isDemo && <DemoBanner itemType="fares or availability" />}

      {/* Breadcrumb Navigation */}
      <div className="bg-white border-b border-line px-4 sm:px-6 md:px-12 py-2.5">
        <div className="max-w-7xl mx-auto">
          <Breadcrumb
            items={[
              { label: "Home", href: "/" },
              { label: "Kerala Transfers", href: "/transfers" },
              { label: `${searchResult.route?.originName || origin} to ${searchResult.route?.destinationName || destination}` }
            ]}
          />
        </div>
      </div>

      <main className="w-full flex-1 max-w-7xl mx-auto px-4 sm:px-6 md:px-12 py-8">
        <TransfersClient
          route={searchResult.route}
          offers={searchResult.offers}
          initialOrigin={origin}
          initialDestination={destination}
          initialPassengers={passengers}
          initialDate={date}
          isDemo={isDemo}
        />
      </main>

      <ContextualWhatsApp destinationName={`${searchResult.route?.originName || origin} to ${searchResult.route?.destinationName || destination} Transfer`} />
      <Footer />
    </div>
  );
}
