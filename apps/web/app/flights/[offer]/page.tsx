import React from "react";
import { notFound } from "next/navigation";
import { getFlightProvider } from "@letgetgo/db";
import { FlightOfferClient } from "./offer-client";

interface FlightOfferPageProps {
  params: Promise<{
    offer: string;
  }>;
  searchParams: Promise<{
    pax?: string;
  }>;
}

export const dynamic = "force-dynamic";

export default async function FlightOfferPage({
  params,
  searchParams
}: FlightOfferPageProps) {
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

  return <FlightOfferClient offer={offer} pax={pax} />;
}
