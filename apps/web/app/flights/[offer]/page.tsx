import React from "react";
import { notFound } from "next/navigation";
import { getFlightProvider } from "@letgetgo/db";
import { FlightOfferClient } from "./offer-client";

interface FlightOfferPageProps {
  params: Promise<{
    offer: string;
  }>;
}

export const dynamic = "force-dynamic";

export default async function FlightOfferPage({ params }: FlightOfferPageProps) {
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

  return <FlightOfferClient offer={offer} />;
}
