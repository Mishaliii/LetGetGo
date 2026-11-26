"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Users,
  Calendar,
  Compass,
  ShieldCheck,
  AlertCircle,
  ArrowRight,
  Info,
  IndianRupee,
  Sparkles
} from "lucide-react";
import { Badge } from "@letgetgo/ui";
import { createTripSpaceAction, type CreateTripActionResult } from "../../../lib/trips";

interface CreateTripClientProps {
  initialTitle: string;
  initialDuration: number;
  initialGateway: string;
  initialCorridor: string;
  initialBudget?: number;
  defaultStartDate?: string;
  defaultEndDate?: string;
  isAuthenticated: boolean;
  userEmail: string | null;
  isDbConnected: boolean;
}

const CORRIDOR_OPTIONS = [
  {
    value: "Central Kerala Corridor (Kochi - Munnar - Alappuzha)",
    label: "Central Kerala (Kochi → Munnar → Alappuzha)",
    description: "Colonial harbor, high tea hills & backwater canals"
  },
  {
    value: "Wayanad Wildlife & Mist Peaks (Kozhikode - Vythiri - Sulthan Bathery)",
    label: "Northern Rainforest (Kozhikode → Wayanad)",
    description: "Rainforest passes, wildlife sanctuaries & spice plantations"
  },
  {
    value: "Southern Cliffs & Backwaters (Thiruvananthapuram - Varkala - Kovalam)",
    label: "Southern Coast (Thiruvananthapuram → Varkala → Kovalam)",
    description: "Red laterite cliffs, coastal temples & Arabian Sea beaches"
  },
  {
    value: "Custom Kerala Route",
    label: "Custom Multi-Stop Kerala Itinerary",
    description: "Bespoke combination across heritage, wildlife & coast"
  }
];

export function CreateTripClient({
  initialTitle,
  initialDuration,
  initialGateway,
  initialCorridor,
  initialBudget,
  defaultStartDate,
  defaultEndDate,
  isAuthenticated,
  userEmail,
  isDbConnected
}: CreateTripClientProps) {
  const router = useRouter();

  const [title, setTitle] = useState(
    initialTitle || "Kerala Highlights Group Adventure"
  );
  const [corridor, setCorridor] = useState(
    initialCorridor || (CORRIDOR_OPTIONS[0]?.value ?? "")
  );
  const [durationDays, setDurationDays] = useState(
    isNaN(initialDuration) || initialDuration < 1 ? 5 : initialDuration
  );
  const [groupSize, setGroupSize] = useState(4);
  const [targetBudget, setTargetBudget] = useState<number | undefined>(
    initialBudget || 45000
  );
  const [startDate, setStartDate] = useState(
    defaultStartDate || "2026-12-01"
  );
  const [endDate, setEndDate] = useState(
    defaultEndDate || "2026-12-06"
  );
  const [description, setDescription] = useState(
    initialGateway ? `Trip originating via ${initialGateway} with group coordination.` : ""
  );
  const [dpdpConsent, setDpdpConsent] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleDurationChange = (days: number) => {
    setDurationDays(days);
    if (startDate) {
      const start = new Date(startDate);
      const end = new Date(start.getTime() + 86400000 * days);
      setEndDate(end.toISOString().slice(0, 10));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!title.trim()) {
      setErrorMessage("Please enter a name for your group trip.");
      return;
    }

    if (!dpdpConsent) {
      setErrorMessage("Please accept the group collaboration consent under DPDP guidelines.");
      return;
    }

    setIsSubmitting(true);

    try {
      const result: CreateTripActionResult = await createTripSpaceAction({
        title: title.trim(),
        description: description.trim() || undefined,
        destinationCorridor: corridor,
        durationDays,
        groupSize,
        targetBudgetInr: targetBudget || null,
        startDate: startDate || null,
        endDate: endDate || null,
        dpdpConsent: true
      });

      if (!result.success) {
        setErrorMessage(result.error || "Failed to create trip space. Please check inputs.");
        setIsSubmitting(false);
        return;
      }

      const targetId = result.slug || result.tripId || "demo-kerala-corridor-trip";
      router.push(`/trip/${targetId}`);
    } catch (err: any) {
      setErrorMessage(err?.message || "An unexpected error occurred.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Dev Data Source Indicator */}
      <div className="bg-white border border-line rounded-xl px-4 py-2.5 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <span
            className={`w-2 h-2 rounded-full ${
              isDbConnected ? "bg-emerald-500" : "bg-amber-500"
            }`}
          />
          <span className="font-medium text-navy">
            {isDbConnected
              ? "Connected: Remote Supabase dev DB (trip_spaces & RLS)"
              : "Demo mode: sample data"}
          </span>
        </div>
        <div className="text-slate-700 font-medium">
          {isAuthenticated ? `Signed in as ${userEmail}` : "Guest Explorer Mode"}
        </div>
      </div>

      {/* Header Card */}
      <div className="bg-white rounded-2xl border border-line p-6 sm:p-8 space-y-3 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Badge variant="navy">Trip Space</Badge>
            <span className="text-xs text-slate-700 font-medium">Collaborative Group Hub</span>
          </div>
          {initialTitle && (
            <div className="flex items-center gap-1.5 text-xs text-navy bg-ground border border-line px-3 py-1 rounded-full">
              <Sparkles className="w-3.5 h-3.5 text-navy" />
              <span>Imported from AI Planner</span>
            </div>
          )}
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-navy">
          Create a Shared Group Trip Space
        </h1>
        <p className="text-sm text-slate-700 leading-relaxed max-w-2xl">
          Coordinate day-by-day itineraries across Kerala, link fixed-price verified road transfers, vote on options via polls, and keep group expenses in order.
        </p>

        {!isAuthenticated && (
          <div className="mt-4 p-4 rounded-xl bg-ground border border-line flex items-start gap-3">
            <Info className="w-5 h-5 text-navy shrink-0 mt-0.5" />
            <div className="text-xs text-slate-700 space-y-1">
              <p className="font-semibold text-navy">Exploring as Guest</p>
              <p>
                You can create and preview your group trip space right now in interactive mode. To invite friends with live cloud sync and save persistent changes, you will be prompted to sign in.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Error Banner */}
      {errorMessage && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div className="flex-1 font-medium">{errorMessage}</div>
        </div>
      )}

      {/* Main Form */}
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-line p-6 sm:p-8 space-y-6 shadow-xs">
        {/* Title */}
        <div className="space-y-1.5">
          <label htmlFor="trip-title" className="text-xs font-semibold uppercase tracking-wider text-slate-700">
            Trip Name *
          </label>
          <input
            id="trip-title"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Kerala Monsoon Friends Tour"
            className="w-full px-4 py-3 rounded-xl border border-line bg-white text-ink text-sm font-medium focus:outline-hidden focus:ring-2 focus:ring-navy"
          />
        </div>

        {/* Corridor Selection */}
        <div className="space-y-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
            <Compass className="w-4 h-4 text-navy" />
            <span>Destination Corridor *</span>
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {CORRIDOR_OPTIONS.map((opt) => {
              const selected = corridor === opt.value;
              return (
                <button
                  type="button"
                  key={opt.value}
                  onClick={() => setCorridor(opt.value)}
                  className={`text-left p-4 rounded-xl border transition-all ${
                    selected
                      ? "border-navy bg-ground shadow-xs ring-1 ring-navy"
                      : "border-line bg-white hover:border-navy/50"
                  }`}
                >
                  <p className="font-semibold text-xs text-navy">{opt.label}</p>
                  <p className="text-[11px] text-slate-600 mt-1 leading-snug">{opt.description}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Duration & Group Size Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="trip-duration" className="text-xs font-semibold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-navy" />
              <span>Duration (Days) *</span>
            </label>
            <input
              id="trip-duration"
              type="number"
              min={1}
              max={30}
              required
              value={durationDays}
              onChange={(e) => handleDurationChange(parseInt(e.target.value, 10) || 1)}
              className="w-full px-4 py-2.5 rounded-xl border border-line bg-white text-ink text-sm font-medium focus:outline-hidden focus:ring-2 focus:ring-navy"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="trip-group-size" className="text-xs font-semibold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <Users className="w-4 h-4 text-navy" />
              <span>Group Size (Travelers) *</span>
            </label>
            <input
              id="trip-group-size"
              type="number"
              min={1}
              max={50}
              required
              value={groupSize}
              onChange={(e) => setGroupSize(parseInt(e.target.value, 10) || 1)}
              className="w-full px-4 py-2.5 rounded-xl border border-line bg-white text-ink text-sm font-medium focus:outline-hidden focus:ring-2 focus:ring-navy"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="trip-budget" className="text-xs font-semibold uppercase tracking-wider text-slate-700 flex items-center gap-1">
                <IndianRupee className="w-3.5 h-3.5 text-navy" />
                <span>Target Budget (INR)</span>
              </label>
              <span className="text-[10px] text-slate-800 font-medium bg-ground px-1.5 py-0.5 rounded border border-line">
                Editor estimate
              </span>
            </div>
            <input
              id="trip-budget"
              type="number"
              step={1000}
              placeholder="e.g. 45000"
              value={targetBudget || ""}
              onChange={(e) =>
                setTargetBudget(e.target.value ? parseInt(e.target.value, 10) : undefined)
              }
              className="w-full px-4 py-2.5 rounded-xl border border-line bg-white text-ink text-sm font-medium focus:outline-hidden focus:ring-2 focus:ring-navy"
            />
          </div>
        </div>

        {/* Date Ranges */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="trip-start-date" className="text-xs font-semibold uppercase tracking-wider text-slate-700">
              Start Date
            </label>
            <input
              id="trip-start-date"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-line bg-white text-ink text-sm font-medium focus:outline-hidden focus:ring-2 focus:ring-navy"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="trip-end-date" className="text-xs font-semibold uppercase tracking-wider text-slate-700">
              End Date
            </label>
            <input
              id="trip-end-date"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-line bg-white text-ink text-sm font-medium focus:outline-hidden focus:ring-2 focus:ring-navy"
            />
          </div>
        </div>

        {/* Description / Notes */}
        <div className="space-y-1.5">
          <label htmlFor="trip-description" className="text-xs font-semibold uppercase tracking-wider text-slate-700">
            Initial Trip Overview / Notes
          </label>
          <textarea
            id="trip-description"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Key preferences, flight arrival details, or group interests..."
            className="w-full px-4 py-2.5 rounded-xl border border-line bg-white text-ink text-sm font-medium focus:outline-hidden focus:ring-2 focus:ring-navy"
          />
        </div>

        {/* DPDP Consent Checkbox - Mandated Unchecked by Default */}
        <div className="pt-2 border-t border-line">
          <label htmlFor="trip-dpdp-consent" className="flex items-start gap-3 cursor-pointer">
            <input
              id="trip-dpdp-consent"
              type="checkbox"
              required
              checked={dpdpConsent}
              onChange={(e) => setDpdpConsent(e.target.checked)}
              className="mt-1 w-4 h-4 rounded border-line text-navy focus:ring-navy"
            />
            <span className="text-xs text-slate-700 leading-relaxed">
              I agree to group trip collaboration and authorize shared itinerary view, poll participation, and expense aggregation with invited members under DPDP Act guidelines. Zero card or payment credentials will ever be collected or stored in Trip Space.
            </span>
          </label>
        </div>

        {/* Action Button */}
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-slate-700">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Strict Row Level Security enabled for member data isolation</span>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full sm:w-auto px-6 py-3 rounded-full bg-navy hover:bg-navy/90 text-white text-xs font-semibold shadow-xs flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            {isSubmitting ? (
              <span>Creating Trip Space...</span>
            ) : (
              <>
                <span>Launch Group Trip Space</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
