import React from "react";
import { notFound } from "next/navigation";
import { getFlightProvider } from "@letgetgo/db";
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

  return <FlightBookClient offer={offer} />;
}
