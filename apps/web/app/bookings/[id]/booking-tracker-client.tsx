"use client";

import React, { useState } from "react";
import Link from "next/link";
import { PillButton } from "@letgetgo/ui";
import {
  ShieldCheck,
  CheckCircle2,
  Car,
  MapPin,
  Calendar,
  Users,
  Sparkles,
  Phone,
  ArrowRight,
  XCircle,
  FileText
} from "lucide-react";
import type { BookingWithDetails } from "@letgetgo/db";
import { cancelBookingAction } from "../../../lib/transfers";

interface BookingTrackerClientProps {
  booking: BookingWithDetails;
  isDemo?: boolean;
}

const LIFECYCLE_STEPS = [
  { key: "requested", label: "Requested", desc: "Reservation submitted and queued for fleet ops" },
  { key: "confirmed", label: "Confirmed", desc: "Fleet ops confirmed availability and schedule" },
  { key: "driver_assigned", label: "Driver Assigned", desc: "Verified driver and vehicle badge allocated" },
  { key: "in_progress", label: "In Progress", desc: "Pickup underway or journey on road" },
  { key: "completed", label: "Completed", desc: "Passenger arrived safely at destination" }
];

export function BookingTrackerClient({
  booking,
  isDemo = false
}: BookingTrackerClientProps) {
  const [currentBooking, setCurrentBooking] = useState<BookingWithDetails>(booking);
  const [cancelling, setCancelling] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState("Change of travel plans");
  const [actionError, setActionError] = useState<string | null>(null);

  const status = currentBooking.status;
  const isCancelled = status === "cancelled";
  const isCompleted = status === "completed";

  // Derive step index
  const activeStepIndex = isCancelled
    ? -1
    : LIFECYCLE_STEPS.findIndex((s) => s.key === status);

  const handleCancel = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError(null);
    setCancelling(true);

    try {
      const res = await cancelBookingAction(currentBooking.id, cancelReason);
      if (res.success) {
        setCurrentBooking({
          ...currentBooking,
          status: "cancelled",
          cancellation_reason: cancelReason,
          cancelled_at: new Date().toISOString()
        });
        setShowCancelModal(false);
      } else {
        setActionError(res.error || "Unable to cancel booking. Please try again.");
      }
    } catch {
      setActionError("An unexpected error occurred during cancellation.");
    } finally {
      setCancelling(false);
    }
  };

  // Determine review destination and place link for completed journeys
  const destSlug = (currentBooking.route?.slug?.split("-")[1] || "munnar").toLowerCase();
  const samplePlaceSlug = destSlug === "munnar" ? "eravikulam-national-park" : "fort-kochi-beach";

  return (
    <div className="w-full space-y-8">
      {/* Demo Notice Banner if demo */}
      {isDemo && (
        <div
          data-testid="data-source-indicator"
          className="bg-amber-50 border border-amber-200 p-4 rounded-2xl text-xs text-amber-950 flex items-start gap-3"
        >
          <ShieldCheck className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">Sample Booking Confirmation (Demo Mode)</span>
            <p className="text-amber-800 text-[11px] mt-0.5">
              Per AGENTS.md §3b, this is a simulated reservation tracker. No live charge was debited and no live supplier dispatch occurred.
            </p>
          </div>
        </div>
      )}

      {/* Top Header Card */}
      <section className="bg-white rounded-3xl border border-line p-6 sm:p-8 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-mono font-bold text-muted uppercase tracking-wider">
              Booking Ref:
            </span>
            <span className="font-mono text-sm sm:text-base font-extrabold text-navy bg-ground px-3 py-1 rounded-xl border border-line">
              {currentBooking.booking_reference}
            </span>

            {/* Status Pill */}
            {isCancelled ? (
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-red/10 text-red border border-red/20 font-mono">
                Cancelled
              </span>
            ) : isCompleted ? (
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-900 border border-emerald-300 font-mono flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                <span>Completed</span>
              </span>
            ) : (
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-900 border border-blue-200 font-mono uppercase">
                {status.replace("_", " ")}
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy tracking-tight">
            {(currentBooking.route as any)?.origin_name || (currentBooking.route as any)?.originName || "Kerala Origin"}{" "}
            &rarr;{" "}
            {(currentBooking.route as any)?.destination_name || (currentBooking.route as any)?.destinationName || "Kerala Destination"}
          </h1>
          <p className="text-xs sm:text-sm text-ink/70">
            Created on {new Date(currentBooking.created_at).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" })}
          </p>
        </div>

        {/* Payment Summary Box */}
        <div className="bg-ground p-4 rounded-2xl border border-line md:text-right shrink-0">
          <span className="text-[10px] uppercase font-mono text-muted block mb-0.5">
            Total Fixed Fare
          </span>
          <span className="text-2xl font-extrabold text-navy font-mono block">
            ₹{Math.round(currentBooking.total_amount_paise / 100).toLocaleString("en-IN")}
          </span>
          <span className="text-[11px] font-mono text-emerald-700 flex items-center md:justify-end gap-1 mt-0.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Tolls &amp; Parking Included</span>
          </span>
        </div>
      </section>

      {/* Prominent "Write a Verified Review" Banner when Completed */}
      {isCompleted && (
        <section className="bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 border-2 border-emerald-300 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-emerald-800 text-xs font-bold uppercase tracking-wider font-mono">
                <Sparkles className="w-4 h-4 text-emerald-600" />
                <span>Verified Trip Linkage Complete</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-navy">
                Write a Verified Review
              </h2>
              <p className="text-xs sm:text-sm text-ink/80 max-w-2xl leading-relaxed">
                Because your booking status is <strong className="text-navy">Completed</strong>, your review of destinations and attractions in this region will automatically carry the trusted <span className="font-semibold text-emerald-800">&quot;Visited through LetGetGo&quot;</span> badge.
              </p>
            </div>

            <Link
              href={`/kerala/${destSlug}/places/${samplePlaceSlug}?booking_id=${currentBooking.id}`}
              className="shrink-0"
            >
              <PillButton
                variant="primary"
                size="lg"
                className="font-bold shadow-md bg-emerald-700 hover:bg-emerald-800 border-emerald-700"
              >
                <span>Write Verified Review</span>
                <ArrowRight className="w-4 h-4 ml-1.5" />
              </PillButton>
            </Link>
          </div>
        </section>
      )}

      {/* Progress Timeline Tracker */}
      <section className="bg-white rounded-3xl border border-line p-6 sm:p-8 shadow-xs space-y-6">
        <h3 className="text-lg font-bold text-navy border-b border-line pb-3">
          Journey Status Timeline
        </h3>

        {isCancelled ? (
          <div className="p-6 rounded-2xl bg-red/5 border border-red/20 space-y-2 text-center">
            <XCircle className="w-8 h-8 text-red mx-auto" />
            <h4 className="text-base font-bold text-navy">This Reservation Was Cancelled</h4>
            <p className="text-xs text-ink/70 max-w-md mx-auto">
              Reason: {currentBooking.cancellation_reason || "Cancelled by passenger"}
            </p>
            {currentBooking.cancelled_at && (
              <span className="text-[10px] font-mono text-muted block">
                Cancelled on {new Date(currentBooking.cancelled_at).toLocaleString("en-IN")}
              </span>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 relative">
            {LIFECYCLE_STEPS.map((step, idx) => {
              const isPast = idx < activeStepIndex;
              const isCurrent = idx === activeStepIndex;

              return (
                <div
                  key={step.key}
                  className={`p-4 rounded-2xl border transition-all ${
                    isCurrent
                      ? "bg-navy/5 border-navy shadow-xs ring-1 ring-navy"
                      : isPast
                      ? "bg-emerald-50/50 border-emerald-200 text-emerald-950"
                      : "bg-ground border-line text-muted opacity-70"
                  }`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono font-bold ${
                        isCurrent
                          ? "bg-navy text-white"
                          : isPast
                          ? "bg-emerald-600 text-white"
                          : "bg-line text-muted"
                      }`}
                    >
                      {isPast ? "✓" : idx + 1}
                    </span>
                    <span className="font-bold text-xs text-navy">{step.label}</span>
                  </div>
                  <p className="text-[11px] text-ink/70 leading-normal">{step.desc}</p>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Booking Details Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Pickup & Route Particulars */}
        <div className="bg-white rounded-3xl border border-line p-6 sm:p-8 shadow-xs space-y-4">
          <h3 className="text-base font-bold text-navy border-b border-line pb-3">
            Transfer Specifications
          </h3>

          <div className="space-y-3 text-xs">
            <div className="flex items-start gap-3">
              <Calendar className="w-4 h-4 text-muted shrink-0 mt-0.5" />
              <div>
                <span className="text-muted block text-[11px]">Scheduled Pickup Time</span>
                <span className="font-bold text-navy font-mono">
                  {new Date(currentBooking.pickup_datetime_utc).toLocaleString("en-IN", {
                    dateStyle: "medium",
                    timeStyle: "short"
                  })}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-muted shrink-0 mt-0.5" />
              <div>
                <span className="text-muted block text-[11px]">Pickup Location</span>
                <span className="font-bold text-navy">{currentBooking.pickup_address}</span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-red shrink-0 mt-0.5" />
              <div>
                <span className="text-muted block text-[11px]">Drop-off Destination</span>
                <span className="font-bold text-navy">{currentBooking.dropoff_address}</span>
              </div>
            </div>

            {currentBooking.flight_number && (
              <div className="flex items-start gap-3">
                <FileText className="w-4 h-4 text-muted shrink-0 mt-0.5" />
                <div>
                  <span className="text-muted block text-[11px]">Flight / Train Identifier</span>
                  <span className="font-bold text-navy font-mono uppercase">{currentBooking.flight_number}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Vehicle & Passenger Details */}
        <div className="bg-white rounded-3xl border border-line p-6 sm:p-8 shadow-xs space-y-4">
          <h3 className="text-base font-bold text-navy border-b border-line pb-3">
            Vehicle &amp; Passenger
          </h3>

          <div className="space-y-3 text-xs">
            <div className="flex items-start gap-3">
              <Car className="w-4 h-4 text-muted shrink-0 mt-0.5" />
              <div>
                <span className="text-muted block text-[11px]">Vehicle Category</span>
                <span className="font-bold text-navy">
                  {(currentBooking.vehicle as any)?.name || "Verified AC Vehicle"}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Users className="w-4 h-4 text-muted shrink-0 mt-0.5" />
              <div>
                <span className="text-muted block text-[11px]">Party Size &amp; Bags</span>
                <span className="font-bold text-navy font-mono">
                  {currentBooking.passenger_count} Pax • {currentBooking.luggage_count} Bags
                </span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-muted shrink-0 mt-0.5" />
              <div>
                <span className="text-muted block text-[11px]">Lead Passenger Contact</span>
                <span className="font-bold text-navy">
                  {currentBooking.customer_name || "Lead Passenger"} ({currentBooking.customer_phone || "+91 Contact"})
                </span>
              </div>
            </div>

            {/* Cancel Action Button (only if not already completed or cancelled) */}
            {!isCancelled && !isCompleted && (
              <div className="pt-4 border-t border-line">
                <button
                  type="button"
                  onClick={() => setShowCancelModal(true)}
                  className="text-xs text-red hover:underline font-medium"
                >
                  Cancel this reservation
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Cancellation Dialog Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 border border-line shadow-lg space-y-4">
            <h4 className="text-base font-bold text-navy">
              Cancel Transfer Reservation
            </h4>
            <p className="text-xs text-ink/70 leading-relaxed">
              Are you sure you want to cancel booking <strong className="font-mono">{currentBooking.booking_reference}</strong>? 
              Per terms, cancellations up to 12 hours prior to pickup receive a 100% refund.
            </p>

            <form onSubmit={handleCancel} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-navy mb-1">
                  Reason for Cancellation
                </label>
                <select
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-line bg-ground focus:bg-white text-ink"
                >
                  <option value="Change of travel plans">Change of travel plans</option>
                  <option value="Flight / Train rescheduled">Flight / Train rescheduled</option>
                  <option value="Booked alternate transport">Booked alternate transport</option>
                  <option value="Other reason">Other reason</option>
                </select>
              </div>

              {actionError && (
                <div className="p-3 rounded-xl bg-red/10 text-xs text-red border border-red/20">
                  {actionError}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <PillButton
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowCancelModal(false)}
                  disabled={cancelling}
                >
                  Keep Reservation
                </PillButton>
                <PillButton
                  type="submit"
                  variant="primary"
                  size="sm"
                  className="bg-red hover:bg-red/90 border-red text-white"
                  disabled={cancelling}
                >
                  {cancelling ? "Cancelling..." : "Confirm Cancellation"}
                </PillButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
