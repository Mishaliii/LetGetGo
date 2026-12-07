import React from "react";
import { notFound } from "next/navigation";
import {
  addDaysToIsoDate,
  getHotelProvider,
  getKolkataTodayIsoDate
} from "@letgetgo/db";
import { RecentViewItem } from "../../../components/recent-view-tracker";
import { getStayNearbyLandmarks } from "../../../lib/stays-detail";
import { HotelDetailClient } from "./hotel-client";

interface HotelDetailPageProps {
  params: Promise<{ hotel: string }>;
  searchParams: Promise<{
    checkin?: string;
    checkout?: string;
    guests?: string;
    tab?: string;
  }>;
}

export default async function HotelDetailPage({
  params,
  searchParams
}: HotelDetailPageProps) {
  const { hotel: slug } = await params;
  const { checkin, checkout, guests, tab } = await searchParams;

  const provider = getHotelProvider();
  if (!provider) {
    notFound();
  }

  const property = await provider.getPropertyBySlug(slug, {
    checkin,
    checkout,
    guests: guests ? parseInt(guests, 10) : 2
  });

  if (!property) {
    notFound();
  }

  const todayIst = getKolkataTodayIsoDate();
  const safeCheckin =
    checkin && /^\d{4}-\d{2}-\d{2}$/.test(checkin) && checkin >= todayIst
      ? checkin
      : addDaysToIsoDate(todayIst, 1);
  const safeCheckout =
    checkout && /^\d{4}-\d{2}-\d{2}$/.test(checkout) && checkout > safeCheckin
      ? checkout
      : addDaysToIsoDate(safeCheckin, 2);

  const [destinationSearch, nearbyLandmarks] = await Promise.all([
    provider.search({ destination: property.destination }),
    getStayNearbyLandmarks(property)
  ]);

  const parsedGuests = Math.max(1, guests ? parseInt(guests, 10) || 2 : 2);

  return (
    <>
      <RecentViewItem
        href={`/stays/${property.slug}`}
        title={property.name}
        subtitle={`${property.area}, ${property.destination}`}
        imageUrl={property.heroImage}
      />
      {process.env.NODE_ENV === "development" && (
        <div
          data-testid="data-source-indicator"
          className="bg-navy/95 text-white text-[11px] font-mono px-4 py-1.5 flex items-center justify-between border-b border-white/10"
        >
          <span>
            Provider: <strong>{provider.name}</strong>
          </span>
          <span>
            {provider.isDemo ? "Demo Property (Sample - AGENTS.md §3b)" : "Catalogue Property"}
          </span>
        </div>
      )}
      <HotelDetailClient
        property={property}
        checkin={safeCheckin}
        checkout={safeCheckout}
        guests={parsedGuests}
        destinationPropertyCount={destinationSearch.totalResults}
        nearbyLandmarks={nearbyLandmarks}
        initialTab={tab}
      />
    </>
  );
}
