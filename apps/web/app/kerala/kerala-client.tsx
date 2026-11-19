"use client";

import React, { useState } from "react";
import Link from "next/link";
import type { DestinationRow } from "../../lib/catalogue";
import { MapLibreOverview } from "../../components/maplibre-overview";

interface KeralaIndexClientProps {
  destinations: DestinationRow[];
}

export function KeralaIndexClient({ destinations }: KeralaIndexClientProps) {
  const [selectedSlug, setSelectedSlug] = useState<string>(destinations[0]?.slug || "munnar");

  if (!destinations || destinations.length === 0) {
    return (
      <div className="py-16 px-6 border border-mist rounded-sm bg-mist/10 text-center max-w-2xl mx-auto space-y-4">
        <span className="text-xs uppercase tracking-widest text-monsoon font-semibold block">
          Destination Directory &bull; TODO(content)
        </span>
        <h3 className="font-display text-2xl text-ink font-normal">
          No published destinations yet.
        </h3>
        <p className="font-body text-sm text-ink/70 leading-relaxed max-w-md mx-auto">
          Our verified pilot destinations (Kochi, Munnar, Alappuzha) are currently being curated with fact-checked road travel times and municipal references.
        </p>
        <div className="pt-2">
          <Link
            href="/"
            className="inline-block bg-laterite hover:bg-laterite/90 text-paper text-xs uppercase tracking-wider font-semibold px-6 py-3 rounded-sm transition-colors"
          >
            Explore Verified Transfers
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-16">
      {/* Interactive MapLibre & Region Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        <div className="lg:col-span-5 max-w-[55ch]">
          <span className="text-[11px] uppercase tracking-widest text-monsoon font-semibold mb-2 block">
            Interactive Road Geometry
          </span>
          <h2 className="font-display text-2xl sm:text-3xl text-ink font-normal leading-tight mb-4">
            Select a region on the map to inspect road links and verified travel times.
          </h2>
          <p className="font-body text-sm text-ink/80 leading-relaxed mb-6">
            Kerala stretches 580 kilometers along the Arabian Sea. From sea level lagoons in Alappuzha to 2,695-meter peaks in Idukki, transfers are priced upfront with real ghat road travel times.
          </p>

          <div className="flex flex-wrap gap-2">
            {destinations.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setSelectedSlug(d.slug)}
                className={`text-xs px-3 py-1.5 rounded-sm border transition-colors ${
                  d.slug === selectedSlug
                    ? "bg-monsoon text-paper border-monsoon font-semibold"
                    : "bg-paper text-ink border-mist hover:bg-mist/40"
                }`}
              >
                {d.name}
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7">
          <MapLibreOverview
            destinations={destinations}
            selectedSlug={selectedSlug}
            onSelectDestination={(slug) => setSelectedSlug(slug)}
          />
        </div>
      </div>

      {/* Regional Directory Cards (Max 3 visible per viewport) */}
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between border-b border-mist pb-4 gap-2">
          <h2 className="font-display text-2xl text-ink font-normal">
            Pilot Destinations Directory
          </h2>
          <span className="text-xs text-ink/60 font-mono">
            {destinations.length} Published Regions
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {destinations.map((d) => {
            const isSelected = d.slug === selectedSlug;
            return (
              <div
                key={d.id}
                className={`p-6 bg-paper rounded-sm border transition-all ${
                  isSelected
                    ? "border-monsoon shadow-md ring-1 ring-monsoon/30"
                    : "border-mist hover:border-ink/30"
                }`}
              >
                <div className="flex justify-between items-baseline mb-2">
                  <span className="text-[10px] uppercase tracking-widest text-monsoon font-semibold">
                    {d.district} District
                  </span>
                  <span className="text-[10px] font-mono text-ink/50 uppercase">
                    Published
                  </span>
                </div>

                <h3 className="font-display text-2xl text-ink font-medium mb-2">
                  {d.name}
                </h3>

                <p className="font-body text-xs text-ink/75 leading-relaxed line-clamp-3 mb-6">
                  {d.description ?? "Curated highland tea plantations, colonial harbor heritage, and backwaters."}
                </p>

                <div className="pt-4 border-t border-mist/60 flex items-center justify-between">
                  <Link
                    href={`/kerala/${d.slug}`}
                    className="text-xs font-semibold text-laterite hover:underline"
                  >
                    View Destination Guide &rarr;
                  </Link>
                  <button
                    type="button"
                    onClick={() => setSelectedSlug(d.slug)}
                    className="text-[11px] text-ink/50 hover:text-ink font-mono"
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
