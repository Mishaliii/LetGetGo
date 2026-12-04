"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { Header, CategoryPills, Footer } from "@letgetgo/ui";
import { DemoBanner } from "../../../../components/demo-banner";
import { FlightSearchBand } from "../../../../components/flight-search-band";
import { FlightBookingTripCard } from "../../../../components/flight-booking-trip-card";
import {
  FlightBookingTravellers,
  type PassengerFieldErrors,
  type PassengerFormEntry
} from "../../../../components/flight-booking-travellers";
import { FlightBookingFareOptions } from "../../../../components/flight-booking-fare-options";
import { FlightBookingSummary } from "../../../../components/flight-booking-summary";
import { ContextualWhatsApp } from "../../../../components/contextual-whatsapp";
import type { FlightFareOption, FlightOffer } from "@letgetgo/db";
import { AlertCircle, ArrowRight, Loader2, Lock } from "lucide-react";

const passengerSchema = z.object({
  gender: z.enum(["male", "female"], { message: "Please select gender" }),
  firstName: z.string().trim().min(2, "First / given name is required"),
  lastName: z.string().trim().min(1, "Surname / family name is required")
});

const contactSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  phone: z
    .string()
    .trim()
    .regex(
      /^\+[1-9][0-9]{9,14}$/,
      "Enter phone in E.164 format with country code, e.g. +919876543210"
    ),
  acceptTerms: z.literal(true, {
    message: "Please accept the cancellation and refund terms before continuing."
  })
});

type ContactField = keyof z.infer<typeof contactSchema>;

interface BookClientProps {
  offer: FlightOffer;
  pax?: number;
}

function createEmptyPassenger(): PassengerFormEntry {
  return {
    gender: "",
    firstName: "",
    lastName: "",
    showFrequentFlyer: false,
    frequentFlyerNumber: ""
  };
}

function extractOfferDate(offerId: string): string {
  const match = offerId.match(/(\d{4}-\d{2}-\d{2})$/);
  if (match?.[1]) return match[1];
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split("T")[0]!;
}

export function FlightBookClient({ offer, pax = 1 }: BookClientProps) {
  const router = useRouter();
  const initialPax = Math.min(9, Math.max(1, pax));

  const [passengers, setPassengers] = useState<PassengerFormEntry[]>(() =>
    Array.from({ length: initialPax }, () => createEmptyPassenger())
  );
  const [passengerErrors, setPassengerErrors] = useState<PassengerFieldErrors[]>(
    () => Array.from({ length: initialPax }, () => ({}))
  );

  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [contactErrors, setContactErrors] = useState<Partial<Record<ContactField, string>>>({});
  const [selectedTier, setSelectedTier] = useState<FlightFareOption["tier"] | null>(
    offer.fareOptions?.[0]?.tier ?? null
  );
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const currentPaxCount = passengers.length;
  const selectedOption =
    offer.fareOptions?.find((opt) => opt.tier === selectedTier) ?? null;

  const { baseFarePaise, taxesAndFeesPaise, totalPaise } = useMemo(() => {
    const unitBase = Math.round(offer.price.baseFarePaise / initialPax);
    const unitTaxesFees = Math.round(
      (offer.price.taxesPaise + offer.price.feesPaise) / initialPax
    );
    const scaledBase = unitBase * currentPaxCount;
    const scaledTaxesFees = unitTaxesFees * currentPaxCount;
    const upgradePaise = selectedOption ? selectedOption.priceDeltaPaise : 0;
    return {
      baseFarePaise: scaledBase,
      taxesAndFeesPaise: scaledTaxesFees,
      totalPaise: scaledBase + scaledTaxesFees + upgradePaise
    };
  }, [offer.price, initialPax, currentPaxCount, selectedOption]);

  const validatePassengerField = (
    idx: number,
    field: "gender" | "firstName" | "lastName",
    entry: PassengerFormEntry
  ) => {
    const shape = passengerSchema.shape[field];
    const parsed = shape.safeParse(entry[field]);
    setPassengerErrors((prev) =>
      prev.map((errObj, i) => {
        if (i !== idx) return errObj;
        const next = { ...errObj };
        if (parsed.success) delete next[field];
        else next[field] = parsed.error.issues[0]?.message ?? "Invalid value";
        return next;
      })
    );
  };

  const validateContactField = (field: ContactField, nextVal: string | boolean) => {
    const parsed = contactSchema.shape[field].safeParse(nextVal);
    setContactErrors((prev) => {
      const next = { ...prev };
      if (parsed.success) delete next[field];
      else next[field] = parsed.error.issues[0]?.message ?? "Invalid value";
      return next;
    });
  };

  const handlePassengerChange = (index: number, updates: Partial<PassengerFormEntry>) => {
    setPassengers((prev) =>
      prev.map((p, i) => {
        if (i !== index) return p;
        const merged = { ...p, ...updates };
        if ("gender" in updates) validatePassengerField(index, "gender", merged);
        if ("firstName" in updates && passengerErrors[index]?.firstName) {
          validatePassengerField(index, "firstName", merged);
        }
        if ("lastName" in updates && passengerErrors[index]?.lastName) {
          validatePassengerField(index, "lastName", merged);
        }
        return merged;
      })
    );
    setSubmitError(null);
  };

  const handleAddPassenger = () => {
    if (passengers.length >= 9) return;
    setPassengers((prev) => [...prev, createEmptyPassenger()]);
    setPassengerErrors((prev) => [...prev, {}]);
  };

  const handleRemovePassenger = (index: number) => {
    if (passengers.length <= 1) return;
    setPassengers((prev) => prev.filter((_, i) => i !== index));
    setPassengerErrors((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmitBooking = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    let hasInvalid = false;
    const nextPaxErrors: PassengerFieldErrors[] = passengers.map((p) => {
      const res = passengerSchema.safeParse({
        gender: p.gender,
        firstName: p.firstName,
        lastName: p.lastName
      });
      if (res.success) return {};
      hasInvalid = true;
      const errMap: PassengerFieldErrors = {};
      for (const issue of res.error.issues) {
        const key = issue.path[0] as keyof PassengerFieldErrors | undefined;
        if (key && !errMap[key]) errMap[key] = issue.message;
      }
      return errMap;
    });
    setPassengerErrors(nextPaxErrors);

    const contactRes = contactSchema.safeParse({ email, phone, acceptTerms });
    if (!contactRes.success) {
      hasInvalid = true;
      const nextContactErrors: Partial<Record<ContactField, string>> = {};
      for (const issue of contactRes.error.issues) {
        const key = issue.path[0] as ContactField | undefined;
        if (key && !nextContactErrors[key]) nextContactErrors[key] = issue.message;
      }
      setContactErrors(nextContactErrors);
    } else {
      setContactErrors({});
    }

    if (hasInvalid) {
      setSubmitError("Please fix the highlighted passenger, contact, and terms fields.");
      return;
    }

    if (!offer.isDemo) {
      setSubmitError(
        "Live airline ticketing requires an active airline partner agreement. No charges were made."
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const segment = offer.segments[0];
      const randomSuffix = Math.floor(10000 + Math.random() * 90000);
      const primaryPax = passengers[0]!;
      const query = new URLSearchParams({
        code: `DEMO-FL-${randomSuffix}`,
        offerId: offer.id,
        carrier: `${offer.airline} (${offer.airlineCode})`,
        flight: segment?.flightNumber || offer.airlineCode,
        from: offer.origin,
        to: offer.destination,
        pax: String(currentPaxCount),
        paxName: `${primaryPax.firstName.trim()} ${primaryPax.lastName.trim()}`,
        total: String(Math.round(totalPaise / 100))
      });
      router.push(`/flights/confirmation?${query.toString()}`);
    } catch (err) {
      setIsSubmitting(false);
      setSubmitError(err instanceof Error ? err.message : "Could not complete demo step.");
    }
  };

  const offerDate = extractOfferDate(offer.id);

  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between selection:bg-navy selection:text-white w-full overflow-x-hidden font-poppins">
      <Header variant="inner" activePath="/flights" />
      <CategoryPills activeCategory="flights" />
      {offer.isDemo && <DemoBanner itemType="flight fares or seat availability" />}

      <main className="w-full flex-1">
        <FlightSearchBand
          initialOrigin={offer.origin}
          initialDestination={offer.destination}
          initialDate={offerDate}
          initialPax={currentPaxCount}
          targetPath="/flights/results"
          headingAs="h1"
        />

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleSubmitBooking}
              noValidate
              className="lg:col-span-8 space-y-6"
            >
              <FlightBookingTripCard offer={offer} />

              <FlightBookingTravellers
                offer={offer}
                passengers={passengers}
                errors={passengerErrors}
                onPassengerChange={handlePassengerChange}
                onPassengerBlur={(idx, field) =>
                  validatePassengerField(idx, field, passengers[idx]!)
                }
                onAddPassenger={handleAddPassenger}
                onRemovePassenger={handleRemovePassenger}
              />

              {/* Contact Details Box */}
              <section
                aria-label="Contact Details"
                className="bg-white rounded-md border border-line shadow-xs overflow-hidden"
              >
                <div className="px-5 py-3 border-b border-line">
                  <h2 className="text-base font-bold text-navy">Contact Details</h2>
                </div>

                <div className="p-4 sm:p-6 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="contact-email" className="block text-xs font-medium text-ink mb-1">
                        Email *
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        placeholder="name@example.com"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (contactErrors.email) validateContactField("email", e.target.value);
                        }}
                        onBlur={() => validateContactField("email", email)}
                        aria-invalid={Boolean(contactErrors.email)}
                        aria-describedby={contactErrors.email ? "email-error" : undefined}
                        className={`w-full px-3.5 py-2.5 text-sm rounded-md border bg-white text-ink outline-none focus-visible:ring-2 focus-visible:ring-blue ${
                          contactErrors.email ? "border-red" : "border-line focus:border-navy"
                        }`}
                      />
                      {contactErrors.email && (
                        <p id="email-error" className="text-xs text-red mt-1 font-medium">
                          {contactErrors.email}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="contact-phone" className="block text-xs font-medium text-ink mb-1">
                        Phone Number (E.164) *
                      </label>
                      <input
                        id="contact-phone"
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        placeholder="+919876543210"
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          if (contactErrors.phone) validateContactField("phone", e.target.value);
                        }}
                        onBlur={() => validateContactField("phone", phone)}
                        aria-invalid={Boolean(contactErrors.phone)}
                        aria-describedby={contactErrors.phone ? "phone-error" : undefined}
                        className={`w-full px-3.5 py-2.5 text-sm rounded-md border bg-white text-ink outline-none focus-visible:ring-2 focus-visible:ring-blue ${
                          contactErrors.phone ? "border-red" : "border-line focus:border-navy"
                        }`}
                      />
                      {contactErrors.phone && (
                        <p id="phone-error" className="text-xs text-red mt-1 font-medium">
                          {contactErrors.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="pt-2 space-y-2.5 border-t border-line">
                    <label htmlFor="accept-terms" className="flex items-start gap-2.5 text-xs text-ink cursor-pointer">
                      <input
                        id="accept-terms"
                        name="acceptTerms"
                        type="checkbox"
                        checked={acceptTerms}
                        onChange={(e) => {
                          setAcceptTerms(e.target.checked);
                          validateContactField("acceptTerms", e.target.checked);
                        }}
                        aria-invalid={Boolean(contactErrors.acceptTerms)}
                        aria-describedby={contactErrors.acceptTerms ? "acceptTerms-error" : undefined}
                        className="mt-0.5 w-4 h-4 accent-navy cursor-pointer"
                      />
                      <span>
                        I have read the cancellation &amp; refund terms and seller disclosure shown on this page. *
                      </span>
                    </label>
                    {contactErrors.acceptTerms && (
                      <p id="acceptTerms-error" className="text-xs text-red font-medium">
                        {contactErrors.acceptTerms}
                      </p>
                    )}

                    <label htmlFor="marketing-consent" className="flex items-start gap-2.5 text-xs text-muted cursor-pointer">
                      <input
                        id="marketing-consent"
                        name="marketingConsent"
                        type="checkbox"
                        checked={marketingConsent}
                        onChange={(e) => setMarketingConsent(e.target.checked)}
                        className="mt-0.5 w-4 h-4 accent-navy cursor-pointer"
                      />
                      <span>Optional: send me Kerala fare alerts and trip updates.</span>
                    </label>
                  </div>
                </div>
              </section>

              {/* Optional Provider Fare Options (only appears if provider returns them) */}
              <FlightBookingFareOptions
                fareOptions={offer.fareOptions}
                selectedTier={selectedTier}
                isDemo={offer.isDemo}
                onSelectTier={setSelectedTier}
              />

              {/* Zero card/CVV disclosure + Primary Submit CTA */}
              <div className="bg-white rounded-md border border-line p-5 shadow-xs space-y-4">
                <div className="rounded-md bg-ground/60 border border-line p-4 text-xs text-ink space-y-1.5">
                  <div className="flex items-center gap-2 font-bold text-navy">
                    <Lock className="w-4 h-4 text-navy" aria-hidden="true" />
                    <span>No card, CVV, or bank fields collected</span>
                  </div>
                  <p className="text-ink/85">
                    {offer.isDemo
                      ? "Demo Mode: Completing this step takes zero payment and sends nothing to any airline supplier."
                      : "No card, CVV, or bank details are collected on this page."}
                  </p>
                </div>

                {submitError && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-md bg-red/10 border border-red/30 text-red text-xs font-medium flex items-center gap-2"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{submitError}</span>
                  </div>
                )}

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-brand px-7 py-3 text-xs sm:text-sm font-bold text-white hover:opacity-95 transition-opacity cursor-pointer disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin motion-reduce:hidden" aria-hidden="true" />
                        <span>Completing Demo...</span>
                      </>
                    ) : (
                      <>
                        <span>{offer.isDemo ? "Complete Demo Booking" : "Submit Booking Request"}</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>

            <FlightBookingSummary
              offer={offer}
              paxCount={currentPaxCount}
              baseFarePaise={baseFarePaise}
              taxesAndFeesPaise={taxesAndFeesPaise}
              selectedOption={selectedOption}
              totalPaise={totalPaise}
            />
          </div>
        </section>
      </main>

      <ContextualWhatsApp destinationName="Flight Checkout Desk" />
      <Footer />
    </div>
  );
}
