"use client";

import React, { useState } from "react";
import Link from "next/link";
import { PillButton } from "@letgetgo/ui";
import type { DestinationRow } from "../../lib/catalogue";
import { MapLibreOverview } from "../../components/maplibre-overview";

interface KeralaIndexClientProps {
  destinations: DestinationRow[];
}

export function KeralaIndexClient({ destinations }: KeralaIndexClientProps) {
  const [selectedSlug, setSelectedSlug] = useState<string>(destinations[0]?.slug || "munnar");

  if (!destinations || destinations.length === 0) {
    return (
      <div className="py-12 px-6 border border-line rounded-2xl bg-white text-center max-w-2xl mx-auto space-y-4 shadow-xs">
        <span className="text-xs uppercase tracking-widest text-muted font-semibold block">
          Destination Directory &bull; Sample — TODO(content)
        </span>
        <h3 className="text-2xl font-bold text-navy">
          No published destinations yet.
        </h3>
        <p className="text-sm text-ink/75 leading-relaxed max-w-md mx-auto">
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

  return (
    <div className="space-y-12">
      {/* Interactive MapLibre & Region Overview */}
      <div className="bg-white rounded-2xl border border-line p-6 md:p-8 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-5 max-w-[55ch]">
          <span className="text-xs uppercase tracking-widest text-muted font-semibold mb-2 block">
            Interactive Road Geometry
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-navy leading-tight mb-4">
            Select a region on the map to inspect road links and verified travel times.
          </h2>
          <p className="text-sm text-ink/80 leading-relaxed mb-6">
            Kerala stretches 580 kilometers along the Arabian Sea. From sea level lagoons in Alappuzha to 2,695-meter peaks in Idukki, transfers are priced upfront with real ghat road travel times.
          </p>

          <div className="flex flex-wrap gap-2">
            {destinations.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setSelectedSlug(d.slug)}
                className={`text-xs px-4 py-2 rounded-full border transition-colors font-medium ${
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

        <div className="lg:col-span-7 bg-ground rounded-xl p-2 border border-line overflow-hidden">
          <MapLibreOverview
            destinations={destinations}
            selectedSlug={selectedSlug}
            onSelectDestination={(slug) => setSelectedSlug(slug)}
          />
        </div>
      </div>

      {/* Regional Directory Cards */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between border-b border-line pb-4 gap-2">
          <h2 className="text-2xl font-bold text-navy">
            Pilot Destinations Directory
          </h2>
          <span className="text-xs text-muted font-mono font-medium">
            {destinations.length} Pilot Regions
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {destinations.map((d) => {
            const isSelected = d.slug === selectedSlug;
            return (
              <div
                key={d.id}
                className={`p-6 bg-white rounded-2xl border transition-all ${
                  isSelected
                    ? "border-navy shadow-md ring-2 ring-navy/20"
                    : "border-line hover:shadow-md"
                }`}
              >
                <div className="flex justify-between items-baseline mb-2">
                  <span className="text-[11px] uppercase tracking-widest text-muted font-semibold">
                    {d.district} District
                  </span>
                  <span className="text-[10px] font-mono text-muted uppercase">
                    Pilot
                  </span>
                </div>

                <h3 className="text-xl font-bold text-navy mb-2">
                  {d.name}
                </h3>

                <p className="text-xs text-ink/75 leading-relaxed line-clamp-3 mb-6">
                  {d.description ?? "Curated highland tea plantations, colonial harbor heritage, and backwaters."}
                </p>

                <div className="pt-4 border-t border-line flex items-center justify-between">
                  <Link
                    href={`/kerala/${d.slug}`}
                    className="text-xs font-semibold text-red hover:underline"
                  >
                    View Destination Guide &rarr;
                  </Link>
                  <button
                    type="button"
                    onClick={() => setSelectedSlug(d.slug)}
                    className="text-xs text-muted hover:text-navy font-medium"
                  >
                    Map Pin
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
