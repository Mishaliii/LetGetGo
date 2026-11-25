"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { PillButton } from "@letgetgo/ui";
import {
  Compass,
  UtensilsCrossed,
  Image as ImageIcon,
  Video,
  MessageSquare,
  ArrowLeft,
  MapPin,
  Calendar,
  AlertCircle,
  Tag,
  ShieldCheck,
  Star,
  Sparkles,
  ArrowRight
} from "lucide-react";
import dynamic from "next/dynamic";
import type { DestinationWithPlaces } from "../../../lib/catalogue";

const MapLibreSingle = dynamic(
  () => import("../../../components/maplibre-single").then((m) => m.MapLibreSingle),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-80 rounded-2xl bg-ground/50 border border-line animate-pulse flex items-center justify-center">
        <span className="text-xs text-muted font-mono">Loading Destination Coordinates...</span>
      </div>
    )
  }
);

interface DestinationDetailClientProps {
  destination: DestinationWithPlaces;
  otherDestinations: Array<{ id: string; slug: string; name: string }>;
}

type TabKey = "attractions" | "food" | "photos" | "videos" | "reviews";

const VALID_TABS: TabKey[] = ["attractions", "food", "photos", "videos", "reviews"];

const TAB_CONFIG: Array<{ id: TabKey; label: string; icon: React.ReactNode }> = [
  { id: "attractions", label: "Attractions", icon: <Compass className="w-4 h-4" /> },
  { id: "food", label: "Food", icon: <UtensilsCrossed className="w-4 h-4" /> },
  { id: "photos", label: "Photos", icon: <ImageIcon className="w-4 h-4" /> },
  { id: "videos", label: "Videos", icon: <Video className="w-4 h-4" /> },
  { id: "reviews", label: "Reviews", icon: <MessageSquare className="w-4 h-4" /> }
];

export function DestinationDetailClient({
  destination,
  otherDestinations
}: DestinationDetailClientProps) {
  const searchParams = useSearchParams();
  const initialParamTab = searchParams.get("tab") as TabKey;
  const initialTab: TabKey = VALID_TABS.includes(initialParamTab) ? initialParamTab : "attractions";

  const [activeTab, setActiveTab] = useState<TabKey>(initialTab);

  useEffect(() => {
    const handlePopState = () => {
      const url = new URL(window.location.href);
      const tab = url.searchParams.get("tab") as TabKey;
      if (VALID_TABS.includes(tab)) {
        setActiveTab(tab);
      } else {
        setActiveTab("attractions");
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const handleTabClick = (tabId: TabKey) => {
    setActiveTab(tabId);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", tabId);
      window.history.pushState({}, "", url.toString());
    }
  };

  const heroMedia =
    destination.media.find((m) => m.is_primary) ||
    destination.media[0] ||
    null;

  const attractions = destination.places.filter(
    (p) => p.place_type === "attraction" || (p.place_type !== "food_spot" && p.category?.toLowerCase() !== "food" && p.category?.toLowerCase() !== "restaurant")
  );
  const foodSpots = destination.places.filter(
    (p) => p.place_type === "food_spot" || p.category?.toLowerCase() === "food" || p.category?.toLowerCase() === "restaurant"
  );

  return (
    <div className="w-full space-y-10 pb-16">
      {/* Mobile Back Button & Navigation Bar */}
      <div className="bg-white border-b border-line px-4 sm:px-6 md:px-12 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link
            href="/kerala"
            className="inline-flex items-center gap-2 text-xs font-semibold text-navy hover:text-red transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy rounded-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Kerala Destinations</span>
          </Link>
          <span className="text-[11px] font-mono text-muted uppercase tracking-wider hidden sm:inline-block">
            {destination.district} District &bull; Pilot Field Guide
          </span>
        </div>
      </div>

      {/* Hero Section */}
      <section className="bg-white border-b border-line px-4 sm:px-6 md:px-12 py-8 md:py-12">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-4 max-w-[62ch]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs uppercase tracking-widest text-navy font-semibold font-mono bg-ground px-2.5 py-1 rounded-md border border-line">
                {destination.district} District
              </span>
              <span className="text-xs text-muted font-mono">
                Verified Ground Coverage
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-navy leading-tight">
              {destination.name}
            </h1>

            <p className="text-sm sm:text-base text-ink/80 leading-relaxed">
              {destination.tagline || destination.description || "High-trust Kerala destination mapped with verified road transfers."}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-4">
              <Link href="/plan">
                <PillButton variant="primary" size="md" className="font-semibold shadow-xs">
                  Create Trip with AI
                </PillButton>
              </Link>
              {destination.routes[0]?.lowestPriceInr ? (
                <div className="text-xs font-mono text-ink/80 bg-ground px-3.5 py-2 rounded-full border border-line flex items-center gap-1.5">
                  <span className="text-muted">Verified road transfer from</span>
                  <strong className="text-navy font-bold">
                    ₹{destination.routes[0].lowestPriceInr.toLocaleString("en-IN")}
                  </strong>
                  <span className="text-[10px] text-muted">fixed total</span>
                </div>
              ) : (
                <div className="text-xs font-mono text-muted bg-ground px-3.5 py-2 rounded-full border border-line">
                  Transfers: Ask for a quote
                </div>
              )}
            </div>
          </div>

          {/* Hero Media Container */}
          <div className="lg:col-span-5 w-full">
            <div className="relative w-full h-64 sm:h-72 rounded-2xl overflow-hidden bg-ground border border-line shadow-xs">
              {heroMedia ? (
                <div
                  className="w-full h-full bg-cover bg-center"
                  style={{ backgroundImage: `url('${heroMedia.storage_path}')` }}
                >
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3 text-white text-xs space-y-1">
                    <span className="font-semibold block text-sm drop-shadow-xs">
                      {heroMedia.caption || destination.name}
                    </span>
                    <span className="text-[10px] text-white/80 font-mono block">
                      Photo &bull; {heroMedia.photographer_credit || "TODO(content): Verified photographer"}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center space-y-2 bg-ground">
                  <span className="text-[10px] uppercase tracking-widest text-muted font-mono font-semibold">
                    Editorial Photography &bull; Sample
                  </span>
                  <p className="text-xs text-ink/70 max-w-xs">
                    Licensed landscape photography for {destination.name} is currently being catalogued.
                  </p>
                  <span className="text-[10px] font-mono text-muted block">
                    TODO(content): Add verified license photo for {destination.slug}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Legacy Destination Guide Sections: Explore, Travel Advice, Essential, Great For, MapLibre */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 space-y-8">
        <div className="border-b border-line pb-3">
          <span className="text-xs uppercase tracking-widest text-muted font-semibold block mb-1">
            Regional Dossier
          </span>
          <h2 className="text-2xl font-bold text-navy">
            Essential Destination Guide
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Explore Block */}
          <div className="bg-white rounded-2xl border border-line p-6 shadow-xs space-y-3">
            <div className="flex items-center gap-2 text-navy">
              <Compass className="w-5 h-5 text-navy" />
              <h3 className="text-base font-bold text-navy">Explore</h3>
            </div>
            <p className="text-xs sm:text-sm text-ink/80 leading-relaxed">
              {destination.description ||
                `Explore ${destination.name}'s geographic character, indigenous flora, and historic settlement patterns. Field surveyed by LetGetGo ground teams.`}
            </p>
            <div className="text-[11px] font-mono text-muted pt-2 border-t border-line">
              TODO(content): Detailed municipal terrain survey
            </div>
          </div>

          {/* Travel Advice Block */}
          <div className="bg-white rounded-2xl border border-line p-6 shadow-xs space-y-3">
            <div className="flex items-center gap-2 text-navy">
              <Calendar className="w-5 h-5 text-navy" />
              <h3 className="text-base font-bold text-navy">Travel Advice</h3>
            </div>
            <p className="text-xs sm:text-sm text-ink/80 leading-relaxed">
              <strong>Best Window:</strong> September to March offers optimal visibility and pleasant highland/coastal temperatures. The South-West monsoon (June–August) transforms the terrain into lush greenery with active waterfalls.
            </p>
            <div className="text-[11px] font-mono text-muted pt-2 border-t border-line">
              TODO(content): Seasonal road condition updates
            </div>
          </div>

          {/* Essential Information Block */}
          <div className="bg-white rounded-2xl border border-line p-6 shadow-xs space-y-3">
            <div className="flex items-center gap-2 text-navy">
              <AlertCircle className="w-5 h-5 text-navy" />
              <h3 className="text-base font-bold text-navy">Essential</h3>
            </div>
            <ul className="text-xs sm:text-sm text-ink/80 space-y-1.5 list-disc list-inside">
              <li>Verified ground drivers adhere to ghat safety limits.</li>
              <li>Plastics banned in ecologically sensitive forest zones.</li>
              <li>Dress modestly at traditional coastal and heritage sites.</li>
            </ul>
            <div className="text-[11px] font-mono text-muted pt-2 border-t border-line">
              TODO(content): Municipal safety hotline citations
            </div>
          </div>
        </div>

        {/* Great For Activity Tags */}
        <div className="bg-white rounded-2xl border border-line p-6 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-navy">
            <Tag className="w-4 h-4 text-navy" />
            <h3 className="text-sm font-bold text-navy uppercase tracking-wider">
              Great For
            </h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              "Scenic Road Transfers",
              "Heritage Exploration",
              "Regional Cuisine",
              "Monsoon Rejuvenation",
              "Nature & Photography",
              "Group & Family Travel"
            ].map((tag) => (
              <span
                key={tag}
                className="text-xs font-medium px-3.5 py-1.5 rounded-full bg-ground border border-line text-ink"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* MapLibre GL Interactive Single Destination Map */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-navy">
              <MapPin className="w-4 h-4 text-navy" />
              <h3 className="text-base font-bold text-navy">
                Location &amp; Coordinates
              </h3>
            </div>
            <span className="text-xs font-mono text-muted">
              MapLibre GL Vector Map
            </span>
          </div>
          <MapLibreSingle
            name={destination.name}
            slug={destination.slug}
            district={destination.district}
          />
        </div>
      </section>

      {/* Places Module Tabs: Attractions, Food, Photos, Videos, Reviews (URL Synced) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 space-y-6 pt-4">
        <div className="border-b border-line pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs uppercase tracking-widest text-muted font-semibold block mb-1">
              Field Discoveries
            </span>
            <h2 className="text-2xl font-bold text-navy">
              Places in {destination.name}
            </h2>
          </div>

          {/* Interactive URL-Synced Tab Switcher */}
          <div
            role="tablist"
            aria-label="Places categories"
            className="flex items-center gap-1 sm:gap-2 overflow-x-auto no-scrollbar bg-ground p-1.5 rounded-full border border-line"
          >
            {TAB_CONFIG.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <Link
                  key={tab.id}
                  role="tab"
                  id={`tab-${tab.id}`}
                  aria-selected={isActive}
                  aria-controls={`panel-${tab.id}`}
                  href={`/kerala/${destination.slug}?tab=${tab.id}`}
                  scroll={false}
                  onClick={(e) => {
                    e.preventDefault();
                    handleTabClick(tab.id);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy select-none ${
                    isActive
                      ? "bg-navy text-white shadow-xs font-semibold"
                      : "text-ink hover:text-navy hover:bg-white"
                  }`}
                >
                  <span className={isActive ? "text-white" : "text-navy"}>
                    {tab.icon}
                  </span>
                  <span>{tab.label}</span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Tab Panels */}
        <div className="pt-2">
          {/* Attractions Tab */}
          {activeTab === "attractions" && (
            <div
              id="panel-attractions"
              role="tabpanel"
              aria-labelledby="tab-attractions"
              className="space-y-6"
            >
              {attractions.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {attractions.map((place) => {
                    const reviewCount = place.rating?.published_review_count || 0;
                    const showBayesian = reviewCount >= 5 && place.rating?.bayesian_score;
                    const showEditorsPick = place.editors_pick && reviewCount < 5;

                    return (
                      <div
                        key={place.id}
                        className="bg-white rounded-2xl border border-line p-6 shadow-xs flex flex-col justify-between space-y-4 hover:border-navy/30 transition-all"
                      >
                        <div className="space-y-3">
                          <div className="flex justify-between items-baseline gap-2">
                            <span className="text-[11px] uppercase tracking-wider font-semibold text-muted font-mono">
                              {place.category || "Attraction"}
                            </span>
                            <div className="flex items-center gap-1.5">
                              {showEditorsPick && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold text-red bg-red/10 px-2 py-0.5 rounded-full border border-red/20">
                                  <Sparkles className="w-3 h-3 text-red" />
                                  <span>Editor&apos;s pick</span>
                                </span>
                              )}
                              <span className="text-[10px] font-mono text-navy font-semibold bg-ground px-2 py-0.5 rounded-full border border-line">
                                Verified Spot
                              </span>
                            </div>
                          </div>

                          <div>
                            <h4 className="text-lg font-bold text-navy leading-snug">
                              {place.name}
                            </h4>
                            {place.name_ml && (
                              <span className="text-xs text-muted block font-normal">
                                {place.name_ml}
                              </span>
                            )}
                          </div>

                          <p className="text-xs text-ink/75 leading-relaxed line-clamp-3">
                            {place.description || "Curated Kerala spot with verified access notes."}
                          </p>

                          {/* Ratings Presentation: strictly Zero fake reviews rule */}
                          <div className="pt-2 border-t border-line flex items-center justify-between">
                            {showBayesian ? (
                              <div className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-navy">
                                <Star className="w-3.5 h-3.5 fill-red text-red" />
                                <span>{place.rating!.bayesian_score}</span>
                                <span className="text-[10px] text-muted font-normal">
                                  ({reviewCount} reviews)
                                </span>
                              </div>
                            ) : (
                              <span className="text-xs text-muted font-mono">
                                No reviews yet
                              </span>
                            )}

                            {place.opening_hours_verified && (
                              <span className="text-[10px] font-mono text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                                Verified Hours
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="pt-2">
                          <Link
                            href={`/kerala/${destination.slug}/places/${place.slug}`}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy hover:text-red transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy rounded-sm"
                          >
                            <span>Explore Place &amp; Reviews</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-line p-10 text-center max-w-xl mx-auto space-y-3">
                  <Compass className="w-8 h-8 text-muted mx-auto" />
                  <h4 className="text-base font-bold text-navy">
                    Attractions being catalogued
                  </h4>
                  <p className="text-xs text-ink/70 leading-relaxed">
                    Verified attractions and viewpoint access notes for {destination.name} are currently undergoing editorial survey.
                  </p>
                  <span className="text-[11px] font-mono text-muted block">
                    TODO(content): Add verified attractions for {destination.slug}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Food Tab */}
          {activeTab === "food" && (
            <div
              id="panel-food"
              role="tabpanel"
              aria-labelledby="tab-food"
              className="space-y-6"
            >
              {foodSpots.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {foodSpots.map((place) => {
                    const reviewCount = place.rating?.published_review_count || 0;
                    const showBayesian = reviewCount >= 5 && place.rating?.bayesian_score;
                    const showEditorsPick = place.editors_pick && reviewCount < 5;

                    return (
                      <div
                        key={place.id}
                        className="bg-white rounded-2xl border border-line p-6 shadow-xs flex flex-col justify-between space-y-4 hover:border-navy/30 transition-all"
                      >
                        <div className="space-y-3">
                          <div className="flex justify-between items-baseline gap-2">
                            <span className="text-[11px] uppercase tracking-wider font-semibold text-muted font-mono">
                              Culinary Spot
                            </span>
                            <div className="flex items-center gap-1.5">
                              {showEditorsPick && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold text-red bg-red/10 px-2 py-0.5 rounded-full border border-red/20">
                                  <Sparkles className="w-3 h-3 text-red" />
                                  <span>Editor&apos;s pick</span>
                                </span>
                              )}
                              <span className="text-[10px] font-mono text-navy font-semibold bg-ground px-2 py-0.5 rounded-full border border-line">
                                Verified
                              </span>
                            </div>
                          </div>

                          <div>
                            <h4 className="text-lg font-bold text-navy leading-snug">
                              {place.name}
                            </h4>
                            {place.name_ml && (
                              <span className="text-xs text-muted block font-normal">
                                {place.name_ml}
                              </span>
                            )}
                          </div>

                          <p className="text-xs text-ink/75 leading-relaxed line-clamp-3">
                            {place.description || "Curated Kerala food spot with verified culinary traditions."}
                          </p>

                          {/* Food Spot Details: Price Band & Cuisine */}
                          <div className="space-y-1.5 text-xs">
                            {place.price_band && (
                              <div className="text-ink/80 text-[11px] font-mono">
                                <span className="text-muted">Editor estimate:</span>{" "}
                                <strong className="text-navy font-semibold">{place.price_band}</strong>
                              </div>
                            )}
                            {place.cuisine && (
                              <div className="text-[11px] text-muted font-mono">
                                Cuisine: {place.cuisine}
                              </div>
                            )}
                          </div>

                          {/* Ratings: strictly Zero fake reviews rule */}
                          <div className="pt-2 border-t border-line flex items-center justify-between">
                            {showBayesian ? (
                              <div className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-navy">
                                <Star className="w-3.5 h-3.5 fill-red text-red" />
                                <span>{place.rating!.bayesian_score}</span>
                                <span className="text-[10px] text-muted font-normal">
                                  ({reviewCount} reviews)
                                </span>
                              </div>
                            ) : (
                              <span className="text-xs text-muted font-mono">
                                No reviews yet
                              </span>
                            )}

                            {place.area && (
                              <span className="text-[11px] text-muted font-mono">
                                {place.area}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="pt-2">
                          <Link
                            href={`/kerala/${destination.slug}/places/${place.slug}`}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy hover:text-red transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy rounded-sm"
                          >
                            <span>Explore Place &amp; Reviews</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-line p-10 text-center max-w-xl mx-auto space-y-3">
                  <UtensilsCrossed className="w-8 h-8 text-muted mx-auto" />
                  <h4 className="text-base font-bold text-navy">
                    Culinary spots being catalogued
                  </h4>
                  <p className="text-xs text-ink/70 leading-relaxed">
                    Local dining establishments and traditional tea houses in {destination.name} are being catalogued with signature dishes and verified timings.
                  </p>
                  <span className="text-[11px] font-mono text-muted block">
                    TODO(content): Add verified food spots for {destination.slug}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Photos Tab */}
          {activeTab === "photos" && (
            <div
              id="panel-photos"
              role="tabpanel"
              aria-labelledby="tab-photos"
              className="space-y-6"
            >
              {destination.media.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {destination.media.map((m) => (
                    <div
                      key={m.id}
                      className="relative h-56 rounded-2xl overflow-hidden bg-ground border border-line group"
                    >
                      <div
                        className="w-full h-full bg-cover bg-center"
                        style={{ backgroundImage: `url('${m.storage_path}')` }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex items-end p-3">
                        <span className="text-xs text-white font-medium">
                          {m.caption || destination.name}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-line p-10 text-center max-w-xl mx-auto space-y-3">
                  <ImageIcon className="w-8 h-8 text-muted mx-auto" />
                  <h4 className="text-base font-bold text-navy">
                    Editorial photography being curated
                  </h4>
                  <p className="text-xs text-ink/70 leading-relaxed">
                    High-resolution editorial photography for {destination.name} is undergoing licensing and rights verification.
                  </p>
                  <span className="text-[11px] font-mono text-muted block">
                    TODO(content): Upload licensed photos for {destination.slug}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Videos Tab */}
          {activeTab === "videos" && (
            <div
              id="panel-videos"
              role="tabpanel"
              aria-labelledby="tab-videos"
              className="space-y-6"
            >
              <div className="bg-white rounded-2xl border border-line p-10 text-center max-w-xl mx-auto space-y-3">
                <Video className="w-8 h-8 text-muted mx-auto" />
                <h4 className="text-base font-bold text-navy">
                  Verified video footage coming soon
                </h4>
                <p className="text-xs text-ink/70 leading-relaxed">
                  Traveller videos and short documentary footage for {destination.name} are curated under editorial moderation tools.
                </p>
                <span className="text-[11px] font-mono text-muted block">
                  TODO(content): Add verified video clips under 60 seconds
                </span>
              </div>
            </div>
          )}

          {/* Reviews Tab (Strict AGENTS.md §0c.4b compliance: With no reviews says "No reviews yet" and shows NO stars) */}
          {activeTab === "reviews" && (
            <div
              id="panel-reviews"
              role="tabpanel"
              aria-labelledby="tab-reviews"
              className="space-y-6"
            >
              <div className="bg-white rounded-2xl border border-line p-10 text-center max-w-xl mx-auto space-y-4">
                <MessageSquare className="w-8 h-8 text-muted mx-auto" />
                <h4 className="text-xl font-bold text-navy">No reviews yet</h4>
                <p className="text-xs text-ink/70 leading-relaxed max-w-md mx-auto">
                  Ratings and reviews on LetGetGo are published only after verification against confirmed booking records. A rating is never typed in by hand or invented.
                </p>
                <div className="inline-flex items-center gap-1.5 text-xs text-muted font-mono bg-ground px-3 py-1.5 rounded-full border border-line">
                  <ShieldCheck className="w-4 h-4 text-navy" />
                  <span>Verified traveller review programme</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Connected Road Routes & Verified Fares */}
      {destination.routes.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 space-y-6 pt-4">
          <div className="border-b border-line pb-3">
            <span className="text-xs uppercase tracking-widest text-muted font-semibold block mb-1">
              Fixed-Price Ground Transfers
            </span>
            <h2 className="text-2xl font-bold text-navy">
              Connecting Road Routes
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {destination.routes.map(({ route, lowestPriceInr }) => (
              <div
                key={route.id}
                className="bg-white rounded-2xl border border-line p-6 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <h3 className="text-lg font-bold text-navy mb-1.5">
                    {route.origin_name} &rarr; {route.destination_name}
                  </h3>
                  <div className="flex gap-4 text-xs font-mono text-muted mb-4">
                    {route.distance_km && <span>{route.distance_km} km</span>}
                    {route.typical_duration_minutes && (
                      <span>~{Math.round(route.typical_duration_minutes / 60)} hrs travel</span>
                    )}
                  </div>
                </div>

                <div className="pt-4 mt-2 border-t border-line flex items-center justify-between">
                  <div>
                    {lowestPriceInr ? (
                      <div>
                        <span className="text-xs text-muted">From </span>
                        <span className="text-lg font-bold text-navy">
                          ₹{lowestPriceInr.toLocaleString("en-IN")}
                        </span>
                        <span className="text-[10px] text-muted block font-mono">
                          fixed total fare
                        </span>
                      </div>
                    ) : (
                      <span className="text-xs text-muted font-mono">
                        Ask for a quote
                      </span>
                    )}
                  </div>
                  <Link href={`/transfers/${route.slug || route.id}`}>
                    <PillButton variant="primary" size="sm">
                      Reserve Transfer
                    </PillButton>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Explore More Regions (Other Destinations) */}
      {otherDestinations.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 space-y-4 pt-4">
          <h3 className="text-lg font-bold text-navy">
            Explore Other Kerala Regions
          </h3>
          <div className="flex flex-wrap gap-2.5">
            {otherDestinations.map((d) => (
              <Link
                key={d.id}
                href={`/kerala/${d.slug}`}
                className="bg-white border border-line rounded-full px-4 py-2 text-xs font-semibold text-navy hover:bg-ground hover:border-navy transition-colors shadow-xs"
              >
                {d.name} &rarr;
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
