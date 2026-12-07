"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { Header, CategoryPills, Breadcrumb, Footer } from "@letgetgo/ui";
import { DemoBanner } from "../../../../components/demo-banner";
import { ContextualWhatsApp } from "../../../../components/contextual-whatsapp";
import { submitRealStayRequestAction } from "../../../../lib/stays-detail";
import {
  calculateStayPrice,
  formatFlightDateReadable,
  type HotelProperty,
  type RoomOption
} from "@letgetgo/db";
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
  guestName: z.string().trim().min(2, "Primary guest name must be at least 2 characters"),
  email: z.string().trim().email("Please enter a valid email address"),
  phone: z
    .string()
    .trim()
    .min(10, "Please enter a valid phone number")
    .regex(/^\+?[1-9]\d{9,14}$/, "Enter a valid E.164 phone number (e.g. +919400000000)"),
  specialRequests: z.string().max(250).optional(),
  acceptTerms: z.literal(true, {
    message: "You must accept the plain cancellation & refund terms to proceed."
  }),
  marketingConsent: z.boolean().optional()
});

export type StayBookingFormData = z.infer<typeof stayBookingSchema>;

type ValidatedField = "guestName" | "email" | "phone" | "acceptTerms";

interface BookClientProps {
  property: HotelProperty;
  room: RoomOption;
  checkin: string;
  checkout: string;
  guests: number;
  savedProfile?: { name: string; email: string; phone: string };
}

function createDemoStayReference(slug: string, nights: number): string {
  const prefix = slug.replace(/[^a-z0-9]/gi, "").slice(0, 4).toUpperCase() || "STAY";
  const checksum = String(nights).padStart(2, "0");
  return `DEMO-STAY-${prefix}-${checksum}`;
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
    if (Number.isNaN(s) || Number.isNaN(e) || e <= s) return 1;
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

  const [touched, setTouched] = useState<Partial<Record<ValidatedField, boolean>>>({});
  const [errors, setErrors] = useState<Partial<Record<ValidatedField, string>>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [requiresSignIn, setRequiresSignIn] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateSingleField = (
    field: ValidatedField,
    nextData: typeof formData
  ): string | undefined => {
    const singleSchema = stayBookingSchema.shape[field];
    const res = singleSchema.safeParse(nextData[field]);
    if (res.success) return undefined;
    return res.error.issues[0]?.message;
  };

  const handleFieldChange = (
    field: ValidatedField,
    value: string | boolean
  ) => {
    const nextData = { ...formData, [field]: value };
    setFormData(nextData);
    setSubmitError(null);
    if (touched[field]) {
      const msg = validateSingleField(field, nextData);
      setErrors((prev) => ({ ...prev, [field]: msg }));
    }
  };

  const handleFieldBlur = (field: ValidatedField) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const msg = validateSingleField(field, formData);
    setErrors((prev) => ({ ...prev, [field]: msg }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setRequiresSignIn(false);

    const result = stayBookingSchema.safeParse(formData);
    if (!result.success) {
      const errMap: Partial<Record<ValidatedField, string>> = {};
      result.error.issues.forEach((issue) => {
        const key = issue.path[0] as ValidatedField | undefined;
        if (key && !errMap[key]) errMap[key] = issue.message;
      });
      setTouched({
        guestName: true,
        email: true,
        phone: true,
        acceptTerms: true
      });
      setErrors(errMap);
      setSubmitError("Please fix the highlighted guest, contact, and policy fields.");
      return;
    }

    setIsSubmitting(true);

    if (property.isDemo) {
      const demoRef = createDemoStayReference(property.slug, nights);
      const query = new URLSearchParams({
        mode: "demo",
        ref: demoRef,
        property: property.slug,
        name: property.name,
        seller: property.seller.name,
        room: room.name,
        checkin,
        checkout,
        nights: String(nights),
        guest: result.data.guestName,
        total: String(priceBreakdown.totalInr)
      });
      router.push(`/stays/confirmation?${query.toString()}`);
      return;
    }

    const realResult = await submitRealStayRequestAction({
      propertySlug: property.slug,
      propertyName: property.name,
      roomId: room.id,
      roomName: room.name,
      sellerName: property.seller.name,
      checkin,
      checkout,
      guests,
      totalInr: priceBreakdown.totalInr,
      guestName: result.data.guestName,
      email: result.data.email,
      phone: result.data.phone,
      specialRequests: result.data.specialRequests,
      acceptTerms: result.data.acceptTerms,
      marketingConsent: result.data.marketingConsent
    });

    if (!realResult.success) {
      setIsSubmitting(false);
      setRequiresSignIn(Boolean(realResult.requiresAuth));
      setSubmitError(realResult.error || "Unable to submit your stay booking request.");
      return;
    }

    const query = new URLSearchParams({
      mode: "request",
      ref: realResult.requestRef || "LGG-STAY-REQ",
      property: property.slug,
      name: property.name,
      seller: property.seller.name,
      room: room.name,
      checkin,
      checkout,
      nights: String(nights),
      guest: result.data.guestName,
      total: String(priceBreakdown.totalInr)
    });
    router.push(`/stays/confirmation?${query.toString()}`);
  };

  const readableCheckin = formatFlightDateReadable(checkin);
  const readableCheckout = formatFlightDateReadable(checkout);

  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between selection:bg-navy selection:text-white w-full overflow-x-hidden font-poppins">
      <Header variant="inner" activePath="/stays" />
      <CategoryPills activeCategory="hotels" />

      {property.isDemo && (
        <DemoBanner itemType="stay fares or room availability" />
      )}

      {/* Breadcrumb row */}
      <div className="bg-white border-b border-line px-4 sm:px-6 lg:px-10 py-3">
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
            href={`/stays/${property.slug}?tab=rooms`}
            className="text-navy font-semibold hover:underline hidden sm:inline"
          >
            &larr; Back to {property.name}
          </Link>
        </div>
      </div>

      <main className="w-full flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-8">
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-navy">
            Review Stay Details &amp; Guest Information
          </h1>
          <p className="text-xs text-muted mt-1">
            {property.isDemo
              ? "Demo Mode Checkout \u2022 No payment card collected \u2022 Sample closing confirmation"
              : "Request & Ops Confirmation Flow \u2022 Razorpay checkout activates after supplier confirmation"}
          </p>
        </div>

        <form
          noValidate
          onSubmit={handleSubmit}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          {/* Left Column: Guest Details & Payment Info */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-line shadow-xs space-y-5">
              <div className="flex items-center gap-2 pb-3 border-b border-line">
                <Users className="w-5 h-5 text-red" aria-hidden="true" />
                <h2 className="text-base font-bold text-navy">Guest Details</h2>
              </div>

              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="stay-guest-name"
                    className="text-xs font-semibold text-navy uppercase tracking-wider block mb-1"
                  >
                    Primary Guest Full Name *
                  </label>
                  <input
                    id="stay-guest-name"
                    name="guestName"
                    type="text"
                    autoComplete="name"
                    value={formData.guestName}
                    placeholder="First and last name"
                    aria-invalid={Boolean(errors.guestName)}
                    aria-describedby={errors.guestName ? "err-guest-name" : undefined}
                    onBlur={() => handleFieldBlur("guestName")}
                    onChange={(e) => handleFieldChange("guestName", e.target.value)}
                    className={`w-full h-11 px-3.5 text-sm rounded-xl border bg-ground/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy transition-all ${
                      errors.guestName ? "border-red ring-1 ring-red" : "border-line"
                    }`}
                  />
                  {errors.guestName && (
                    <p id="err-guest-name" className="text-xs text-red mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.guestName}</span>
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="stay-guest-email"
                      className="text-xs font-semibold text-navy uppercase tracking-wider block mb-1"
                    >
                      Email Address *
                    </label>
                    <input
                      id="stay-guest-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={formData.email}
                      placeholder="you@domain.com"
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? "err-guest-email" : undefined}
                      onBlur={() => handleFieldBlur("email")}
                      onChange={(e) => handleFieldChange("email", e.target.value)}
                      className={`w-full h-11 px-3.5 text-sm rounded-xl border bg-ground/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy transition-all ${
                        errors.email ? "border-red ring-1 ring-red" : "border-line"
                      }`}
                    />
                    {errors.email && (
                      <p id="err-guest-email" className="text-xs text-red mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.email}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="stay-guest-phone"
                      className="text-xs font-semibold text-navy uppercase tracking-wider block mb-1"
                    >
                      Phone Number (E.164) *
                    </label>
                    <input
                      id="stay-guest-phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      value={formData.phone}
                      placeholder="+91XXXXXXXXXX"
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={errors.phone ? "err-guest-phone" : undefined}
                      onBlur={() => handleFieldBlur("phone")}
                      onChange={(e) => handleFieldChange("phone", e.target.value)}
                      className={`w-full h-11 px-3.5 text-sm rounded-xl border bg-ground/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy transition-all ${
                        errors.phone ? "border-red ring-1 ring-red" : "border-line"
                      }`}
                    />
                    {errors.phone && (
                      <p id="err-guest-phone" className="text-xs text-red mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.phone}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="stay-special-requests"
                    className="text-xs font-semibold text-navy uppercase tracking-wider block mb-1"
                  >
                    Special Requests (Optional)
                  </label>
                  <textarea
                    id="stay-special-requests"
                    rows={2}
                    value={formData.specialRequests}
                    placeholder="Early arrival note, accessibility request, or dietary preferences."
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, specialRequests: e.target.value }))
                    }
                    className="w-full p-3 text-sm rounded-xl border border-line bg-ground/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy transition-all"
                  />
                </div>
              </div>
            </div>

            {/* Payment Method Panel (no card, CVV, or bank inputs collected) */}
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-line shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-line">
                <div className="flex items-center gap-2">
                  <Lock className="w-5 h-5 text-navy" aria-hidden="true" />
                  <h2 className="text-base font-bold text-navy">
                    Payment Method {property.isDemo ? "(Demo Sample)" : "(Razorpay Overlay)"}
                  </h2>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-navy/10 text-navy uppercase">
                  No Card Fields
                </span>
              </div>

              <div className="p-4 rounded-xl bg-ground border border-line text-xs text-ink space-y-1.5">
                <p className="font-semibold text-navy">
                  {property.isDemo
                    ? "Sample reservation preview — no card or bank details collected"
                    : "Request first, pay via Razorpay after ops confirmation"}
                </p>
                <p className="text-muted">
                  LetGetGo never collects card numbers, CVV, or bank account fields on this page.
                  Real bookings are confirmed by ops / supplier before opening Razorpay Checkout.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 opacity-60 pointer-events-none">
                <div className="p-3.5 rounded-xl border border-navy bg-ground/60 flex items-center gap-3">
                  <Smartphone className="w-5 h-5 text-navy" aria-hidden="true" />
                  <div>
                    <strong className="text-xs block text-navy">UPI / QR</strong>
                    <span className="text-[10px] text-muted">Razorpay UPI</span>
                  </div>
                </div>
                <div className="p-3.5 rounded-xl border border-line bg-white flex items-center gap-3">
                  <CreditCard className="w-5 h-5 text-muted" aria-hidden="true" />
                  <div>
                    <strong className="text-xs block text-navy">Cards</strong>
                    <span className="text-[10px] text-muted">Hosted Razorpay overlay</span>
                  </div>
                </div>
                <div className="p-3.5 rounded-xl border border-line bg-white flex items-center gap-3">
                  <Building className="w-5 h-5 text-muted" aria-hidden="true" />
                  <div>
                    <strong className="text-xs block text-navy">Netbanking</strong>
                    <span className="text-[10px] text-muted">Hosted Razorpay overlay</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Terms & Consent Checkboxes */}
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-line shadow-xs space-y-4">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  name="acceptTerms"
                  checked={formData.acceptTerms}
                  onBlur={() => handleFieldBlur("acceptTerms")}
                  onChange={(e) => handleFieldChange("acceptTerms", e.target.checked)}
                  className="w-4 h-4 mt-0.5 rounded border-line text-navy focus:ring-navy cursor-pointer"
                />
                <span className="text-xs text-ink leading-normal">
                  <strong className="text-navy">
                    I accept the plain cancellation &amp; refund terms:{" "}
                  </strong>
                  {property.cancellationPolicy.summary}
                </span>
              </label>
              {errors.acceptTerms && (
                <p className="text-xs text-red flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{errors.acceptTerms}</span>
                </p>
              )}

              <label className="flex items-start gap-3 cursor-pointer pt-3 border-t border-line">
                <input
                  type="checkbox"
                  name="marketingConsent"
                  checked={formData.marketingConsent}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, marketingConsent: e.target.checked }))
                  }
                  className="w-4 h-4 mt-0.5 rounded border-line text-navy focus:ring-navy cursor-pointer"
                />
                <span className="text-xs text-muted leading-normal">
                  Optional: Send curated Kerala travel updates via WhatsApp/email (DPDP Act
                  consent, unchecked by default).
                </span>
              </label>
            </div>
          </div>

          {/* Right Column: Sticky Stay & Fare Summary */}
          <aside className="lg:col-span-4 bg-white p-6 rounded-2xl border border-line shadow-xs space-y-5 sticky top-6">
            <div className="flex items-center justify-between pb-3 border-b border-line">
              <span className="text-xs font-bold text-navy uppercase tracking-wider">
                Booking Summary
              </span>
              {property.isDemo && (
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red/10 text-red">
                  Sample
                </span>
              )}
            </div>

            <div>
              <span className="text-[11px] font-bold text-navy/80 uppercase tracking-wider">
                {property.destination} &bull; {property.propertyType}
              </span>
              <h3 className="text-base font-bold text-navy mt-0.5">{property.name}</h3>
              <p className="text-xs text-muted mt-1">{property.area}</p>
            </div>

            <div className="p-3.5 rounded-xl bg-ground border border-line space-y-2 text-xs">
              <div className="flex justify-between text-muted">
                <span>Room:</span>
                <strong className="text-navy text-right">{room.name}</strong>
              </div>
              <div className="flex justify-between text-muted">
                <span>Check-in:</span>
                <strong className="text-navy">{readableCheckin}</strong>
              </div>
              <div className="flex justify-between text-muted">
                <span>Check-out:</span>
                <strong className="text-navy">{readableCheckout}</strong>
              </div>
              <div className="flex justify-between text-muted">
                <span>Duration:</span>
                <strong className="text-navy">
                  {nights} {nights === 1 ? "night" : "nights"}
                </strong>
              </div>
              <div className="flex justify-between text-muted">
                <span>Guests:</span>
                <strong className="text-navy">
                  {guests} {guests === 1 ? "guest" : "guests"}
                </strong>
              </div>
            </div>

            <div className="space-y-2 text-xs pt-2">
              <div className="flex justify-between text-muted">
                <span>Base Fare ({nights}n):</span>
                <span>
                  &#8377;{(priceBreakdown.baseFarePaise / 100).toLocaleString("en-IN")}
                </span>
              </div>
              <div className="flex justify-between text-muted">
                <span>Taxes &amp; Fees (12% GST):</span>
                <span>
                  &#8377;{(priceBreakdown.taxesPaise / 100).toLocaleString("en-IN")}
                </span>
              </div>
              <div className="pt-2 border-t border-line flex justify-between items-baseline font-bold">
                <span className="text-navy text-sm">Total Amount:</span>
                <span className="text-2xl text-navy">
                  &#8377;{priceBreakdown.totalInr.toLocaleString("en-IN")}
                </span>
              </div>
            </div>

            {submitError && (
              <div
                role="alert"
                className="p-3 rounded-xl bg-red/10 border border-red/30 text-xs text-red space-y-2"
              >
                <p className="font-semibold">{submitError}</p>
                {requiresSignIn && (
                  <Link
                    href={`/sign-in?next=${encodeURIComponent(
                      `/stays/${property.slug}/book?room=${room.id}&checkin=${checkin}&checkout=${checkout}&guests=${guests}`
                    )}`}
                    className="inline-block px-3 py-1.5 rounded-full bg-navy text-white text-[11px] font-bold"
                  >
                    Sign in to continue
                  </Link>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-12 rounded-full bg-gradient-brand text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm hover:opacity-95 transition-opacity disabled:opacity-70 cursor-pointer"
            >
              <span>
                {isSubmitting
                  ? "Submitting..."
                  : property.isDemo
                  ? "Complete Demo Booking"
                  : "Submit Booking Request"}
              </span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <div className="pt-2 border-t border-line space-y-2 text-[11px] text-muted">
              <div className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-navy shrink-0 mt-0.5" aria-hidden="true" />
                <span>{property.cancellationPolicy.summary}</span>
              </div>
              <p className="text-[11px] text-muted">
                Seller: <strong className="text-navy">{property.seller.name}</strong>.{" "}
                {property.seller.disclosure}. All fares in INR.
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
