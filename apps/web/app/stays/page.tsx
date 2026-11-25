import React from "react";
import { getHotelProvider } from "@letgetgo/db";
import { StaysClient } from "./stays-client";

export const dynamic = "force-dynamic";

interface StaysPageProps {
  searchParams: Promise<{
    destination?: string;
    checkin?: string;
    checkout?: string;
    guests?: string;
    rooms?: string;
    minPrice?: string;
    maxPrice?: string;
    propertyType?: string;
    amenities?: string;
    sort?: "price_asc" | "rating_desc" | "recommended";
  }>;
}

export default async function StaysPage({ searchParams }: StaysPageProps) {
  const params = await searchParams;

  const destination = params.destination || "all";
  const checkin = params.checkin;
  const checkout = params.checkout;
  const guests = params.guests ? parseInt(params.guests, 10) : 2;
  const rooms = params.rooms ? parseInt(params.rooms, 10) : 1;
  const minPrice = params.minPrice ? parseInt(params.minPrice, 10) : undefined;
  const maxPrice = params.maxPrice ? parseInt(params.maxPrice, 10) : undefined;
  const propertyTypes = params.propertyType
    ? params.propertyType.split(",").filter(Boolean)
    : undefined;
  const amenities = params.amenities
    ? params.amenities.split(",").filter(Boolean)
    : undefined;
  const sort = params.sort;

  const provider = getHotelProvider();

  let searchResult = null;
  if (provider) {
    searchResult = await provider.search({
      destination,
      checkin,
      checkout,
      guests,
      rooms,
      minPrice,
      maxPrice,
      propertyTypes,
      amenities,
      sort
    });
  }

  return (
    <>
      {process.env.NODE_ENV === "development" && (
        <div
          data-testid="data-source-indicator"
          className="bg-navy/95 text-white text-[11px] font-mono px-4 py-1.5 flex items-center justify-between border-b border-white/10"
        >
          <span>
            Provider: <strong>{provider ? provider.name : "None (Partner Fallback)"}</strong>
          </span>
          <span>
            {provider?.isDemo ? "Demo Mode (Sample Data - AGENTS.md §3b)" : "Real Partner Mode"}
          </span>
        </div>
      )}
      <StaysClient
        initialResult={searchResult}
        searchParams={{
          destination,
          checkin,
          checkout,
          guests,
          rooms,
          minPrice,
          maxPrice,
          propertyTypes,
          amenities,
          sort
        }}
      />
    </>
  );
}
