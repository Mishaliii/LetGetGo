"use client";

import React, { useState } from "react";
import {
  Navigation,
  Footer,
  Button,
  Input,
  Select,
  ValidationError,
  EditorialRow,
  HairlineDivider,
  WhatsAppButton
} from "@letgetgo/ui";

export default function DesignFoundationShowcasePage() {
  const [flightNumber, setFlightNumber] = useState("");
  const [showError, setShowError] = useState(true);

  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col justify-between selection:bg-mist selection:text-ink w-full overflow-x-hidden">
      {/* Top Navigation */}
      <Navigation
        brandName="LetGetGo"
        action={
          <WhatsAppButton
            options={{
              phoneNumber: "+919400000000",
              message: "Hello LetGetGo team, I would like to plan a Kerala journey."
            }}
            variant="outline"
            size="sm"
            label={<span className="hidden sm:inline">Chat with Local Desk</span>}
          />
        }
      />

      <main className="w-full overflow-x-hidden">
        {/* ==================================================================
            Section 1: Hero / Brand Feel
            One idea: Room to breathe, oversized serif headline, single primary Laterite action.
            Layout: Wide left-aligned column with >25% open width on the right.
           ================================================================== */}
        <section className="px-4 sm:px-6 md:px-12 py-[var(--section-padding-mobile)] md:py-[var(--section-padding-desktop)] max-w-6xl mx-auto w-full">
          <div className="max-w-[60ch]">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <span className="text-[11px] sm:text-xs uppercase tracking-wider sm:tracking-widest text-monsoon font-semibold">
                Kerala-First Travel Platform
              </span>
              <span className="text-mist">/</span>
              <span className="font-malayalam text-xs text-ink/60">
                യാത്ര തുടങ്ങാം
              </span>
            </div>

            <h1 className="font-display text-fluid-3xl md:text-fluid-hero font-normal text-ink leading-[1.08] tracking-tight mb-6 break-words">
              Travel like an old friend lives here.
            </h1>

            <p className="font-body text-fluid-base text-ink/80 leading-relaxed mb-8">
              Verified fixed-price transfers, curated stays, and high-trust group journeys across Kerala. No hidden fees, no surge pricing, and no generic algorithms.
            </p>

            {/* The single primary action on this screen — Laterite #B8371F */}
            <div className="flex items-center gap-4">
              <Button variant="primary" size="lg" className="w-full sm:w-auto">
                Explore Verified Transfers
              </Button>
            </div>
          </div>
        </section>

        {/* ==================================================================
            Section 2: Editorial Rows Architecture (Anti-Bento / Anti-Box)
            One idea: High-density data structured cleanly with whitespace and hairline rules.
            Layout: 2-column asymmetric layout (editorial left column, rows on right).
           ================================================================== */}
        <section className="bg-paper border-t border-mist px-4 sm:px-6 md:px-12 py-[var(--section-padding-mobile)] md:py-[var(--section-padding-desktop)] w-full">
          <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-16">
            <div className="md:col-span-4">
              <span className="text-[11px] sm:text-xs uppercase tracking-wider sm:tracking-widest text-monsoon font-semibold block mb-2">
                Guaranteed Routes
              </span>
              <h2 className="font-display text-fluid-2xl font-normal text-ink leading-tight mb-4 break-words">
                Fixed-price ground transfers.
              </h2>
              <p className="font-body text-fluid-sm text-ink/75 leading-relaxed max-w-[45ch]">
                Every route includes toll fees, parking, air-conditioning, and a verified driver with minimum five years local mountain driving experience.
              </p>
              <div className="mt-4 text-[11px] text-ink/50 italic">
                {/* TODO(content): Live fare database integration in Slice 3 */}
                TODO(content): Fares and vehicle availability read from database in Slice 3.
              </div>
            </div>

            <div className="md:col-span-8">
              <EditorialRow
                number={1}
                title="Cochin Airport (COK) to Munnar"
                subtitle="130 km via Neriamangalam Forest Pass · Approx 4h 15m · AC Sedan or Innova"
                action={
                  <Button variant="outline" size="sm" className="w-full sm:w-auto">
                    View Route Details
                  </Button>
                }
              />

              <EditorialRow
                number={2}
                title="Cochin Airport (COK) to Alleppey"
                subtitle="85 km via National Highway 66 · Approx 2h 10m · Houseboat Jetty Drop"
                action={
                  <Button variant="outline" size="sm" className="w-full sm:w-auto">
                    View Route Details
                  </Button>
                }
              />

              <EditorialRow
                number={3}
                title="Calicut Airport (CCJ) to Wayanad"
                subtitle="98 km via Thamarassery Churam Ghats · Approx 3h 00m · Mountain Certified"
                action={
                  <Button variant="outline" size="sm" className="w-full sm:w-auto">
                    View Route Details
                  </Button>
                }
              />
            </div>
          </div>
        </section>

        {/* ==================================================================
            Section 3: Form Controls & Validation Primitives
            One idea: Restrained, accessible form inputs with clear error messaging.
            Layout: Centered column with deliberate margins and calm typography.
           ================================================================== */}
        <section className="border-t border-mist px-4 sm:px-6 md:px-12 py-[var(--section-padding-mobile)] md:py-[var(--section-padding-desktop)] w-full">
          <div className="max-w-xl mx-auto w-full">
            <span className="text-[11px] sm:text-xs uppercase tracking-wider sm:tracking-widest text-monsoon font-semibold block text-center mb-2">
              Booking Foundation
            </span>
            <h2 className="font-display text-fluid-2xl font-normal text-ink text-center mb-3">
              Driver Coordination Form
            </h2>
            <p className="font-body text-fluid-sm text-ink/70 text-center mb-8 max-w-[50ch] mx-auto">
              Sample form primitives illustrating restyled inputs, focus rings, and accessible Laterite error feedback.
            </p>

            <form
              className="space-y-5"
              onSubmit={(e) => {
                e.preventDefault();
                setShowError(!showError);
              }}
            >
              <div>
                <label className="block text-xs font-medium text-ink/80 mb-1.5 uppercase tracking-wider">
                  Pick-up Location
                </label>
                <Input
                  defaultValue="Cochin International Airport (COK), Terminal 3"
                  placeholder="Enter airport, station, or hotel"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-ink/80 mb-1.5 uppercase tracking-wider">
                  Vehicle Requirement
                </label>
                <Select defaultValue="innova">
                  <option value="sedan">Sedan (Dzire / Etios) — Max 3 Guests + 3 Bags</option>
                  <option value="innova">Innova Crysta — Max 6 Guests + 5 Bags</option>
                  <option value="tempo">Tempo Traveller — Max 12 Guests + 12 Bags</option>
                </Select>
              </div>

              <div>
                <label className="block text-xs font-medium text-ink/80 mb-1.5 uppercase tracking-wider">
                  Arrival Flight Number
                </label>
                <Input
                  value={flightNumber}
                  onChange={(e) => {
                    setFlightNumber(e.target.value);
                    if (e.target.value.length > 2) setShowError(false);
                  }}
                  hasError={showError}
                  placeholder="e.g. AI-512 or 6E-204"
                />
                {showError ? (
                  <ValidationError message="Please provide your arrival flight code so your verified driver can track terminal delays." />
                ) : null}
              </div>

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowError(!showError)}
                  className="w-full sm:w-auto"
                >
                  {showError ? "Dismiss Validation Error" : "Simulate Validation Error"}
                </Button>

                <Button type="submit" variant="secondary" size="md" className="w-full sm:w-auto">
                  Confirm Reservation Step
                </Button>
              </div>
            </form>
          </div>
        </section>

        {/* ==================================================================
            Section 4: Contextual WhatsApp Link Helper
            One idea: Direct human assistance via WhatsApp with context prefilled.
            Layout: Full-width editorial band with hairline borders.
           ================================================================== */}
        <section className="bg-paper border-t border-mist px-4 sm:px-6 md:px-12 py-[var(--section-padding-mobile)] md:py-[var(--section-padding-desktop)] w-full">
          <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-baseline justify-between gap-6">
            <div className="max-w-[55ch]">
              <span className="text-[11px] sm:text-xs uppercase tracking-wider sm:tracking-widest text-monsoon font-semibold block mb-2">
                Need Help Planning?
              </span>
              <h2 className="font-display text-fluid-2xl font-normal text-ink mb-3">
                Talk to our Cochin dispatch desk.
              </h2>
              <p className="font-body text-fluid-sm text-ink/80 leading-relaxed">
                Connect directly with our local operations team via WhatsApp for custom multi-day circuits, houseboat moorings, or group minibus arrangements.
              </p>
            </div>

            <div className="self-start md:self-center flex-shrink-0 w-full md:w-auto">
              <WhatsAppButton
                options={{
                  phoneNumber: "+919400000000",
                  message: "Hello LetGetGo, I need advice on planning a 5-day Kerala itinerary."
                }}
                variant="secondary"
                size="lg"
                label="Message Dispatch on WhatsApp"
                className="w-full md:w-auto"
              />
            </div>
          </div>
        </section>

        <HairlineDivider />
      </main>

      {/* Global Editorial Footer */}
      <Footer />
    </div>
  );
}
