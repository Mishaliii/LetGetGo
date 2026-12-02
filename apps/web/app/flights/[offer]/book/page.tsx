import React from "react";
import { notFound } from "next/navigation";
import { getFlightProvider } from "@letgetgo/db";
import { getSignedInBookingPrefill } from "../../../../lib/account";
import { FlightBookClient } from "./book-client";

interface FlightBookPageProps {
  params: Promise<{
    offer: string;
  }>;
}

export const dynamic = "force-dynamic";

export default async function FlightBookPage({ params }: FlightBookPageProps) {
  const { offer: offerId } = await params;

  let provider;
  try {
    provider = getFlightProvider();
  } catch {
    notFound();
  }

  if (!provider) {
    notFound();
  }

  const offer = await provider.getOffer(offerId);

  if (!offer) {
    notFound();
  }

  const savedProfile = await getSignedInBookingPrefill();

  return <FlightBookClient offer={offer} savedProfile={savedProfile} />;
}
