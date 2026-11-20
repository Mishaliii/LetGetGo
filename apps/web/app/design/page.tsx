"use client";

import React, { useState } from "react";
import {
  Header,
  CategoryPills,
  PillButton,
  OutlinedPill,
  GradientBand,
  SearchFieldRow,
  FilterSidebarGroup,
  ResultCard,
  TabRow,
  FareSummaryPanel,
  FormInput,
  Badge,
  Breadcrumb,
  Footer
} from "@letgetgo/ui";
import { Mail, Lock, User } from "lucide-react";

export default function DesignPage() {
  const [activeTab, setActiveTab] = useState("tab-details");
  const [activeCat, setActiveCat] = useState("flights");
  const [rangeValue, setRangeValue] = useState(15000);
  const [filterOptions, setFilterOptions] = useState([
    { id: "non-stop", label: "Non-stop", count: 4, checked: true },
    { id: "1-stop", label: "1 Stop", count: 12, checked: false },
    { id: "2-plus", label: "2+ Stops", count: 2, checked: false }
  ]);

  const toggleFilter = (id: string) => {
    setFilterOptions((prev) =>
      prev.map((opt) => (opt.id === id ? { ...opt, checked: !opt.checked } : opt))
    );
  };

  return (
    <div className="min-h-screen bg-white text-ink flex flex-col justify-between selection:bg-navy selection:text-white">
      {/* Visual Header Showcase */}
      <div>
        <div className="bg-navy text-white text-xs py-1.5 px-4 text-center font-mono">
          LetGetGo Design System Foundation & Component Showcase (Noindex / Internal Reference)
        </div>

        {/* 1. Header: Inner Variant */}
        <section className="border-b border-line">
          <div className="p-3 bg-ground/50 border-b border-line text-xs font-mono font-semibold text-ink">
            1. Header (Variant: &quot;inner&quot; - Sticky Navbar with Search Pill &amp; Login Pill)
          </div>
          <Header
            variant="inner"
            onSearchSubmit={(q) => console.log("Search:", q)}
            onPostClick={() => alert("Post clicked")}
            onAlertClick={() => alert("Alert clicked")}
            onTripsClick={() => alert("Trips clicked")}
          />
        </section>

        {/* 2. Category Pills Row */}
        <section className="border-b border-line">
          <div className="p-3 bg-ground/50 border-b border-line text-xs font-mono font-semibold text-ink">
            2. Category Pills Row (Flights, Stays, Transfers, Packages, Group Trips, Plan a trip)
          </div>
          <CategoryPills
            activeCategory={activeCat}
            onSelectCategory={(id) => setActiveCat(id)}
          />
        </section>

        {/* Main Content Area */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
          {/* Breadcrumb Showcase */}
          <section className="space-y-3">
            <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-muted">
              3. Breadcrumbs
            </h2>
            <Breadcrumb
              items={[
                { label: "Home", href: "/" },
                { label: "Flights", href: "#" },
                { label: "Sample Route", href: "#" },
                { label: "Review Booking", current: true }
              ]}
            />
          </section>

          {/* 4. Header Variant: Home */}
          <section className="space-y-4">
            <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-muted">
              4. Header (Variant: &quot;home&quot; - Big Centred Logo &amp; Search Area)
            </h2>
            <div className="border border-line rounded-xl overflow-hidden shadow-sm">
              <Header variant="home" />
            </div>
          </section>

          {/* 5. Pill Buttons & Badges */}
          <section className="space-y-4">
            <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-muted">
              5. Pill Buttons (All Variants, Loading, Disabled) &amp; Badges
            </h2>
            <div className="p-6 bg-ground/40 rounded-xl border border-line space-y-6">
              {/* Button Variants */}
              <div className="flex flex-wrap items-center gap-4">
                <PillButton variant="gradient">Gradient Pill</PillButton>
                <PillButton variant="red">Red Pill</PillButton>
                <PillButton variant="blue">Blue Search Pill</PillButton>
                <PillButton variant="outline">Outlined Pill</PillButton>
                <PillButton variant="ghost">Ghost Pill</PillButton>
                <PillButton variant="gradient" isLoading>Loading</PillButton>
                <PillButton variant="red" disabled>Disabled</PillButton>
              </div>

              {/* Badges */}
              <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-line">
                <Badge variant="default">Default Badge</Badge>
                <Badge variant="success">Refundable</Badge>
                <Badge variant="warning">1 Stop</Badge>
                <Badge variant="info">Non-stop</Badge>
                <Badge variant="navy">Cheapest</Badge>
                <Badge variant="red">Fastest</Badge>
              </div>

              {/* Outlined Filter Pills */}
              <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-line">
                <OutlinedPill active>Active Pill</OutlinedPill>
                <OutlinedPill>Inactive Pill 1</OutlinedPill>
                <OutlinedPill>Inactive Pill 2</OutlinedPill>
              </div>
            </div>
          </section>

          {/* 6. Approved Gradient Band */}
          <section className="space-y-4">
            <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-muted">
              6. Gradient Band (linear-gradient(90deg, #042859 14.23%, #386c99 50.96%, #d32027 87.69%))
            </h2>
            <GradientBand height="md" className="rounded-xl flex flex-col sm:flex-row justify-between items-center gap-4">
              <div>
                <h3 className="text-lg font-bold">Approved Legacy Brand Gradient</h3>
                <p className="text-xs opacity-90">
                  Strictly 3-stop gradient token for search band, Login pill, and booking highlights.
                </p>
              </div>
              <PillButton variant="outline" className="bg-white text-navy border-white hover:bg-white/90">
                Action
              </PillButton>
            </GradientBand>
          </section>

          {/* 7. Search Field Row */}
          <section className="space-y-4">
            <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-muted">
              7. Search Field Row (With Native Date Inputs &amp; Responsive Layout)
            </h2>
            <SearchFieldRow
              initialOrigin="Cochin (COK)"
              initialDestination="Delhi (DEL)"
              initialDepartureDate="2026-12-15"
              initialReturnDate="2026-12-22"
              onSearch={(params) => console.log("Searching with:", params)}
            />
          </section>

          {/* 8. Tab Row (Pill & Underline Variants) */}
          <section className="space-y-4">
            <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-muted">
              8. Tab Row (Pill &amp; Underline Variants with Keyboard Navigation)
            </h2>
            <div className="space-y-4 p-6 bg-ground/30 rounded-xl border border-line">
              <div>
                <span className="text-xs text-muted block mb-2">Pill Variant:</span>
                <TabRow
                  variant="pill"
                  activeTab={activeTab}
                  onChange={(id) => setActiveTab(id)}
                  tabs={[
                    { id: "tab-details", label: "Flight Details" },
                    { id: "tab-fares", label: "Fare Summary", badge: "New" },
                    { id: "tab-baggage", label: "Baggage Info" },
                    { id: "tab-cancel", label: "Cancellation Rules" }
                  ]}
                />
              </div>

              <div className="pt-4 border-t border-line">
                <span className="text-xs text-muted block mb-2">Underline Variant:</span>
                <TabRow
                  variant="underline"
                  activeTab={activeTab}
                  onChange={(id) => setActiveTab(id)}
                  tabs={[
                    { id: "tab-details", label: "Flight Details" },
                    { id: "tab-fares", label: "Fare Summary" },
                    { id: "tab-baggage", label: "Baggage Info" },
                    { id: "tab-cancel", label: "Cancellation Rules" }
                  ]}
                />
              </div>
            </div>
          </section>

          {/* 9. Layout Grid: Sidebar Filter + Result Cards + Fare Summary Panel */}
          <section className="space-y-4">
            <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-muted">
              9. Filter Sidebar, Result Cards &amp; Fare Summary Panel (With States)
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Filter Sidebar (Cols 3) */}
              <div className="lg:col-span-3 bg-white p-5 rounded-xl border border-line shadow-sm space-y-2">
                <h3 className="font-bold text-sm text-ink pb-2 border-b border-line">
                  Filters
                </h3>

                {/* Normal Filter Group */}
                <FilterSidebarGroup
                  title="Stops"
                  options={filterOptions}
                  onToggleOption={toggleFilter}
                />

                {/* Native Range Slider */}
                <FilterSidebarGroup
                  title="Price Range"
                  isRange
                  minRange={1000}
                  maxRange={35000}
                  currentRange={rangeValue}
                  onRangeChange={(v) => setRangeValue(v)}
                />

                {/* Loading Skeleton Filter Group */}
                <FilterSidebarGroup
                  title="Airlines (Loading State)"
                  isLoading
                />

                {/* Empty Filter Group */}
                <FilterSidebarGroup
                  title="Departure Time (Empty State)"
                  isEmpty
                />
              </div>

              {/* Result Cards List (Cols 5) */}
              <div className="lg:col-span-5 space-y-4">
                <h3 className="font-bold text-sm text-ink pb-2 border-b border-line flex justify-between items-center">
                  <span>Available Options</span>
                  <span className="text-xs text-muted font-normal">3 matching results</span>
                </h3>

                {/* Normal Result Card with Placeholder Pricing */}
                <ResultCard
                  isPlaceholder
                  segment={{
                    departureTime: "06:15",
                    departureAirport: "COK (Cochin)",
                    arrivalTime: "09:30",
                    arrivalAirport: "DEL (Delhi)",
                    durationText: "3h 15m",
                    stopsCount: 0,
                    airlineName: "Sample Scheduled Partner",
                    flightNumber: "6E-202"
                  }}
                  onBook={() => alert("Book clicked")}
                />

                {/* Loading Shimmer State */}
                <ResultCard isLoading />

                {/* Empty State */}
                <ResultCard isEmpty emptyMessage="No flights found for this filter selection." />
              </div>

              {/* Fare Summary Panel (Cols 4) */}
              <div className="lg:col-span-4 space-y-4 sticky top-24">
                <FareSummaryPanel
                  isPlaceholder
                  baseFarePaise={0}
                  taxesPaise={0}
                  convenienceFeePaise={0}
                  onApplyPromo={(c) => alert(`Applied coupon: ${c}`)}
                  onCheckout={() => alert("Proceeding to checkout")}
                />
              </div>
            </div>
          </section>

          {/* 10. Form Controls (Normal, Helper, Error States) */}
          <section className="space-y-4">
            <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-muted">
              10. Form Controls &amp; Input Validation States
            </h2>
            <div className="p-6 bg-white rounded-xl border border-line shadow-sm grid grid-cols-1 md:grid-cols-3 gap-6">
              <FormInput
                label="Full Name"
                placeholder="e.g. Rahul Nair"
                helperText="As printed on government photo ID"
                leftIcon={<User className="w-4 h-4" />}
              />

              <FormInput
                label="Email Address"
                placeholder="name@example.com"
                defaultValue="invalid-email"
                error="Please enter a valid email address"
                leftIcon={<Mail className="w-4 h-4" />}
              />

              <FormInput
                label="Passport / ID Number"
                placeholder="A1234567"
                helperText="Required for flight passenger manifest"
                leftIcon={<Lock className="w-4 h-4" />}
              />
            </div>
          </section>
        </main>
      </div>

      {/* 11. Legacy Footer */}
      <Footer />
    </div>
  );
}
