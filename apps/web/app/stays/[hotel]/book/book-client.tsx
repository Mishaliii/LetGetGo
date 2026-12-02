"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { Header, Breadcrumb, Footer } from "@letgetgo/ui";
import { DemoBanner } from "../../../../components/demo-banner";
import { ContextualWhatsApp } from "../../../../components/contextual-whatsapp";
import type { HotelProperty, RoomOption } from "@letgetgo/db";
import { calculateStayPrice } from "@letgetgo/db";
import {
  Users,
  ShieldCheck,
  CreditCard,
  Building,
  Smartphone,
  Lock,
  ArrowRight,
  AlertCircle
} from "lucide-react";

export const stayBookingSchema = z.object({
  guestName: z.string().min(2, "Primary guest name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  phone: z
    .string()
    .min(10, "Please enter a valid phone number")
    .regex(/^\+?[0-9]{10,15}$/, "Enter a valid E.164 phone number (e.g. +919400000000)"),
  specialRequests: z.string().max(250).optional(),
  acceptTerms: z.literal(true, {
    message: "You must accept the plain cancellation & refund terms to proceed."
  }),
  marketingConsent: z.boolean().optional()
});

export type StayBookingFormData = z.infer<typeof stayBookingSchema>;

interface BookClientProps {
  property: HotelProperty;
  room: RoomOption;
  checkin: string;
  checkout: string;
  guests: number;
  savedProfile?: { name: string; email: string; phone: string };
}

export function StayBookClient({
  property,
  room,
  checkin,
  checkout,
  guests,
  savedProfile
}: BookClientProps) {
  const router = useRouter();

  const calculateNights = (startStr: string, endStr: string) => {
    const s = new Date(startStr).getTime();
    const e = new Date(endStr).getTime();
    if (isNaN(s) || isNaN(e) || e <= s) return 1;
    return Math.max(1, Math.round((e - s) / (1000 * 60 * 60 * 24)));
  };

  const nights = calculateNights(checkin, checkout);
  const priceBreakdown = calculateStayPrice(room, nights, 1);

  const [formData, setFormData] = useState({
    guestName: savedProfile?.name || "",
    email: savedProfile?.email || "",
    phone: savedProfile?.phone || "",
    specialRequests: "",
    acceptTerms: false,
    marketingConsent: false
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const result = stayBookingSchema.safeParse(formData);
    if (!result.success) {
      const errMap: Record<string, string> = {};
      result.error.issues.forEach((issue) => {
        const field = issue.path[0];
        if (field) errMap[field.toString()] = issue.message;
      });
      setErrors(errMap);
      return;
    }

    setIsSubmitting(true);

    // Simulate instant demo checkout submission (no payment, no database writes)
    const demoRef = `DEMO-STAY-${Math.floor(100000 + Math.random() * 900000)}`;
    const query = new URLSearchParams({
      ref: demoRef,
      property: property.slug,
      name: property.name,
      room: room.name,
      checkin,
      checkout,
      nights: String(nights),
      guest: result.data.guestName,
      total: String(priceBreakdown.totalInr)
    });

    router.push(`/stays/confirmation?${query.toString()}`);
  };

  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between selection:bg-navy selection:text-white w-full overflow-x-hidden font-poppins">
      <Header variant="inner" activePath="/stays" />

      {property.isDemo && (
        <DemoBanner itemType="stay fares or room availability" />
      )}

      {/* Breadcrumb row */}
      <div className="bg-white border-b border-line px-4 sm:px-6 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between text-xs text-muted">
          <Breadcrumb
            items={[
              { label: "Home", href: "/" },
              { label: "Stays", href: "/stays" },
              { label: property.name, href: `/stays/${property.slug}` },
              { label: "Book Stay" }
            ]}
          />
          <Link
            href={`/stays/${property.slug}`}
            className="text-navy font-semibold hover:underline hidden sm:inline"
          >
            &larr; Back to {property.name}
          </Link>
        </div>
      </div>

      <main className="w-full flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy">
            Review Stay Details &amp; Guest Information
          </h1>
          <p className="text-xs text-muted mt-1">
            Demo Mode Checkout &bull; No payment card collected &bull; Instant simulation confirmation
          </p>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* ============================================================== */}
          {/* Left Column: Guest Details & Payment Method Selection (8 cols) */}
          {/* ============================================================== */}
          <div className="lg:col-span-8 space-y-6">
            {/* 1. Guest Information Card */}
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-line shadow-sm space-y-5">
              <div className="flex items-center gap-2 pb-3 border-b border-line">
                <Users className="w-5 h-5 text-red" />
                <h2 className="text-base font-bold text-navy">Guest Details</h2>
              </div>

              <div className="space-y-4">
                <div>
                  <label htmlFor="stay-guest-name" className="text-xs font-semibold text-navy uppercase tracking-wider block mb-1">
                    Primary Guest Full Name *
                  </label>
                  <input
                    id="stay-guest-name"
                    name="guestName"
                    type="text"
                    autoComplete="name"
                    value={formData.guestName}
                    placeholder="Full name"
                    onChange={(e) => setFormData({ ...formData, guestName: e.target.value })}
                    className={`w-full h-11 px-3.5 text-sm rounded-xl border bg-ground/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy transition-all ${
                      errors.guestName ? "border-red ring-1 ring-red" : "border-line"
                    }`}
                  />
                  {errors.guestName && (
                    <p className="text-xs text-red mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" /> {errors.guestName}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="stay-guest-email" className="text-xs font-semibold text-navy uppercase tracking-wider block mb-1">
                      Email Address *
                    </label>
                    <input
                      id="stay-guest-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={formData.email}
                      placeholder="name@example.com"
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className={`w-full h-11 px-3.5 text-sm rounded-xl border bg-ground/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy transition-all ${
                        errors.email ? "border-red ring-1 ring-red" : "border-line"
                      }`}
                    />
                    {errors.email && (
                      <p className="text-xs text-red mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" /> {errors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="stay-guest-phone" className="text-xs font-semibold text-navy uppercase tracking-wider block mb-1">
                      Phone Number (E.164) *
                    </label>
                    <input
                      id="stay-guest-phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      value={formData.phone}
                      placeholder="+91XXXXXXXXXX"
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className={`w-full h-11 px-3.5 text-sm rounded-xl border bg-ground/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy transition-all ${
                        errors.phone ? "border-red ring-1 ring-red" : "border-line"
                      }`}
                    />
                    {errors.phone && (
                      <p className="text-xs text-red mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" /> {errors.phone}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-navy uppercase tracking-wider block mb-1">
                    Special Requests (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={formData.specialRequests}
                    placeholder="Early check-in request, dietary preferences, or quiet room request."
                    onChange={(e) => setFormData({ ...formData, specialRequests: e.target.value })}
                    className="w-full p-3 text-sm rounded-xl border border-line bg-ground/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy transition-all"
                  />
                </div>
              </div>
            </div>

            {/* 2. Choose Payment Method (Sample / Disabled in Demo Mode) */}
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-line shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-line">
                <div className="flex items-center gap-2">
                  <Lock className="w-5 h-5 text-navy" />
                  <h2 className="text-base font-bold text-navy">Payment Method (Demo Mode)</h2>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-navy/10 text-navy uppercase">
                  No Card Required
                </span>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-2">
                <p className="font-semibold text-navy">
                  AGENTS.md &sect;0b.6 &amp; &sect;3b Compliance:
                </p>
                <p>
                  Our site never builds card, CVV, expiry, or bank account fields. In production, payment is processed securely via the Razorpay checkout overlay after operational host confirmation. In demo mode, this checkout takes zero payment.
                </p>
              </div>

              {/* Sample Payment Options */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 opacity-60 pointer-events-none">
                <div className="p-3.5 rounded-xl border-2 border-navy bg-navy/5 flex items-center gap-3">
                  <Smartphone className="w-5 h-5 text-navy" />
                  <div>
                    <strong className="text-xs block text-navy">UPI / QR</strong>
                    <span className="text-[10px] text-muted">GPay, PhonePe, Paytm</span>
                  </div>
                </div>
                <div className="p-3.5 rounded-xl border border-line bg-white flex items-center gap-3">
                  <CreditCard className="w-5 h-5 text-muted" />
                  <div>
                    <strong className="text-xs block text-navy">Cards (Razorpay)</strong>
                    <span className="text-[10px] text-muted">Visa, Mastercard, RuPay</span>
                  </div>
                </div>
                <div className="p-3.5 rounded-xl border border-line bg-white flex items-center gap-3">
                  <Building className="w-5 h-5 text-muted" />
                  <div>
                    <strong className="text-xs block text-navy">Netbanking</strong>
                    <span className="text-[10px] text-muted">All major Indian banks</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Consent & Mandatory Terms Checkboxes */}
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-line shadow-sm space-y-4">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.acceptTerms}
                  onChange={(e) => setFormData({ ...formData, acceptTerms: e.target.checked })}
                  className="w-4 h-4 mt-0.5 rounded border-line text-navy focus:ring-navy cursor-pointer"
                />
                <span className="text-xs text-slate-700 leading-normal">
                  <strong className="text-navy">I accept the stay cancellation and refund policy: </strong>
                  {property.cancellationPolicy.summary} (Mandatory)
                </span>
              </label>
              {errors.acceptTerms && (
                <p className="text-xs text-red flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" /> {errors.acceptTerms}
                </p>
              )}

              <label className="flex items-start gap-3 cursor-pointer pt-3 border-t border-line">
                <input
                  type="checkbox"
                  checked={formData.marketingConsent}
                  onChange={(e) => setFormData({ ...formData, marketingConsent: e.target.checked })}
                  className="w-4 h-4 mt-0.5 rounded border-line text-navy focus:ring-navy cursor-pointer"
                />
                <span className="text-xs text-muted leading-normal">
                  Keep me updated with curated Kerala itineraries and special stay offers via WhatsApp/email. (DPDP Act aware &bull; Optional, unchecked by default)
                </span>
              </label>
            </div>
          </div>

          {/* ============================================================== */}
          {/* Right Column: Sticky Stay & Fare Summary (4 cols) */}
          {/* ============================================================== */}
          <aside className="lg:col-span-4 bg-white p-6 rounded-2xl border border-line shadow-sm space-y-5 sticky top-6">
            <div className="flex items-center justify-between pb-3 border-b border-line">
              <span className="text-xs font-bold text-navy uppercase tracking-wider">
                Booking Summary
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red/10 text-red">
                Sample
              </span>
            </div>

            <div>
              <span className="text-[11px] font-bold text-navy/70 uppercase tracking-wider">
                {property.destination} &bull; {property.propertyType}
              </span>
              <h3 className="text-base font-bold text-navy mt-0.5">
                {property.name}
              </h3>
              <p className="text-xs text-muted mt-1">{property.area}</p>
            </div>

            <div className="p-3.5 rounded-xl bg-ground border border-line space-y-2 text-xs">
              <div className="flex justify-between text-muted">
                <span>Room:</span>
                <strong className="text-navy text-right">{room.name}</strong>
              </div>
              <div className="flex justify-between text-muted">
                <span>Check-in:</span>
                <strong className="text-navy">{checkin}</strong>
              </div>
              <div className="flex justify-between text-muted">
                <span>Check-out:</span>
                <strong className="text-navy">{checkout}</strong>
              </div>
              <div className="flex justify-between text-muted">
                <span>Duration:</span>
                <strong className="text-navy">{nights} {nights === 1 ? "night" : "nights"}</strong>
              </div>
              <div className="flex justify-between text-muted">
                <span>Guests:</span>
                <strong className="text-navy">{guests} {guests === 1 ? "guest" : "guests"}</strong>
              </div>
            </div>

            {/* Price Breakdown */}
            <div className="space-y-2 text-xs pt-2">
              <div className="flex justify-between text-muted">
                <span>Base Fare ({nights}n):</span>
                <span>₹{(priceBreakdown.baseFarePaise / 100).toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between text-muted">
                <span>Taxes &amp; Fees (12% GST):</span>
                <span>₹{(priceBreakdown.taxesPaise / 100).toLocaleString("en-IN")}</span>
              </div>
              <div className="pt-2 border-t border-line flex justify-between items-baseline font-bold">
                <span className="text-navy text-sm">Total Amount:</span>
                <span className="text-2xl text-navy">
                  ₹{priceBreakdown.totalInr.toLocaleString("en-IN")}
                </span>
              </div>
            </div>

            {/* Complete Demo Booking Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-12 rounded-xl bg-navy hover:bg-navy/90 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-all active:scale-[0.99] disabled:opacity-70"
            >
              <span>{isSubmitting ? "Simulating Booking..." : "Confirm Demo Booking"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="pt-2 border-t border-line space-y-2 text-[11px] text-muted">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Simulated demo reservation: no payment charged.</span>
              </div>
              <p className="text-[10px] text-slate-500">
                Seller: {property.seller.name}. All sample fares in INR.
              </p>
            </div>
          </aside>
        </form>
      </main>

      <ContextualWhatsApp destinationName={property.destination} isBookingPage={true} />
      <Footer />
    </div>
  );
}
