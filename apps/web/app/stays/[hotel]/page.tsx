import React from "react";
import { notFound } from "next/navigation";
import { getHotelProvider } from "@letgetgo/db";
import { RecentViewItem } from "../../../components/recent-view-tracker";
import { HotelDetailClient } from "./hotel-client";

interface HotelDetailPageProps {
  params: Promise<{ hotel: string }>;
  searchParams: Promise<{
    checkin?: string;
    checkout?: string;
    guests?: string;
  }>;
}

export default async function HotelDetailPage({
  params,
  searchParams
}: HotelDetailPageProps) {
  const { hotel: slug } = await params;
  const { checkin, checkout, guests } = await searchParams;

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
        checkin={checkin}
        checkout={checkout}
        guests={guests ? parseInt(guests, 10) : 2}
      />
    </>
  );
}
