"use client";

import React, { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { PillButton } from "@letgetgo/ui";
import type { DestinationRow } from "../../lib/catalogue";

const MapLibreOverview = dynamic(
  () => import("../../components/maplibre-overview").then((m) => m.MapLibreOverview),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-80 sm:h-96 rounded-xl bg-ground/50 border border-line animate-pulse flex items-center justify-center">
        <span className="text-xs text-muted font-mono">Loading Map Overview...</span>
      </div>
    )
  }
);

interface KeralaMapSectionProps {
  destinations: DestinationRow[];
}

export function KeralaMapSection({ destinations }: KeralaMapSectionProps) {
  const [selectedSlug, setSelectedSlug] = useState<string>(destinations[0]?.slug || "munnar");
  const [mapLoaded, setMapLoaded] = useState(false);

  if (!destinations || destinations.length === 0) {
    return null;
  }

  const handleSelect = (slug: string) => {
    setSelectedSlug(slug);
    setMapLoaded(true);
  };

  return (
    <div className="bg-white rounded-2xl border border-line p-6 md:p-8 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
      <div className="lg:col-span-5 max-w-[55ch]">
        <span className="text-xs uppercase tracking-widest text-muted font-semibold mb-2 block font-mono">
          Interactive Road Geometry
        </span>
        <h2 className="text-2xl sm:text-3xl font-bold text-navy leading-tight mb-4">
          Select a region on the map to inspect road links and verified travel times.
        </h2>
        <p className="text-sm text-ink/80 leading-relaxed mb-6">
          Kerala stretches 580 kilometers along the Arabian Sea. From sea level lagoons in Alappuzha to 2,695-meter peaks in Idukki, transfers are priced upfront with real ghat road travel times.
        </p>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Select region for road geometry map">
          {destinations.map((d) => (
            <button
              key={d.id}
              type="button"
              aria-pressed={d.slug === selectedSlug}
              onClick={() => handleSelect(d.slug)}
              className={`text-xs px-4 py-2 rounded-full border transition-colors font-medium cursor-pointer ${
                d.slug === selectedSlug
                  ? "bg-navy text-white border-navy font-semibold shadow-xs"
                  : "bg-ground text-ink border-line hover:bg-white"
              }`}
            >
              {d.name}
            </button>
          ))}
        </div>
      </div>

      <div className="lg:col-span-7 bg-ground rounded-xl p-2 border border-line overflow-hidden min-h-[320px] flex items-center justify-center">
        {mapLoaded ? (
          <MapLibreOverview
            destinations={destinations}
            selectedSlug={selectedSlug}
            onSelectDestination={(slug) => setSelectedSlug(slug)}
          />
        ) : (
          <div className="w-full h-80 sm:h-96 rounded-xl bg-ground/80 border border-line flex flex-col items-center justify-center p-6 text-center space-y-3">
            <span className="text-xs uppercase tracking-widest text-navy/80 font-mono font-semibold">
              Vector Geometry &bull; MapLibre GL
            </span>
            <h3 className="text-lg font-bold text-navy">
              Interactive Road Geometry
            </h3>
            <p className="text-xs text-ink/80 max-w-sm">
              Explore verified road connections and ghat travel durations across Kerala&apos;s pilot regions.
            </p>
            <button
              type="button"
              onClick={() => setMapLoaded(true)}
              className="px-5 py-2.5 rounded-full bg-navy text-white text-xs font-semibold hover:bg-navy/90 shadow-xs cursor-pointer transition-all"
            >
              Load Interactive Map
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// Export KeralaIndexClient with empty state handling for directory and tests
export function KeralaIndexClient({ destinations }: KeralaMapSectionProps) {
  if (!destinations || destinations.length === 0) {
    return (
      <div className="py-12 px-6 border border-line rounded-2xl bg-white text-center max-w-2xl mx-auto space-y-4 shadow-xs">
        <span className="text-xs uppercase tracking-widest text-navy/80 font-mono font-semibold block">
          Destination Directory &bull; Sample — TODO(content)
        </span>
        <h3 className="text-2xl font-bold text-navy">
          No published destinations yet.
        </h3>
        <p className="text-sm text-ink/80 leading-relaxed max-w-md mx-auto">
          Our verified pilot destinations (Kochi, Munnar, Alappuzha) are currently being curated with fact-checked road travel times and municipal references.
        </p>
        <div className="pt-2">
          <Link href="/">
            <PillButton variant="primary" size="md">
              Explore Verified Transfers
            </PillButton>
          </Link>
        </div>
      </div>
    );
  }

  return <KeralaMapSection destinations={destinations} />;
}
