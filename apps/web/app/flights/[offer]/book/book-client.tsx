"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { Header, CategoryPills, Footer } from "@letgetgo/ui";
import { DemoBanner } from "../../../../components/demo-banner";
import { ContextualWhatsApp } from "../../../../components/contextual-whatsapp";
import type { FlightOffer } from "@letgetgo/db";
import {
  AlertCircle,
  Check,
  Lock,
  ArrowLeft,
  ArrowRight,
  Loader2,
  ShieldCheck
} from "lucide-react";

const passengersStepSchema = z.object({
  contactName: z.string().trim().min(2, "Contact name must be at least 2 characters"),
  email: z.string().trim().email("Please enter a valid email address"),
  phone: z
    .string()
    .trim()
    .regex(/^\+[1-9][0-9]{9,14}$/, "Enter mobile number with country code, e.g. +919876543210"),
  passengerFirstName: z.string().trim().min(2, "First / given name is required"),
  passengerLastName: z.string().trim().min(1, "Last / family name is required"),
  dateOfBirth: z.string().trim().min(1, "Date of birth is required"),
  gender: z.enum(["male", "female", "other"], { message: "Please select gender" })
});

const reviewStepSchema = z.object({
  acceptTerms: z.literal(true, {
    message: "Please accept the cancellation and refund terms before continuing."
  })
});

type BookingField = keyof z.infer<typeof passengersStepSchema> | "acceptTerms";

interface BookingFormState {
  contactName: string;
  email: string;
  phone: string;
  passengerFirstName: string;
  passengerLastName: string;
  dateOfBirth: string;
  gender: "" | "male" | "female" | "other";
  acceptTerms: boolean;
  marketingConsent: boolean;
}

interface BookClientProps {
  offer: FlightOffer;
  pax?: number;
  savedProfile?: { name: string; email: string; phone: string };
}

type StepNumber = 1 | 2 | 3;

const STEPS: Array<{ step: StepNumber; label: string }> = [
  { step: 1, label: "Passengers" },
  { step: 2, label: "Review" },
  { step: 3, label: "Confirm" }
];

function validateSingleField(field: BookingField, state: BookingFormState): string | null {
  if (field === "acceptTerms") {
    const res = reviewStepSchema.safeParse({ acceptTerms: state.acceptTerms });
    return res.success ? null : (res.error.issues[0]?.message ?? "Required");
  }

  const shape = passengersStepSchema.shape[field];
  const res = shape.safeParse(state[field]);
  return res.success ? null : (res.error.issues[0]?.message ?? "Invalid value");
}

export function FlightBookClient({ offer, pax = 1, savedProfile }: BookClientProps) {
  const router = useRouter();

  const [currentStep, setCurrentStep] = useState<StepNumber>(1);
  const [formData, setFormData] = useState<BookingFormState>({
    contactName: savedProfile?.name || "",
    email: savedProfile?.email || "",
    phone: savedProfile?.phone || "",
    passengerFirstName: "",
    passengerLastName: "",
    dateOfBirth: "",
    gender: "",
    acceptTerms: false,
    marketingConsent: false
  });

  const [touched, setTouched] = useState<Partial<Record<BookingField, boolean>>>({});
  const [errors, setErrors] = useState<Partial<Record<BookingField, string>>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const segment = offer.segments[0]!;
  const penaltyInr = Math.round(offer.cancellationPolicy.penaltyFeePaise / 100);

  const handleFieldChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const name = e.target.name as keyof BookingFormState;
    const value =
      e.target.type === "checkbox"
        ? (e.target as HTMLInputElement).checked
        : e.target.value;

    const updated: BookingFormState = {
      ...formData,
      [name]: value
    } as BookingFormState;

    setFormData(updated);
    setSubmitError(null);

    if (name !== "marketingConsent" && (touched[name] || errors[name])) {
      const errMsg = validateSingleField(name, updated);
      setErrors((prev) => {
        const next = { ...prev };
        if (errMsg) next[name] = errMsg;
        else delete next[name];
        return next;
      });
    }
  };

  const handleFieldBlur = (field: BookingField) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const errMsg = validateSingleField(field, formData);
    setErrors((prev) => {
      const next = { ...prev };
      if (errMsg) next[field] = errMsg;
      else delete next[field];
      return next;
    });
  };

  const handleContinueToReview = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const parsed = passengersStepSchema.safeParse(formData);
    if (!parsed.success) {
      const nextErrors: Partial<Record<BookingField, string>> = {};
      const nextTouched: Partial<Record<BookingField, boolean>> = { ...touched };

      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as BookingField | undefined;
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
          nextTouched[key] = true;
        }
      }
      setTouched(nextTouched);
      setErrors(nextErrors);
      setSubmitError("Please fix the highlighted passenger and contact fields.");
      return;
    }

    setErrors({});
    setCurrentStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleContinueToConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const parsed = reviewStepSchema.safeParse({ acceptTerms: formData.acceptTerms });
    if (!parsed.success) {
      setTouched((prev) => ({ ...prev, acceptTerms: true }));
      setErrors((prev) => ({
        ...prev,
        acceptTerms:
          parsed.error.issues[0]?.message ??
          "Please accept the cancellation and refund terms before continuing."
      }));
      return;
    }

    setErrors((prev) => {
      const next = { ...prev };
      delete next.acceptTerms;
      return next;
    });
    setCurrentStep(3);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!offer.isDemo) {
      setSubmitError(
        "Live airline ticketing requires an active airline partner agreement. No charges were made."
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const randomSuffix = Math.floor(10000 + Math.random() * 90000);
      const bookingCode = `DEMO-FL-${randomSuffix}`;

      const query = new URLSearchParams({
        code: bookingCode,
        offerId: offer.id,
        carrier: `${offer.airline} (${offer.airlineCode})`,
        flight: segment.flightNumber,
        from: offer.origin,
        to: offer.destination,
        pax: String(pax),
        paxName: `${formData.passengerFirstName.trim()} ${formData.passengerLastName.trim()}`,
        total: offer.price.totalInr.toString()
      });

      router.push(`/flights/confirmation?${query.toString()}`);
    } catch (err) {
      setIsSubmitting(false);
      setSubmitError(err instanceof Error ? err.message : "Could not complete demo step.");
    }
  };

  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between selection:bg-navy selection:text-white w-full overflow-x-hidden font-poppins">
      <Header variant="inner" activePath="/flights" />
      <CategoryPills activeCategory="flights" />
      {offer.isDemo && <DemoBanner itemType="flight fares or seat availability" />}

      <main className="w-full flex-1">
        {/* Header & 3-Step Progress Indicator */}
        <section className="bg-white border-b border-line px-4 sm:px-6 lg:px-10 py-5 w-full">
          <div className="max-w-7xl mx-auto space-y-4">
            <div className="flex items-center gap-2 text-xs text-muted">
              <Link href="/" className="hover:text-navy">
                Home
              </Link>
              <span>/</span>
              <Link href="/flights" className="hover:text-navy">
                Flights
              </Link>
              <span>/</span>
              <Link href={`/flights/${offer.id}?pax=${pax}`} className="hover:text-navy">
                {segment.flightNumber}
              </Link>
              <span>/</span>
              <span className="text-navy font-semibold">Booking</span>
            </div>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-navy">
                  Book {offer.origin} to {offer.destination}
                </h1>
                <p className="text-xs text-muted mt-0.5">
                  {offer.airline} ({offer.airlineCode}) &bull; {segment.flightNumber} &bull;{" "}
                  {pax} {pax === 1 ? "passenger" : "passengers"}
                </p>
              </div>

              {/* Visible 3-Step Indicator */}
              <nav aria-label="Booking steps" className="shrink-0">
                <ol className="flex items-center gap-2 sm:gap-3 text-xs">
                  {STEPS.map((item, idx) => {
                    const isCompleted = currentStep > item.step;
                    const isCurrent = currentStep === item.step;

                    return (
                      <React.Fragment key={item.step}>
                        <li
                          aria-current={isCurrent ? "step" : undefined}
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 border font-medium ${
                            isCurrent
                              ? "bg-navy text-white border-navy"
                              : isCompleted
                                ? "bg-white text-navy border-navy/40"
                                : "bg-ground text-muted border-line"
                          }`}
                        >
                          <span
                            className={`w-5 h-5 rounded-full text-[11px] font-bold inline-flex items-center justify-center ${
                              isCurrent
                                ? "bg-white text-navy"
                                : isCompleted
                                  ? "bg-navy text-white"
                                  : "bg-white border border-line text-muted"
                            }`}
                          >
                            {isCompleted ? (
                              <Check className="w-3 h-3" aria-hidden="true" />
                            ) : (
                              item.step
                            )}
                          </span>
                          <span>{item.label}</span>
                        </li>
                        {idx < STEPS.length - 1 && (
                          <span className="text-muted/60 hidden sm:inline" aria-hidden="true">
                            /
                          </span>
                        )}
                      </React.Fragment>
                    );
                  })}
                </ol>
              </nav>
            </div>
          </div>
        </section>

        {/* Booking Main Grid */}
        <section className="px-4 sm:px-6 lg:px-10 py-8 max-w-7xl mx-auto w-full">
          {submitError && (
            <div
              role="alert"
              className="mb-6 rounded-2xl border border-red/30 bg-red/5 px-4 py-3 text-xs text-red flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{submitError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left 8 Cols: Active Step Form */}
            <div className="lg:col-span-8 space-y-6">
              {currentStep === 1 && (
                <form
                  onSubmit={handleContinueToReview}
                  noValidate
                  className="space-y-6"
                  aria-label="Passenger details form"
                >
                  {/* Contact Card */}
                  <div className="bg-white rounded-2xl border border-line p-6 sm:p-8 shadow-xs space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-line">
                      <h2 className="text-base font-bold text-navy">
                        Step 1: Contact Information
                      </h2>
                      <span className="text-xs text-muted">
                        Booking updates and confirmation
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div>
                        <label
                          htmlFor="contactName"
                          className="block font-semibold text-navy mb-1"
                        >
                          Full Name *
                        </label>
                        <input
                          id="contactName"
                          type="text"
                          name="contactName"
                          autoComplete="name"
                          value={formData.contactName}
                          onChange={handleFieldChange}
                          onBlur={() => handleFieldBlur("contactName")}
                          aria-invalid={Boolean(errors.contactName)}
                          aria-describedby={errors.contactName ? "contactName-error" : undefined}
                          className={`w-full px-3.5 py-2.5 rounded-xl border bg-white text-ink text-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue ${
                            errors.contactName ? "border-red" : "border-line"
                          }`}
                        />
                        {errors.contactName && (
                          <p
                            id="contactName-error"
                            className="text-red text-[11px] mt-1 flex items-center gap-1"
                          >
                            <AlertCircle className="w-3 h-3 shrink-0" aria-hidden="true" />
                            <span>{errors.contactName}</span>
                          </p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="email" className="block font-semibold text-navy mb-1">
                          Email Address *
                        </label>
                        <input
                          id="email"
                          type="email"
                          name="email"
                          autoComplete="email"
                          value={formData.email}
                          onChange={handleFieldChange}
                          onBlur={() => handleFieldBlur("email")}
                          aria-invalid={Boolean(errors.email)}
                          aria-describedby={errors.email ? "email-error" : undefined}
                          className={`w-full px-3.5 py-2.5 rounded-xl border bg-white text-ink text-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue ${
                            errors.email ? "border-red" : "border-line"
                          }`}
                        />
                        {errors.email && (
                          <p
                            id="email-error"
                            className="text-red text-[11px] mt-1 flex items-center gap-1"
                          >
                            <AlertCircle className="w-3 h-3 shrink-0" aria-hidden="true" />
                            <span>{errors.email}</span>
                          </p>
                        )}
                      </div>

                      <div className="sm:col-span-2">
                        <label htmlFor="phone" className="block font-semibold text-navy mb-1">
                          Mobile Number (with country code) *
                        </label>
                        <input
                          id="phone"
                          type="tel"
                          name="phone"
                          autoComplete="tel"
                          value={formData.phone}
                          onChange={handleFieldChange}
                          onBlur={() => handleFieldBlur("phone")}
                          placeholder="+91"
                          aria-invalid={Boolean(errors.phone)}
                          aria-describedby={errors.phone ? "phone-error" : undefined}
                          className={`w-full px-3.5 py-2.5 rounded-xl border bg-white text-ink text-xs font-mono focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue ${
                            errors.phone ? "border-red" : "border-line"
                          }`}
                        />
                        {errors.phone && (
                          <p
                            id="phone-error"
                            className="text-red text-[11px] mt-1 flex items-center gap-1"
                          >
                            <AlertCircle className="w-3 h-3 shrink-0" aria-hidden="true" />
                            <span>{errors.phone}</span>
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Primary Passenger Card */}
                  <div className="bg-white rounded-2xl border border-line p-6 sm:p-8 shadow-xs space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-line">
                      <h2 className="text-base font-bold text-navy">
                        Primary Passenger Details
                      </h2>
                      <span className="text-xs text-muted">Must match government photo ID</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div>
                        <label
                          htmlFor="passengerFirstName"
                          className="block font-semibold text-navy mb-1"
                        >
                          First / Given Name *
                        </label>
                        <input
                          id="passengerFirstName"
                          type="text"
                          name="passengerFirstName"
                          autoComplete="given-name"
                          value={formData.passengerFirstName}
                          onChange={handleFieldChange}
                          onBlur={() => handleFieldBlur("passengerFirstName")}
                          aria-invalid={Boolean(errors.passengerFirstName)}
                          aria-describedby={
                            errors.passengerFirstName ? "passengerFirstName-error" : undefined
                          }
                          className={`w-full px-3.5 py-2.5 rounded-xl border bg-white text-ink text-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue ${
                            errors.passengerFirstName ? "border-red" : "border-line"
                          }`}
                        />
                        {errors.passengerFirstName && (
                          <p
                            id="passengerFirstName-error"
                            className="text-red text-[11px] mt-1 flex items-center gap-1"
                          >
                            <AlertCircle className="w-3 h-3 shrink-0" aria-hidden="true" />
                            <span>{errors.passengerFirstName}</span>
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="passengerLastName"
                          className="block font-semibold text-navy mb-1"
                        >
                          Last / Family Name *
                        </label>
                        <input
                          id="passengerLastName"
                          type="text"
                          name="passengerLastName"
                          autoComplete="family-name"
                          value={formData.passengerLastName}
                          onChange={handleFieldChange}
                          onBlur={() => handleFieldBlur("passengerLastName")}
                          aria-invalid={Boolean(errors.passengerLastName)}
                          aria-describedby={
                            errors.passengerLastName ? "passengerLastName-error" : undefined
                          }
                          className={`w-full px-3.5 py-2.5 rounded-xl border bg-white text-ink text-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue ${
                            errors.passengerLastName ? "border-red" : "border-line"
                          }`}
                        />
                        {errors.passengerLastName && (
                          <p
                            id="passengerLastName-error"
                            className="text-red text-[11px] mt-1 flex items-center gap-1"
                          >
                            <AlertCircle className="w-3 h-3 shrink-0" aria-hidden="true" />
                            <span>{errors.passengerLastName}</span>
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="dateOfBirth"
                          className="block font-semibold text-navy mb-1"
                        >
                          Date of Birth *
                        </label>
                        <input
                          id="dateOfBirth"
                          type="date"
                          name="dateOfBirth"
                          autoComplete="bday"
                          max={new Date().toISOString().split("T")[0]}
                          value={formData.dateOfBirth}
                          onChange={handleFieldChange}
                          onBlur={() => handleFieldBlur("dateOfBirth")}
                          aria-invalid={Boolean(errors.dateOfBirth)}
                          aria-describedby={errors.dateOfBirth ? "dateOfBirth-error" : undefined}
                          className={`w-full px-3.5 py-2.5 rounded-xl border bg-white text-ink text-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue cursor-pointer ${
                            errors.dateOfBirth ? "border-red" : "border-line"
                          }`}
                        />
                        {errors.dateOfBirth && (
                          <p
                            id="dateOfBirth-error"
                            className="text-red text-[11px] mt-1 flex items-center gap-1"
                          >
                            <AlertCircle className="w-3 h-3 shrink-0" aria-hidden="true" />
                            <span>{errors.dateOfBirth}</span>
                          </p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="gender" className="block font-semibold text-navy mb-1">
                          Gender *
                        </label>
                        <select
                          id="gender"
                          name="gender"
                          autoComplete="sex"
                          value={formData.gender}
                          onChange={handleFieldChange}
                          onBlur={() => handleFieldBlur("gender")}
                          aria-invalid={Boolean(errors.gender)}
                          aria-describedby={errors.gender ? "gender-error" : undefined}
                          className={`w-full px-3.5 py-2.5 rounded-xl border bg-white text-ink text-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue cursor-pointer ${
                            errors.gender ? "border-red" : "border-line"
                          }`}
                        >
                          <option value="">Select gender</option>
                          <option value="male">Male</option>
                          <option value="female">Female</option>
                          <option value="other">Other</option>
                        </select>
                        {errors.gender && (
                          <p
                            id="gender-error"
                            className="text-red text-[11px] mt-1 flex items-center gap-1"
                          >
                            <AlertCircle className="w-3 h-3 shrink-0" aria-hidden="true" />
                            <span>{errors.gender}</span>
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-full bg-navy px-6 py-3 text-xs sm:text-sm font-semibold text-white hover:bg-navy/90 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
                    >
                      <span>Continue to Review</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </form>
              )}

              {currentStep === 2 && (
                <form
                  onSubmit={handleContinueToConfirm}
                  noValidate
                  className="space-y-6"
                  aria-label="Review booking form"
                >
                  <div className="bg-white rounded-2xl border border-line p-6 sm:p-8 shadow-xs space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-line">
                      <h2 className="text-base font-bold text-navy">
                        Step 2: Review Itinerary &amp; Passenger Details
                      </h2>
                      <button
                        type="button"
                        onClick={() => setCurrentStep(1)}
                        className="text-xs font-semibold text-blue hover:underline cursor-pointer"
                      >
                        Edit passengers
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-ground/40 p-4 rounded-xl border border-line">
                      <div>
                        <span className="text-muted block">Contact</span>
                        <span className="font-semibold text-navy block mt-0.5">
                          {formData.contactName}
                        </span>
                        <span className="text-ink block">{formData.email}</span>
                        <span className="font-mono text-ink block">{formData.phone}</span>
                      </div>
                      <div>
                        <span className="text-muted block">Passenger 1</span>
                        <span className="font-semibold text-navy block mt-0.5">
                          {formData.passengerFirstName} {formData.passengerLastName}
                        </span>
                        <span className="text-ink block">
                          DOB: {formData.dateOfBirth} &bull;{" "}
                          {formData.gender.charAt(0).toUpperCase() + formData.gender.slice(1)}
                        </span>
                        <span className="text-muted block mt-0.5">
                          {offer.baggage.cabin} &bull; {offer.baggage.checkin}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-3 pt-2">
                      <label className="flex items-start gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          name="acceptTerms"
                          checked={formData.acceptTerms}
                          onChange={handleFieldChange}
                          onBlur={() => handleFieldBlur("acceptTerms")}
                          aria-invalid={Boolean(errors.acceptTerms)}
                          aria-describedby={errors.acceptTerms ? "acceptTerms-error" : undefined}
                          className="w-4 h-4 text-navy rounded border-line mt-0.5 accent-navy cursor-pointer shrink-0"
                        />
                        <span className="text-xs text-ink leading-relaxed">
                          I have read the plain cancellation &amp; refund terms ({offer.cancellationPolicy.refundTerms}) and seller disclosure. *
                        </span>
                      </label>
                      {errors.acceptTerms && (
                        <p
                          id="acceptTerms-error"
                          className="text-red text-[11px] ml-7 flex items-center gap-1"
                        >
                          <AlertCircle className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span>{errors.acceptTerms}</span>
                        </p>
                      )}

                      <label className="flex items-start gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          name="marketingConsent"
                          checked={formData.marketingConsent}
                          onChange={handleFieldChange}
                          className="w-4 h-4 text-navy rounded border-line mt-0.5 accent-navy cursor-pointer shrink-0"
                        />
                        <span className="text-xs text-muted leading-relaxed">
                          Send me flight updates and travel advisories by email or WhatsApp (optional, unchecked by default).
                        </span>
                      </label>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setCurrentStep(1)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-5 py-2.5 text-xs font-semibold text-navy hover:bg-ground cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
                    >
                      <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                      <span>Back to Passengers</span>
                    </button>

                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-full bg-navy px-6 py-3 text-xs sm:text-sm font-semibold text-white hover:bg-navy/90 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
                    >
                      <span>Continue to Confirm</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </form>
              )}

              {currentStep === 3 && (
                <form
                  onSubmit={handleConfirmBooking}
                  noValidate
                  className="space-y-6"
                  aria-label="Confirm booking form"
                >
                  <div className="bg-white rounded-2xl border border-line p-6 sm:p-8 shadow-xs space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-line">
                      <h2 className="text-base font-bold text-navy">
                        Step 3: Confirm {offer.isDemo ? "Demo Booking" : "Booking Request"}
                      </h2>
                      {offer.isDemo && (
                        <span className="text-[11px] font-mono text-white bg-navy px-2.5 py-0.5 rounded-full">
                          Sample / Demo Mode
                        </span>
                      )}
                    </div>

                    <div className="p-4 rounded-xl bg-ground/70 border border-line text-xs text-ink/85 leading-relaxed space-y-2">
                      <div className="flex items-center gap-2 font-semibold text-navy">
                        <Lock className="w-4 h-4 text-navy" aria-hidden="true" />
                        <span>No card, CVV, or bank fields collected</span>
                      </div>
                      {offer.isDemo ? (
                        <p>
                          This environment runs in <strong>Demo Mode</strong>. Submitting this step takes <strong>zero payment</strong>, collects no card or bank details, and <strong>sends nothing to any airline supplier</strong>.
                        </p>
                      ) : (
                        <p>
                          No card, CVV, or bank information is collected on this page. Live payment is opened separately through Razorpay Checkout only after availability and terms are confirmed.
                        </p>
                      )}
                    </div>

                    <div className="rounded-xl border border-line p-4 text-xs space-y-2">
                      <p className="font-semibold text-navy">
                        Passenger: {formData.passengerFirstName} {formData.passengerLastName}
                      </p>
                      <p className="text-muted">
                        Flight: {offer.airline} ({offer.airlineCode}) &bull; {segment.flightNumber} (
                        {offer.origin} &rarr; {offer.destination})
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => setCurrentStep(2)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-5 py-2.5 text-xs font-semibold text-navy hover:bg-ground cursor-pointer disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
                    >
                      <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                      <span>Back to Review</span>
                    </button>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex items-center gap-2 rounded-full bg-red px-6 py-3 text-xs sm:text-sm font-semibold text-white hover:opacity-95 cursor-pointer disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2
                            className="w-4 h-4 animate-spin motion-reduce:hidden"
                            aria-hidden="true"
                          />
                          <span>Completing Demo...</span>
                        </>
                      ) : (
                        <>
                          <span>Complete Demo Booking</span>
                          <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Right 4 Cols: Persistent Summary Panel Visible on EVERY Step (Price + Terms + Seller) */}
            <aside className="lg:col-span-4 lg:sticky lg:top-20 space-y-4">
              <div className="bg-white rounded-2xl border border-line p-6 shadow-xs space-y-5">
                <div>
                  <span className="text-xs font-mono uppercase tracking-wider text-muted font-semibold block">
                    Total Fare {offer.isDemo ? "• Sample" : ""}
                  </span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-3xl font-extrabold text-navy">
                      ₹{offer.price.totalInr.toLocaleString("en-IN")}
                    </span>
                    {offer.isDemo && (
                      <span className="text-[11px] font-mono bg-navy text-white px-2 py-0.5 rounded">
                        Sample
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-muted mt-0.5 block">
                    Total for {pax} {pax === 1 ? "passenger" : "passengers"}, taxes included
                  </span>
                </div>

                <div className="space-y-2 py-3 border-t border-b border-line text-xs">
                  <div className="flex justify-between">
                    <span className="text-ink/80">Flight:</span>
                    <span className="font-semibold text-navy">
                      {segment.flightNumber} ({offer.airlineCode})
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink/80">Route:</span>
                    <span className="font-semibold text-navy">
                      {offer.origin} &rarr; {offer.destination}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink/80">Time:</span>
                    <span className="font-mono text-navy">
                      {segment.departureTime} – {segment.arrivalTime}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink/80">Base Fare:</span>
                    <span className="font-mono text-navy">
                      ₹{Math.round(offer.price.baseFarePaise / 100).toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink/80">Taxes &amp; Fees:</span>
                    <span className="font-mono text-navy">
                      ₹
                      {Math.round(
                        (offer.price.taxesPaise + offer.price.feesPaise) / 100
                      ).toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>

                {/* Plain Cancellation & Refund Terms (Shown on Every Step) */}
                <div className="p-3.5 rounded-xl bg-ground/60 border border-line text-xs space-y-1.5">
                  <div className="flex items-center gap-1.5 font-semibold text-navy">
                    <ShieldCheck className="w-4 h-4 text-navy shrink-0" aria-hidden="true" />
                    <span>Cancellation &amp; Refund Terms</span>
                  </div>
                  <p className="text-ink/80 leading-relaxed">
                    {offer.cancellationPolicy.refundTerms} Standard fee: ₹
                    {penaltyInr.toLocaleString("en-IN")} per passenger.
                  </p>
                </div>

                {/* Seller Disclosure (Shown on Every Step) */}
                <div className="p-3.5 rounded-xl bg-ground/60 border border-line text-xs space-y-1">
                  <strong className="block text-navy font-semibold">Seller Disclosure</strong>
                  <p className="text-ink/80 leading-relaxed">{offer.sellerDisclosure}</p>
                </div>
              </div>
            </aside>
          </div>
        </section>
      </main>

      <ContextualWhatsApp destinationName="Flight Checkout Desk" />
      <Footer />
    </div>
  );
}
