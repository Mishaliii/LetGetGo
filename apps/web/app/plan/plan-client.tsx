"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Sparkles,
  MapPin,
  Calendar,
  Users,
  Compass,
  Car,
  Bed,
  Clock,
  ArrowRight,
  Share2,
  BookmarkPlus,
  RefreshCw,
  Info,
  Check,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import {
  Header,
  Footer,
  CategoryPills,
  Badge,
  WhatsAppButton
} from "@letgetgo/ui";
import { ContextualWhatsApp } from "../../components/contextual-whatsapp";
import {
  type PlanRequest,
  type PlanResponse,
  type PlanPlaceInput,
  type ItineraryDay,
  MANDATORY_AI_DISCLOSURE,
  defaultInterestsForDestination,
  resolvePlannerDestinationSlug,
  generateLocalDeterministicItinerary
} from "../../lib/itinerary-planner";

interface PlanClientProps {
  initialDestination?: string;
  initialStart?: string;
  initialBudget?: string;
  publishedPlacesByDest?: Record<string, PlanPlaceInput[]>;
}

const GATEWAY_OPTIONS = [
  { code: "COK", label: "Cochin International Airport (COK)" },
  { code: "TRV", label: "Trivandrum International Airport (TRV)" },
  { code: "CCJ", label: "Calicut International Airport (CCJ)" },
  { code: "CNN", label: "Kannur International Airport (CNN)" }
];

const GROUP_OPTIONS: ("Solo" | "Couple" | "Family" | "Friends")[] = [
  "Solo",
  "Couple",
  "Family",
  "Friends"
];

const PACE_OPTIONS: ("Relaxed" | "Balanced" | "Active")[] = [
  "Relaxed",
  "Balanced",
  "Active"
];

const INTEREST_TAGS = [
  "Backwaters",
  "Hills & Tea",
  "Beaches",
  "Wildlife",
  "Heritage & Food"
];

export function PlanClient({
  initialDestination,
  initialStart,
  initialBudget,
  publishedPlacesByDest
}: PlanClientProps) {
  const searchParams = useSearchParams();
  const resolvedBudget = initialBudget || searchParams?.get("budget") || "";
  const resolvedDestination = (
    initialDestination ||
    searchParams?.get("destination") ||
    ""
  ).trim();
  const resolvedDestSlug = resolvePlannerDestinationSlug(resolvedDestination);
  const initialInterests = defaultInterestsForDestination(resolvedDestination);

  const buildScopedPayloadFields = (
    destValue: string
  ): Pick<PlanRequest, "destination_places" | "destination_places_count"> => {
    const slug = resolvePlannerDestinationSlug(destValue);
    if (!slug || !publishedPlacesByDest) return {};
    const list = publishedPlacesByDest[slug] || [];
    return {
      destination_places: list,
      destination_places_count: list.length
    };
  };

  const [startLocation, setStartLocation] = useState(initialStart || "COK");
  const [selectedDestination, setSelectedDestination] = useState(resolvedDestination);
  const [durationDays, setDurationDays] = useState(5);
  const [groupType, setGroupType] = useState<"Solo" | "Couple" | "Family" | "Friends">("Couple");
  const [pace, setPace] = useState<"Relaxed" | "Balanced" | "Active">("Balanced");
  const [selectedInterests, setSelectedInterests] = useState<string[]>(initialInterests);
  const [budgetInput, setBudgetInput] = useState<string>(resolvedBudget);

  const [isLoading, setIsLoading] = useState(false);
  const [planResult, setPlanResult] = useState<PlanResponse | null>(() =>
    generateLocalDeterministicItinerary({
      start_location: initialStart || "COK",
      destination: resolvedDestination || undefined,
      multi_stop: !resolvedDestSlug,
      duration_days: 5,
      group_type: "Couple",
      pace: "Balanced",
      interests: initialInterests,
      ...buildScopedPayloadFields(resolvedDestination)
    })
  );
  const [streamingDays, setStreamingDays] = useState<ItineraryDay[]>(() => {
    const init = generateLocalDeterministicItinerary({
      start_location: initialStart || "COK",
      destination: resolvedDestination || undefined,
      multi_stop: !resolvedDestSlug,
      duration_days: 5,
      group_type: "Couple",
      pace: "Balanced",
      interests: initialInterests,
      ...buildScopedPayloadFields(resolvedDestination)
    });
    return init.days;
  });
  const [expandedDays, setExpandedDays] = useState<Record<number, boolean>>({ 1: true });
  const [copiedShare, setCopiedShare] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const toggleInterest = (tag: string) => {
    setSelectedInterests((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const toggleDayAccordion = (dayNum: number) => {
    setExpandedDays((prev) => ({
      ...prev,
      [dayNum]: !prev[dayNum]
    }));
  };

  const handleGenerate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);
    setStreamingDays([]);
    setPlanResult(null);

    const payload: PlanRequest = {
      start_location: startLocation,
      destination: selectedDestination || undefined,
      multi_stop: !selectedDestination,
      duration_days: durationDays,
      group_type: groupType,
      pace: pace,
      interests: selectedInterests,
      budget_inr: budgetInput ? parseFloat(budgetInput) : undefined,
      ...buildScopedPayloadFields(selectedDestination)
    };

    try {
      // 1. Try streaming endpoint first
      const res = await fetch("/api/plan/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok || !res.body) {
        throw new Error("Streaming service unreachable");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split("\n\n");
        buffer = events.pop() || "";

        for (const evt of events) {
          if (!evt.trim()) continue;
          const lines = evt.split("\n");
          let eventType = "message";
          let dataStr = "";

          for (const line of lines) {
            if (line.startsWith("event: ")) {
              eventType = line.replace("event: ", "").trim();
            } else if (line.startsWith("data: ")) {
              dataStr = line.replace("data: ", "").trim();
            }
          }

          if (dataStr) {
            try {
              const parsed = JSON.parse(dataStr);
              if (eventType === "day") {
                setStreamingDays((prev) => {
                  const filtered = prev.filter((d) => d.day_number !== parsed.day_number);
                  return [...filtered, parsed].sort((a, b) => a.day_number - b.day_number);
                });
                setExpandedDays((prev) => ({ ...prev, [parsed.day_number]: true }));
              } else if (eventType === "done") {
                setPlanResult(parsed);
                setStreamingDays(parsed.days);
              }
            } catch {
              // Ignore partial JSON parse chunks
            }
          }
        }
      }
    } catch {
      // Graceful fallback to deterministic plan
      try {
        const fallbackRes = await fetch("/api/plan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        if (fallbackRes.ok) {
          const fallbackData: PlanResponse = await fallbackRes.json();
          setPlanResult(fallbackData);
          setStreamingDays(fallbackData.days);
        } else {
          const localFallback = generateLocalDeterministicItinerary(payload);
          setPlanResult(localFallback);
          setStreamingDays(localFallback.days);
        }
      } catch {
        const localFallback = generateLocalDeterministicItinerary(payload);
        setPlanResult(localFallback);
        setStreamingDays(localFallback.days);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleShare = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2500);
    }
  };

  const applyQuickStarter = (days: number, gateway: string, tags: string[], paceChoice: "Relaxed" | "Balanced" | "Active") => {
    setSelectedDestination("");
    setDurationDays(days);
    setStartLocation(gateway);
    setSelectedInterests(tags);
    setPace(paceChoice);
  };

  return (
    <div className="min-h-screen bg-ground flex flex-col justify-between font-poppins selection:bg-brand-red selection:text-white">
      {/* 1. Header */}
      <Header variant="inner" />

      {/* 2. Category Nav Pills */}
      <div className="bg-white border-b border-line shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <CategoryPills />
        </div>
      </div>

      {/* 3. Hero Band with Brand Gradient */}
      <div
        className="w-full text-white py-10 px-4 sm:px-6 shadow-md"
        style={{
          background: "var(--gradient-brand, linear-gradient(90deg, #042859 14.23%, #386c99 50.96%, #d32027 87.69%))"
        }}
      >
        <div className="max-w-6xl mx-auto text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-xs border border-white/20 text-xs font-medium tracking-wide">
            <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
            <span>AI Itinerary Planner — Kerala</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Design Your Personalized Kerala Itinerary
          </h1>
          <p className="text-sm sm:text-base text-white/90 max-w-2xl mx-auto font-light leading-relaxed">
            Grounded strictly in verified pilot destinations, transparent transfer rates, and curated local stays.
          </p>
        </div>
      </div>

      {/* 4. Main Body */}
      <main className="w-full flex-1 max-w-6xl mx-auto px-4 sm:px-6 -mt-6 mb-16 space-y-8">
        {/* Form Container Card */}
        <div className="bg-white rounded-2xl border border-line shadow-lg p-5 sm:p-8 space-y-6">
          <div className="border-b border-line pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-navy flex items-center gap-2">
                <Compass className="w-5 h-5 text-brand-red" />
                Trip Preferences
              </h2>
              <p className="text-xs text-muted">
                Customize your starting gateway, travel group, pacing, and core interests.
              </p>
            </div>
            {/* Quick Starters */}
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-muted font-medium mr-1 hidden lg:inline">Quick Starters:</span>
              <button
                type="button"
                onClick={() => applyQuickStarter(5, "COK", ["Backwaters", "Hills & Tea"], "Balanced")}
                className="px-2.5 py-1 rounded-full bg-ground hover:bg-line text-navy border border-line transition-colors"
              >
                5-Day Classic
              </button>
              <button
                type="button"
                onClick={() => applyQuickStarter(3, "COK", ["Hills & Tea"], "Active")}
                className="px-2.5 py-1 rounded-full bg-ground hover:bg-line text-navy border border-line transition-colors"
              >
                3-Day Hills
              </button>
              <button
                type="button"
                onClick={() => applyQuickStarter(7, "TRV", ["Beaches", "Backwaters"], "Relaxed")}
                className="px-2.5 py-1 rounded-full bg-ground hover:bg-line text-navy border border-line transition-colors"
              >
                7-Day Coast
              </button>
            </div>
          </div>

          <form onSubmit={handleGenerate} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {/* Gateway Selection */}
              <div className="space-y-1.5">
                <label htmlFor="starting-gateway-select" className="text-xs font-semibold text-navy flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-navy" />
                  Starting Gateway
                </label>
                <select
                  id="starting-gateway-select"
                  value={startLocation}
                  onChange={(e) => setStartLocation(e.target.value)}
                  className="w-full rounded-xl border border-line px-3.5 py-2.5 text-sm bg-white text-navy focus:outline-hidden focus:ring-2 focus:ring-navy transition-all"
                >
                  {GATEWAY_OPTIONS.map((g) => (
                    <option key={g.code} value={g.code}>
                      {g.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Destination Focus */}
              <div className="space-y-1.5">
                <label htmlFor="destination-focus-select" className="text-xs font-semibold text-navy flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5 text-navy" />
                  Destination Scope
                </label>
                <select
                  id="destination-focus-select"
                  value={selectedDestination}
                  onChange={(e) => {
                    const nextDest = e.target.value;
                    setSelectedDestination(nextDest);
                    setSelectedInterests(defaultInterestsForDestination(nextDest));
                  }}
                  className="w-full rounded-xl border border-line px-3.5 py-2.5 text-sm bg-white text-navy focus:outline-hidden focus:ring-2 focus:ring-navy transition-all"
                >
                  <option value="">Multi-stop Kerala route</option>
                  <option value="munnar">Munnar</option>
                  <option value="kochi">Kochi &amp; Fort Kochi</option>
                  <option value="alappuzha">Alappuzha</option>
                  <option value="wayanad">Wayanad</option>
                  <option value="varkala">Varkala</option>
                  <option value="kumarakom">Kumarakom</option>
                  <option value="kovalam">Kovalam</option>
                </select>
              </div>

              {/* Duration Stepper */}
              <div className="space-y-1.5">
                <label htmlFor="trip-duration-slider" className="text-xs font-semibold text-navy flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-navy" />
                  Duration (Days)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="trip-duration-slider"
                    aria-label="Trip duration in days"
                    type="range"
                    min={1}
                    max={14}
                    value={durationDays}
                    onChange={(e) => setDurationDays(parseInt(e.target.value, 10))}
                    className="flex-1 accent-red cursor-pointer"
                  />
                  <span className="w-12 text-center text-sm font-bold bg-ground border border-line py-1.5 rounded-lg text-navy">
                    {durationDays} d
                  </span>
                </div>
              </div>

              {/* Group Type */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-navy flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-navy" />
                  Travel Group
                </label>
                <div className="grid grid-cols-4 gap-1">
                  {GROUP_OPTIONS.map((g) => (
                    <button
                      key={g}
                      type="button"
                      data-testid={`group-${g.toLowerCase()}`}
                      onClick={() => setGroupType(g)}
                      className={`py-2 text-xs font-medium rounded-xl border transition-all text-center cursor-pointer ${
                        groupType === g
                          ? "bg-navy text-white border-navy shadow-xs"
                          : "bg-white text-ink border-line hover:border-navy hover:text-navy focus:outline-hidden focus:ring-2 focus:ring-navy"
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              {/* Pacing */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-navy flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-navy" />
                  Travel Pace
                </label>
                <div className="grid grid-cols-3 gap-1">
                  {PACE_OPTIONS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      data-testid={`pace-${p.toLowerCase()}`}
                      onClick={() => setPace(p)}
                      className={`py-2 text-xs font-medium rounded-xl border transition-all text-center cursor-pointer ${
                        pace === p
                          ? "bg-navy text-white border-navy shadow-xs"
                          : "bg-white text-ink border-line hover:border-navy hover:text-navy focus:outline-hidden focus:ring-2 focus:ring-navy"
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              {/* Optional Target Budget */}
              <div className="space-y-1.5">
                <label htmlFor="target-budget-input" className="text-xs font-semibold text-navy flex items-center gap-1.5">
                  <span className="font-bold text-xs text-navy">₹</span>
                  Target Budget (INR, Optional)
                </label>
                <input
                  id="target-budget-input"
                  aria-label="Target budget in INR"
                  type="number"
                  placeholder="e.g. 45000"
                  value={budgetInput}
                  onChange={(e) => setBudgetInput(e.target.value)}
                  className="w-full rounded-xl border border-line px-3.5 py-2 text-sm bg-white text-navy focus:outline-hidden focus:ring-2 focus:ring-navy transition-all"
                />
              </div>

              {/* Interests Multi-Select */}
              <div className="space-y-1.5 lg:col-span-2">
                <label className="text-xs font-semibold text-navy flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-red" />
                  Interests & Landscapes
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {INTEREST_TAGS.map((tag) => {
                    const active = selectedInterests.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        data-testid={`interest-${tag.toLowerCase().replace(/[^a-z0-9]/g, "-")}`}
                        onClick={() => toggleInterest(tag)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-all cursor-pointer ${
                          active
                            ? "bg-red text-white border-red shadow-xs"
                            : "bg-white text-ink border-line hover:border-navy hover:text-navy focus:outline-hidden focus:ring-2 focus:ring-navy"
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Submit Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 border-t border-line">
              <div className="text-xs text-muted flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-mid-blue" />
                <span>
                  Pricing uses sample transfer rates and sample stay estimates.
                </span>
              </div>
              <button
                type="submit"
                disabled={isLoading}
                className="w-full sm:w-auto px-6 py-3 rounded-full text-sm font-semibold text-white shadow-md transition-all hover:opacity-95 disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
                style={{
                  background:
                    "var(--gradient-brand, linear-gradient(90deg, #042859 14.23%, #386c99 50.96%, #d32027 87.69%))"
                }}
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Synthesizing Kerala Route...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Create Trip with AI</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Error Notification */}
        {errorMessage && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
            <Info className="w-4 h-4 text-red" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* 5. Results Section */}
        {isLoading && streamingDays.length === 0 && (
          <div className="bg-white rounded-2xl border border-line p-8 text-center space-y-4">
            <RefreshCw className="w-8 h-8 text-navy animate-spin mx-auto" />
            <h3 className="text-base font-bold text-navy">
              Connecting to LetGetGo AI Planner...
            </h3>
            <p className="text-xs text-muted max-w-md mx-auto">
              Analyzing Western Ghats highway corridors, ferry transfers, and verified pilot attractions.
            </p>
          </div>
        )}

        {(planResult || streamingDays.length > 0) && (
          <div className="space-y-6">
            {/* AI Mandatory Disclosure Badge */}
            <div className="bg-amber-100/90 border border-amber-300 rounded-xl p-3.5 flex items-start gap-3 text-amber-950 text-xs shadow-xs">
              <Info className="w-4 h-4 text-amber-800 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="font-bold text-amber-950">{MANDATORY_AI_DISCLOSURE}</p>
                <p className="text-amber-900 font-medium">
                  Transfers are fixed rates from our pilot catalogue. Stays and attractions are indicative sample recommendations.
                </p>
              </div>
            </div>

            {/* Plan Header Card */}
            <div className="bg-white rounded-2xl border border-line p-6 shadow-sm space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant="navy">{durationDays} Days</Badge>
                    <Badge variant="default">{groupType}</Badge>
                    <Badge variant="red">{pace} Pace</Badge>
                    <span className="text-xs text-muted">
                      Source: LetGetGo Kerala Pilot Catalogue
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-navy">
                    {planResult?.title || `${durationDays}-Day Kerala Itinerary`}
                  </h2>
                  <p className="text-xs sm:text-sm text-muted max-w-3xl leading-relaxed">
                    {planResult?.summary || "Curated route with verified stops and transparent pricing."}
                  </p>
                </div>

                {/* Actions: Save / Share / Regenerate */}
                <div className="flex items-center gap-2 self-start md:self-center shrink-0">
                  <button
                    type="button"
                    onClick={handleShare}
                    className="p-2.5 rounded-full border border-line bg-white hover:bg-ground text-navy transition-all flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
                    title="Share plan link"
                  >
                    {copiedShare ? (
                      <>
                        <Check className="w-4 h-4 text-green-600" />
                        <span className="text-green-600">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="w-4 h-4 text-navy" />
                        <span>Share</span>
                      </>
                    )}
                  </button>

                  <Link
                    href={`/trip/new?title=${encodeURIComponent(
                      planResult?.title || "Kerala Trip"
                    )}&duration=${durationDays}`}
                    className="px-4 py-2.5 rounded-full bg-navy hover:bg-navy/90 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-all"
                  >
                    <BookmarkPlus className="w-4 h-4" />
                    <span>Save to Trip Space</span>
                  </Link>
                </div>
              </div>

              {/* Budget Strip */}
              {planResult && (() => {
                const parsedBudget = budgetInput.trim() ? Number(budgetInput) : NaN;
                const isAboveBudget =
                  Number.isFinite(parsedBudget) &&
                  parsedBudget > 0 &&
                  planResult.total_estimated_budget_inr > parsedBudget;

                return (
                  <div className="bg-ground rounded-xl p-4 flex flex-col gap-3 border border-line">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-navy font-semibold">
                            Total Estimated Cost:
                          </span>
                          <span className="text-xs font-semibold bg-white border border-line px-2 py-0.5 rounded-full text-navy">
                            {planResult.budget_label === "Editor estimate" &&
                            planResult.generated_by === "deterministic-fallback"
                              ? "Sample"
                              : planResult.budget_label}
                          </span>
                        </div>
                        <p className="text-xl font-extrabold text-navy">
                          ₹ {planResult.total_estimated_budget_inr.toLocaleString("en-IN")}
                        </p>
                      </div>
                      <p className="text-xs text-navy/80 max-w-md font-medium">
                        Includes sample accommodation estimates, daily meal approximations, and sample transfer rates.
                      </p>
                    </div>
                    {isAboveBudget && (
                      <div
                        role="status"
                        data-testid="budget-warning"
                        className="inline-flex items-center gap-2 self-start bg-white border border-red text-red text-xs font-semibold px-3 py-1.5 rounded-lg"
                      >
                        <Info className="w-3.5 h-3.5 text-red shrink-0" />
                        <span>
                          This plan is above your budget (your budget: ₹ {parsedBudget.toLocaleString("en-IN")})
                        </span>
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>

            {/* Day-by-Day Itinerary Cards */}
            <div className="space-y-4">
              <h3 className="text-base font-bold text-navy flex items-center gap-2">
                <Calendar className="w-4 h-4 text-navy" />
                <span>Day-by-Day Schedule</span>
              </h3>

              {streamingDays.map((day) => {
                const isExpanded = expandedDays[day.day_number] ?? true;
                return (
                  <div
                    key={day.day_number}
                    className="bg-white rounded-2xl border border-line shadow-xs overflow-hidden transition-all"
                  >
                    {/* Day Header Trigger */}
                    <button
                      type="button"
                      onClick={() => toggleDayAccordion(day.day_number)}
                      className="w-full text-left px-5 py-4 bg-white hover:bg-ground/50 flex items-center justify-between border-b border-line transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-8 h-8 rounded-full bg-navy text-white flex items-center justify-center text-xs font-bold shrink-0">
                          {day.day_number}
                        </span>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="text-sm font-bold text-navy">
                              {day.title}
                            </h4>
                            <span className="text-xs text-brand-red font-medium">
                              • {day.destination_name}
                            </span>
                          </div>
                          <p className="text-xs text-muted line-clamp-1">
                            {day.summary}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-bold text-navy hidden sm:inline">
                          ₹ {day.daily_budget_estimate_inr.toLocaleString("en-IN")}{" "}
                          <span className="text-muted font-normal">Sample</span>
                        </span>
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4 text-muted" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-muted" />
                        )}
                      </div>
                    </button>

                    {/* Accordion Content */}
                    {isExpanded && (
                      <div className="p-5 space-y-4 bg-white">
                        {/* Transfer Banner if present */}
                        {day.transfer && (
                          <div className="p-3.5 rounded-xl bg-blue-50/80 border border-blue-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5">
                              <Car className="w-4 h-4 text-navy shrink-0" />
                              <div className="text-xs">
                                <span className="font-bold text-navy">
                                  {day.transfer.vehicle_type} Transfer:
                                </span>{" "}
                                <span className="text-navy font-medium">
                                  {day.transfer.from_location} &rarr; {day.transfer.to_location}
                                </span>{" "}
                                <span className="text-navy/80 font-medium">
                                  ({day.transfer.estimated_duration})
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="text-xs font-bold text-navy">
                                ₹ {day.transfer.estimated_price_inr.toLocaleString("en-IN")}
                              </span>
                              <span className="text-[10px] bg-white border border-blue-200 px-1.5 py-0.5 rounded text-navy font-semibold">
                                {day.transfer.price_label}
                              </span>
                              <Link
                                href={`/transfers/book?from=${encodeURIComponent(
                                  day.transfer.from_location
                                )}&to=${encodeURIComponent(
                                  day.transfer.to_location
                                )}&vehicle=${encodeURIComponent(
                                  day.transfer.vehicle_type.toLowerCase()
                                )}`}
                                className="px-3 py-1 rounded-full bg-navy text-white text-xs font-semibold hover:bg-navy/90 transition-colors"
                              >
                                Book Transfer
                              </Link>
                            </div>
                          </div>
                        )}

                        {/* Activities 3-col Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          {[day.morning, day.afternoon, day.evening].map((act, actIdx) => (
                            <div
                              key={actIdx}
                              className="rounded-xl border border-line bg-ground/40 p-3.5 space-y-2 flex flex-col justify-between"
                            >
                              <div className="space-y-1.5">
                                <div className="flex items-center justify-between text-xs">
                                  <span className="font-bold text-navy tracking-tight">
                                    {act.time_slot}
                                  </span>
                                  <span className="text-[10px] uppercase font-bold text-navy bg-white border border-line px-1.5 py-0.5 rounded">
                                    {act.activity_type}
                                  </span>
                                </div>
                                <h5 className="text-xs font-bold text-navy">
                                  {act.title}
                                </h5>
                                <p className="text-xs text-slate-700 leading-relaxed">
                                  {act.description}
                                </p>
                              </div>

                              <div className="pt-2 border-t border-line/60 flex items-center justify-between text-xs">
                                <div>
                                  {act.place_slug ? (
                                    <Link
                                      href={`/destinations/${act.destination_slug}/places/${act.place_slug}`}
                                      className="text-blue-700 hover:underline inline-flex items-center gap-1 font-semibold"
                                    >
                                      <span>Explore Spot</span>
                                      <ArrowRight className="w-3 h-3" />
                                    </Link>
                                  ) : (
                                    <Link
                                      href={`/destinations/${act.destination_slug}`}
                                      className="text-blue-700 hover:underline inline-flex items-center gap-1 font-semibold"
                                    >
                                      <span>{act.destination_name}</span>
                                      <ArrowRight className="w-3 h-3" />
                                    </Link>
                                  )}
                                </div>
                                <div className="text-right">
                                  <span className="font-semibold text-navy">
                                    {act.estimated_cost_inr > 0
                                      ? `₹ ${act.estimated_cost_inr}`
                                      : "Free"}
                                  </span>
                                  <span className="text-[10px] text-slate-600 font-medium block">
                                    {act.cost_label}
                                  </span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Stay Footer if present */}
                        {day.stay && (
                          <div className="p-3.5 rounded-xl bg-ground border border-line flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                            <div className="flex items-center gap-2.5">
                              <Bed className="w-4 h-4 text-brand-red shrink-0" />
                              <div>
                                <span className="font-semibold text-navy">
                                  Overnight in {day.stay.destination_name} ({day.stay.area}):
                                </span>{" "}
                                <span className="text-navy/80 font-medium">{day.stay.stay_name}</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="font-bold text-navy">
                                ₹ {day.stay.price_per_night_inr.toLocaleString("en-IN")}/night
                              </span>
                              <span className="text-[10px] bg-white border border-line px-1.5 py-0.5 rounded text-navy font-semibold">
                                {day.stay.price_label}
                              </span>
                              <Link
                                href={`/stays?destination=${encodeURIComponent(
                                  day.stay.destination_slug
                                )}`}
                                className="px-3 py-1 rounded-full border border-line bg-white hover:bg-line text-navy font-medium transition-colors"
                              >
                                View Stays
                              </Link>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

              {planResult?.shortfall_note && (
                <div
                  data-testid="plan-shortfall-note"
                  className="bg-white rounded-2xl border border-line p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <p className="text-sm text-navy font-medium">
                    {planResult.shortfall_note}
                  </p>
                  <WhatsAppButton
                    options={{
                      phoneNumber: "+919400000000",
                      message: `Hello LetGetGo team, I am planning a trip to ${selectedDestination || "Kerala"} and would like more local place suggestions.`
                    }}
                    variant="primary"
                    size="sm"
                    label="Ask our local desk on WhatsApp"
                    className="rounded-full px-4 py-2 font-semibold bg-red text-white hover:opacity-95 shrink-0"
                  />
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* 6. Contextual WhatsApp Mobile Button */}
      <ContextualWhatsApp destinationName="Kerala Itinerary Planner" />

      {/* 7. Footer */}
      <Footer />
    </div>
  );
}
