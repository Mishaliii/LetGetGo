"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Button } from "@letgetgo/ui";
import type { HeroDestinationItem } from "../lib/catalogue";

interface HeroDestinationCrossfadeProps {
  destinations: HeroDestinationItem[];
}

export function HeroDestinationCrossfade({ destinations }: HeroDestinationCrossfadeProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  // If no published destinations exist in DB, show calm fallback marked with TODO(content)
  if (!destinations || destinations.length === 0) {
    return (
      <div className="relative w-full min-h-[75vh] flex flex-col justify-center px-4 sm:px-6 md:px-12 py-20 bg-paper text-ink border-b border-mist">
        <div className="max-w-[60ch] z-10">
          <span className="text-xs uppercase tracking-widest text-monsoon font-semibold mb-3 block">
            Kerala-First Travel Platform &bull; TODO(content): No published destinations yet
          </span>
          <h1 className="font-display text-fluid-3xl md:text-fluid-hero font-normal text-ink leading-[1.08] tracking-tight mb-6">
            Tell us the trip. We&apos;ll price the road.
          </h1>
          <p className="font-body text-fluid-base text-ink/80 leading-relaxed mb-8">
            Kerala, planned around your kind of trip. Verified ground transfers, upfront quotes in paise, and curated highland and coastal routes.
          </p>
          <Link href="/kerala">
            <Button variant="primary" className="bg-laterite hover:bg-laterite/90 text-paper px-8 py-3.5">
              Explore Kerala Roads
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const current = destinations[selectedIndex] || destinations[0];
  if (!current) {
    return null;
  }

  return (
    <div className="relative w-full min-h-[85vh] flex flex-col justify-between overflow-hidden bg-monsoon text-paper">
      {/* Full-bleed Photo Background Container with Crossfade */}
      <div className="absolute inset-0 z-0 overflow-hidden select-none">
        {destinations.map((d, idx) => (
          <div
            key={d.id}
            className={`absolute inset-0 bg-cover bg-center motion-safe:transition-opacity motion-safe:duration-700 ease-out ${
              idx === selectedIndex ? "opacity-35 scale-100" : "opacity-0 pointer-events-none"
            }`}
            style={{
              backgroundImage: d.heroImageUrl
                ? `url('${d.heroImageUrl}')`
                : "radial-gradient(ellipse at center, #1b4d3e 0%, #0a261d 100%)"
            }}
          >
            {/* Visual fallback marker if licensed photo is not yet uploaded */}
            {!d.heroImageUrl && (
              <div className="absolute top-4 right-4 bg-ink/70 text-mist text-[10px] uppercase tracking-widest px-2 py-1 rounded">
                TODO(content): Licensed photography pending upload for {d.name}
              </div>
            )}
          </div>
        ))}
        {/* Editorial Paper Tint Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/40 to-ink/30" />
      </div>

      {/* Hero Headline & Fixed-Price Upfront Line (One Idea Per Viewport) */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 md:px-12 pt-[clamp(80px,12vh,160px)] pb-12 flex flex-col justify-center flex-1">
        <div className="max-w-[62ch]">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-[11px] sm:text-xs uppercase tracking-widest text-mist font-semibold">
              Kerala-First Travel Platform
            </span>
            <span className="text-mist/40">/</span>
            <span className="font-malayalam text-xs text-mist/80">
              യാത്ര തുടങ്ങാം
            </span>
          </div>

          <h1 className="font-display text-fluid-3xl md:text-fluid-hero font-normal text-paper leading-[1.06] tracking-tight mb-4">
            Tell us the trip. We&apos;ll price the road.
          </h1>

          <p className="font-body text-fluid-base text-paper/85 leading-relaxed mb-6 max-w-[50ch]">
            Kerala, planned around your kind of trip. Upfront verified fares, driver allowances included, no surge pricing on high-range roads.
          </p>

          {/* Fixed-Price Line Read Dynamically from Database */}
          <div className="p-4 sm:p-5 bg-paper/10 backdrop-blur-sm border border-paper/20 rounded-sm mb-8 inline-block max-w-md">
            <span className="text-[10px] uppercase tracking-wider text-mist block mb-0.5">
              Verified Fixed Route Fare
            </span>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-xl sm:text-2xl font-medium text-paper">
                {current.routeTitle ? current.routeTitle : `${current.name} Verified Transfer`}
              </span>
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              {current.fromPriceInr !== null ? (
                <>
                  <span className="text-xs text-paper/70">From</span>
                  <span className="font-display text-2xl sm:text-3xl font-bold text-paper">
                    ₹{current.fromPriceInr.toLocaleString("en-IN")}
                  </span>
                  <span className="text-xs text-paper/70 font-medium">fixed total</span>
                </>
              ) : (
                <span className="text-xs text-mist/80 italic">
                  TODO(content): Transfer route pricing active review in progress
                </span>
              )}
            </div>
            <p className="text-[10px] text-paper/60 mt-1">
              Includes vehicle, fuel, driver allowance, and Kerala state permits.
            </p>
          </div>

          {/* Single Primary Action in Laterite #B8371F */}
          <div>
            <Link href={`/kerala/${current.slug}`}>
              <Button
                variant="primary"
                className="bg-laterite hover:bg-laterite/90 text-paper px-8 py-3.5 text-sm sm:text-base font-medium transition-transform active:scale-[0.98]"
              >
                {`Explore Road to ${current.name}`}
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Allowed Single Card Grid: At Most 3 Destination Selector Cards */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 md:px-12 pb-8">
        <div className="border-t border-paper/15 pt-6">
          <span className="text-[10px] uppercase tracking-widest text-mist/70 block mb-3 font-semibold">
            Select Destination to Crossfade Route &amp; Fares ({destinations.length} available)
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 max-w-3xl">
            {destinations.slice(0, 3).map((dest, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={dest.id}
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  className={`text-left p-3.5 sm:p-4 rounded-sm border text-sm transition-all focus:outline-none focus:ring-1 focus:ring-laterite ${
                    isSelected
                      ? "bg-paper text-ink border-paper shadow-md"
                      : "bg-paper/10 text-paper border-paper/20 hover:bg-paper/20"
                  }`}
                >
                  <div className="flex justify-between items-baseline mb-1">
                    <span className="font-display font-medium text-base">
                      {dest.name}
                    </span>
                    <span className={`text-[10px] uppercase tracking-wider ${isSelected ? "text-laterite font-semibold" : "text-mist"}`}>
                      {dest.district}
                    </span>
                  </div>

                  <p className={`text-xs line-clamp-1 ${isSelected ? "text-ink/70" : "text-paper/70"}`}>
                    {dest.tagline ?? "High-trust Kerala destination"}
                  </p>

                  <div className="mt-2 text-xs font-mono">
                    {dest.fromPriceInr !== null ? (
                      <span className={isSelected ? "text-laterite font-semibold" : "text-paper font-medium"}>
                        From ₹{dest.fromPriceInr.toLocaleString("en-IN")}
                      </span>
                    ) : (
                      <span className="text-[10px] opacity-60">Fare on request</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
