"use client";

import React from "react";
import type { FlightFareOption } from "@letgetgo/db";
import { Check, Shield, X } from "lucide-react";

export interface FlightBookingFareOptionsProps {
  fareOptions?: FlightFareOption[];
  selectedTier: FlightFareOption["tier"] | null;
  isDemo: boolean;
  onSelectTier: (tier: FlightFareOption["tier"]) => void;
}

export function FlightBookingFareOptions({
  fareOptions,
  selectedTier,
  isDemo,
  onSelectTier
}: FlightBookingFareOptionsProps) {
  if (!fareOptions || fareOptions.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Fare options"
      className="bg-white rounded-md border border-line shadow-xs overflow-hidden"
    >
      <div className="px-5 py-3 border-b border-line flex items-center gap-2">
        <Shield className="w-4 h-4 text-navy" aria-hidden="true" />
        <h2 className="text-base font-bold text-navy">
          Fare &amp; Support Options
        </h2>
      </div>

      <div className="p-4 sm:p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {fareOptions.map((opt) => {
            const isSelected = selectedTier === opt.tier;
            return (
              <div
                key={opt.tier}
                data-testid={`fare-option-${opt.tier}`}
                className={`rounded-md border p-4 flex flex-col justify-between gap-4 transition-colors ${
                  isSelected
                    ? "border-navy bg-ground/35"
                    : "border-line bg-white"
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-line">
                    <h3 className="text-sm font-bold text-navy capitalize">
                      {opt.title}
                    </h3>
                    {(isDemo || opt.isDemo) && (
                      <span className="text-[10px] font-mono bg-navy text-white px-1.5 py-0.5 rounded">
                        Sample
                      </span>
                    )}
                  </div>

                  <ul className="space-y-2 text-xs">
                    {opt.features.map((feat, idx) => (
                      <li
                        key={`${opt.tier}-feat-${idx}`}
                        className="flex items-start justify-between gap-2"
                      >
                        <span className="text-ink/85">{feat.label}</span>
                        <span className="shrink-0 font-medium text-navy">
                          {typeof feat.included === "boolean" ? (
                            feat.included ? (
                              <Check
                                className="w-4 h-4 text-navy"
                                aria-label="Included"
                              />
                            ) : (
                              <X
                                className="w-4 h-4 text-muted"
                                aria-label="Not included"
                              />
                            )
                          ) : (
                            feat.included
                          )}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {opt.termsNote && (
                    <p className="text-[11px] text-muted">{opt.termsNote}</p>
                  )}
                </div>

                <div className="pt-3 border-t border-line flex items-center justify-between gap-2">
                  <span className="text-sm font-bold font-mono text-navy">
                    {opt.priceDeltaInr === 0
                      ? "Included"
                      : `+₹${opt.priceDeltaInr.toLocaleString("en-IN")}`}
                  </span>
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onSelectTier(opt.tier)}
                    className={`rounded-full px-4 py-1.5 text-xs font-bold cursor-pointer transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue ${
                      isSelected
                        ? "bg-navy text-white"
                        : "bg-gradient-brand text-white hover:opacity-95"
                    }`}
                  >
                    {isSelected ? "Selected" : "Select"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
