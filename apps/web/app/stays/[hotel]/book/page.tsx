import React from "react";
import { notFound } from "next/navigation";
import { getHotelProvider } from "@letgetgo/db";
import { getSignedInBookingPrefill } from "../../../../lib/account";
import { StayBookClient } from "./book-client";

interface BookPageProps {
  params: Promise<{ hotel: string }>;
  searchParams: Promise<{
    room?: string;
    checkin?: string;
    checkout?: string;
    guests?: string;
  }>;
}

export default async function StayBookPage({
  params,
  searchParams
}: BookPageProps) {
  const { hotel: slug } = await params;
  const { room: roomId, checkin, checkout, guests } = await searchParams;

  const provider = getHotelProvider();
  if (!provider) {
    notFound();
  }

  const property = await provider.getPropertyBySlug(slug);
  if (!property) {
    notFound();
  }

  const selectedRoom =
    property.rooms.find((r) => r.id === roomId) || property.rooms[0];
  if (!selectedRoom) {
    notFound();
  }

  const defaultCheckin = checkin || "2026-12-01";
  const defaultCheckout = checkout || "2026-12-03";
  const parsedGuests = guests ? parseInt(guests, 10) : 2;
  const savedProfile = await getSignedInBookingPrefill();

  return (
    <>
      {process.env.NODE_ENV === "development" && (
        <div
          data-testid="data-source-indicator"
          className="bg-navy/95 text-white text-[11px] font-mono px-4 py-1.5 flex items-center justify-between border-b border-white/10"
        >
          <span>
            Provider: <strong>{provider.name}</strong>
          </span>
          <span>
            {provider.isDemo ? "Demo Checkout (No Payment - AGENTS.md §3b)" : "Live Booking"}
          </span>
        </div>
      )}
      <StayBookClient
        property={property}
        room={selectedRoom}
        checkin={defaultCheckin}
        checkout={defaultCheckout}
        guests={parsedGuests}
        savedProfile={savedProfile}
      />
    </>
  );
}
