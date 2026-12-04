import React from "react";
import { getHotelProvider, normalizeStaySort, type StaySortOption } from "@letgetgo/db";
import { StaysClient } from "./stays-client";

export const dynamic = "force-dynamic";

interface StaysPageProps {
  searchParams: Promise<{
    destination?: string;
    location?: string;
    checkin?: string;
    checkout?: string;
    guests?: string;
    rooms?: string;
    minPrice?: string;
    maxPrice?: string;
    minRating?: string;
    propertyType?: string;
    amenities?: string;
    sort?: string;
  }>;
}

export default async function StaysPage({ searchParams }: StaysPageProps) {
  const params = await searchParams;

  const destination = params.destination || "all";
  const location = params.location || "";
  const checkin = params.checkin;
  const checkout = params.checkout;
  const guests = params.guests ? parseInt(params.guests, 10) || 2 : 2;
  const rooms = params.rooms ? parseInt(params.rooms, 10) || 1 : 1;
  const minPrice = params.minPrice ? parseInt(params.minPrice, 10) || undefined : undefined;
  const maxPrice = params.maxPrice ? parseInt(params.maxPrice, 10) || undefined : undefined;
  const minRating = params.minRating ? parseFloat(params.minRating) || 0 : 0;
  const propertyTypes = params.propertyType
    ? params.propertyType.split(",").map((s) => s.trim()).filter(Boolean)
    : undefined;
  const amenities = params.amenities
    ? params.amenities.split(",").map((s) => s.trim()).filter(Boolean)
    : undefined;
  const sort: StaySortOption = normalizeStaySort(params.sort);

  const provider = getHotelProvider();

  let searchResult = null;
  if (provider) {
    // Load base route/keyword properties so client-side replaceState filtering and Back restoration stay instant
    searchResult = await provider.search({
      destination,
      checkin,
      checkout,
      guests,
      rooms
    });
  }

  return (
    <StaysClient
      initialResult={searchResult}
      searchParams={{
        destination,
        location,
        checkin,
        checkout,
        guests,
        rooms,
        minPrice,
        maxPrice,
        minRating,
        propertyTypes,
        amenities,
        sort
      }}
    />
  );
}
