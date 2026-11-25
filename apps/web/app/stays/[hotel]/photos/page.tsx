import React from "react";
import { notFound } from "next/navigation";
import { getHotelProvider } from "@letgetgo/db";
import { PhotosClient } from "./photos-client";

interface PhotosPageProps {
  params: Promise<{ hotel: string }>;
}

export default async function PhotosPage({ params }: PhotosPageProps) {
  const { hotel: slug } = await params;

  const provider = getHotelProvider();
  if (!provider) {
    notFound();
  }

  const property = await provider.getPropertyBySlug(slug);
  if (!property) {
    notFound();
  }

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
            {provider.isDemo ? "Demo Photos (Sample - AGENTS.md §3b)" : "Catalogue Photos"}
          </span>
        </div>
      )}
      <PhotosClient property={property} />
    </>
  );
}
