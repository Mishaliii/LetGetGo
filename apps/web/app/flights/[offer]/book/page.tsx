import React from "react";
import { notFound } from "next/navigation";
import { getFlightProvider } from "@letgetgo/db";
import { getSignedInBookingPrefill } from "../../../../lib/account";
import { FlightBookClient } from "./book-client";

interface FlightBookPageProps {
  params: Promise<{
    offer: string;
  }>;
  searchParams: Promise<{
    pax?: string;
  }>;
}

export const dynamic = "force-dynamic";

export default async function FlightBookPage({
  params,
  searchParams
}: FlightBookPageProps) {
  const [{ offer: offerId }, sp] = await Promise.all([params, searchParams]);
  const pax = Math.min(9, Math.max(1, sp.pax ? parseInt(sp.pax, 10) || 1 : 1));

  let provider;
  try {
    provider = getFlightProvider();
  } catch {
    notFound();
  }

  if (!provider) {
    notFound();
  }

  const offer = await provider.getOffer(offerId, pax);

  if (!offer) {
    notFound();
  }

  const savedProfile = await getSignedInBookingPrefill();

  return <FlightBookClient offer={offer} pax={pax} savedProfile={savedProfile} />;
}
