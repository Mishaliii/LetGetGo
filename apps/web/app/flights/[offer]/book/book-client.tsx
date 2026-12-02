"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { Header, CategoryPills, Footer, PillButton } from "@letgetgo/ui";
import { DemoBanner } from "../../../../components/demo-banner";
import { ContextualWhatsApp } from "../../../../components/contextual-whatsapp";
import type { FlightOffer } from "@letgetgo/db";
import {
  CreditCard,
  Building,
  Smartphone,
  AlertCircle,
  Lock,
  ArrowRight
} from "lucide-react";

// Minimal Zod Schema adhering to AGENTS.md §6 & §8
const flightBookingSchema = z.object({
  contactName: z.string().min(2, "Contact name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  phone: z
    .string()
    .min(10, "Please enter a valid phone number")
    .regex(/^\+?[0-9]{10,15}$/, "Enter a valid E.164 phone number (e.g. +919400000000)"),
  passengerFirstName: z.string().min(2, "Passenger first name is required"),
  passengerLastName: z.string().min(1, "Passenger last name is required"),
  dateOfBirth: z.string().min(1, "Date of birth is required"),
  gender: z.enum(["male", "female", "other"], { message: "Select gender" }),
  acceptTerms: z.literal(true, {
    message: "You must accept the plain cancellation & refund terms to proceed."
  }),
  marketingConsent: z.boolean().optional()
});

type FlightBookingFormData = z.infer<typeof flightBookingSchema>;

interface BookClientProps {
  offer: FlightOffer;
  savedProfile?: { name: string; email: string; phone: string };
}

export function FlightBookClient({ offer, savedProfile }: BookClientProps) {
  const router = useRouter();

  const [formData, setFormData] = useState<FlightBookingFormData>({
    contactName: savedProfile?.name || "",
    email: savedProfile?.email || "",
    phone: savedProfile?.phone || "",
    passengerFirstName: "",
    passengerLastName: "",
    dateOfBirth: "",
    gender: "male",
    acceptTerms: false as unknown as true,
    marketingConsent: false // Unchecked by default per AGENTS.md §8 & DPDP
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const segment = offer.segments[0]!;

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));

    if (errors[name]) {
      setErrors((prev: Record<string, string>) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrors({});

    const result = flightBookingSchema.safeParse(formData);

    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.issues.forEach((err) => {
        if (err.path[0]) {
          fieldErrors[err.path[0].toString()] = err.message;
        }
      });
      setErrors(fieldErrors);
      setIsSubmitting(false);
      return;
    }

    // Generate deterministic demo confirmation code
    const randomSuffix = Math.floor(10000 + Math.random() * 90000);
    const bookingCode = `DEMO-FL-${randomSuffix}`;

    // Demo booking writes no DB records, takes no payment, and proceeds to demo confirmation
    const query = new URLSearchParams({
      code: bookingCode,
      offerId: offer.id,
      carrier: offer.airline,
      flight: segment.flightNumber,
      from: offer.origin,
      to: offer.destination,
      paxName: `${formData.passengerFirstName} ${formData.passengerLastName}`,
      total: offer.price.totalInr.toString()
    });

    router.push(`/flights/confirmation?${query.toString()}`);
  };

  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between selection:bg-navy selection:text-white w-full overflow-x-hidden font-poppins">
      <Header variant="inner" activePath="/flights" />
      <CategoryPills activeCategory="flights" />
      {offer.isDemo && <DemoBanner itemType="flight fares or seat availability" />}

      <main className="w-full flex-1">
        {/* Breadcrumb Header */}
        <section className="bg-white border-b border-line px-4 sm:px-6 md:px-12 py-6 w-full">
          <div className="max-w-7xl mx-auto space-y-2">
            <div className="flex items-center gap-2 text-xs font-mono text-muted">
              <Link href="/" className="hover:text-navy">Home</Link>
              <span>/</span>
              <Link href="/flights" className="hover:text-navy">Flights</Link>
              <span>/</span>
              <Link href={`/flights/${offer.id}`} className="hover:text-navy">
                {segment.flightNumber}
              </Link>
              <span>/</span>
              <span className="text-navy font-semibold">Checkout</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-navy flex items-center gap-2">
              <span>Checkout: {offer.origin} to {offer.destination}</span>
            </h1>
            <p className="text-xs text-muted">
              Review passenger details and confirm your demo reservation.
            </p>
          </div>
        </section>

        {/* Form and Summary Columns */}
        <section className="px-4 sm:px-6 md:px-12 py-8 max-w-7xl mx-auto w-full">
          <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left 8 Cols: Passenger Details & Payment Panel */}
            <div className="lg:col-span-8 space-y-6">
              {/* Card 1: Contact Details */}
              <div className="bg-white rounded-2xl border border-line p-6 sm:p-8 shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-line">
                  <h2 className="text-base font-bold text-navy">
                    1. Primary Contact Information
                  </h2>
                  <span className="text-[11px] text-muted font-mono">
                    E-ticket &amp; flight updates
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label htmlFor="contactName" className="block font-semibold text-navy mb-1">
                      Full Name *
                    </label>
                    <input
                      id="contactName"
                      type="text"
                      name="contactName"
                      autoComplete="name"
                      value={formData.contactName}
                      onChange={handleChange}
                      placeholder="Full name"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-line bg-white text-ink text-xs focus:ring-2 focus:ring-navy focus:outline-hidden"
                    />
                    {errors.contactName && (
                      <p className="text-red text-[11px] mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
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
                      onChange={handleChange}
                      placeholder="name@example.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-line bg-white text-ink text-xs focus:ring-2 focus:ring-navy focus:outline-hidden"
                    />
                    {errors.email && (
                      <p className="text-red text-[11px] mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        <span>{errors.email}</span>
                      </p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="phone" className="block font-semibold text-navy mb-1">
                      Mobile Phone (E.164 with Country Code) *
                    </label>
                    <input
                      id="phone"
                      type="tel"
                      name="phone"
                      autoComplete="tel"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="+91XXXXXXXXXX"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-line bg-white text-ink text-xs font-mono focus:ring-2 focus:ring-navy focus:outline-hidden"
                    />
                    {errors.phone && (
                      <p className="text-red text-[11px] mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        <span>{errors.phone}</span>
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Card 2: Passenger Details */}
              <div className="bg-white rounded-2xl border border-line p-6 sm:p-8 shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-line">
                  <h2 className="text-base font-bold text-navy">
                    2. Passenger 1 (Adult)
                  </h2>
                  <span className="text-[11px] text-muted font-mono">
                    Must match government photo ID
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label htmlFor="passengerFirstName" className="block font-semibold text-navy mb-1">
                      First / Given Name *
                    </label>
                    <input
                      id="passengerFirstName"
                      type="text"
                      name="passengerFirstName"
                      value={formData.passengerFirstName}
                      onChange={handleChange}
                      placeholder="First Name"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-line bg-white text-ink text-xs focus:ring-2 focus:ring-navy focus:outline-hidden"
                    />
                    {errors.passengerFirstName && (
                      <p className="text-red text-[11px] mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        <span>{errors.passengerFirstName}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="passengerLastName" className="block font-semibold text-navy mb-1">
                      Last / Family Name *
                    </label>
                    <input
                      id="passengerLastName"
                      type="text"
                      name="passengerLastName"
                      value={formData.passengerLastName}
                      onChange={handleChange}
                      placeholder="Last Name"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-line bg-white text-ink text-xs focus:ring-2 focus:ring-navy focus:outline-hidden"
                    />
                    {errors.passengerLastName && (
                      <p className="text-red text-[11px] mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        <span>{errors.passengerLastName}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="dateOfBirth" className="block font-semibold text-navy mb-1">
                      Date of Birth *
                    </label>
                    <input
                      id="dateOfBirth"
                      type="date"
                      name="dateOfBirth"
                      value={formData.dateOfBirth}
                      onChange={handleChange}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-line bg-white text-ink text-xs focus:ring-2 focus:ring-navy focus:outline-hidden cursor-pointer"
                    />
                    {errors.dateOfBirth && (
                      <p className="text-red text-[11px] mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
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
                      value={formData.gender}
                      onChange={handleChange}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-line bg-white text-ink text-xs focus:ring-2 focus:ring-navy focus:outline-hidden cursor-pointer"
                    >
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Card 3: Payment Method Panel (AGENTS.md §0b.6 - No Card Fields) */}
              <div className="bg-white rounded-2xl border border-line p-6 sm:p-8 shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-line">
                  <h2 className="text-base font-bold text-navy">
                    3. Payment Method (Demo Simulation)
                  </h2>
                  <span className="text-[11px] font-mono text-white bg-navy px-2 py-0.5 rounded">
                    Demo Mode
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-ground/80 border border-line text-xs text-ink/80 leading-relaxed space-y-2">
                  <div className="flex items-center gap-2 font-semibold text-navy">
                    <Lock className="w-4 h-4 text-navy" />
                    <span>Zero Card Data Collection (AGENTS.md &sect;0b.6)</span>
                  </div>
                  <p>
                    Our platform collects zero credit card, CVV, or bank numbers. In live mode, payments are processed via secure Razorpay Checkout overlay. In demo mode, no money moves and no charges occur.
                  </p>
                </div>

                {/* Disabled Payment Options */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  <div className="p-4 rounded-xl border border-line bg-ground/40 text-center space-y-1 opacity-70">
                    <Smartphone className="w-5 h-5 text-navy mx-auto" />
                    <span className="text-xs font-semibold block text-navy">UPI / QR</span>
                    <span className="text-[10px] text-muted">Disabled in demo</span>
                  </div>
                  <div className="p-4 rounded-xl border border-line bg-ground/40 text-center space-y-1 opacity-70">
                    <CreditCard className="w-5 h-5 text-navy mx-auto" />
                    <span className="text-xs font-semibold block text-navy">Card / NetBanking</span>
                    <span className="text-[10px] text-muted">Disabled in demo</span>
                  </div>
                  <div className="p-4 rounded-xl border border-line bg-ground/40 text-center space-y-1 opacity-70">
                    <Building className="w-5 h-5 text-navy mx-auto" />
                    <span className="text-xs font-semibold block text-navy">Pay via Desk</span>
                    <span className="text-[10px] text-muted">Disabled in demo</span>
                  </div>
                </div>
              </div>

              {/* Card 4: Consent & Terms Checkboxes */}
              <div className="bg-white rounded-2xl border border-line p-6 sm:p-8 shadow-xs space-y-4">
                <div className="space-y-3">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      name="acceptTerms"
                      checked={Boolean(formData.acceptTerms)}
                      onChange={handleChange}
                      className="w-4 h-4 text-navy rounded border-line mt-0.5 focus:ring-navy accent-navy cursor-pointer shrink-0"
                    />
                    <span className="text-xs text-ink leading-relaxed">
                      I have read and agree to the <strong>Plain Cancellation &amp; Refund Terms</strong> (full refund minus ₹1,500 fee if cancelled 24+ hours before departure). *
                    </span>
                  </label>
                  {errors.acceptTerms && (
                    <p className="text-red text-[11px] ml-7 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      <span>{errors.acceptTerms}</span>
                    </p>
                  )}

                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      name="marketingConsent"
                      checked={Boolean(formData.marketingConsent)}
                      onChange={handleChange}
                      className="w-4 h-4 text-navy rounded border-line mt-0.5 focus:ring-navy accent-navy cursor-pointer shrink-0"
                    />
                    <span className="text-xs text-muted leading-relaxed">
                      Send me flight updates and WhatsApp travel advisories (Unchecked by default; DPDP compliant).
                    </span>
                  </label>
                </div>
              </div>
            </div>

            {/* Right 4 Cols: Sticky Fare Summary & Submit */}
            <aside className="lg:col-span-4 sticky top-20 space-y-4">
              <div className="bg-white rounded-2xl border border-line p-6 sm:p-8 shadow-xs space-y-6">
                <div>
                  <span className="text-xs font-mono uppercase tracking-wider text-muted font-semibold block">
                    Review Fare Details
                  </span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-3xl font-extrabold text-navy">
                      ₹{offer.price.totalInr.toLocaleString("en-IN")}
                    </span>
                    <span className="text-xs text-muted font-mono font-medium">
                      Sample
                    </span>
                  </div>
                  <span className="text-xs text-ink/75 mt-0.5 block">
                    Total inclusive of all taxes &amp; fees
                  </span>
                </div>

                <div className="space-y-2.5 py-4 border-t border-b border-line text-xs">
                  <div className="flex justify-between">
                    <span className="text-ink/80">Flight:</span>
                    <span className="font-semibold text-navy">{segment.flightNumber} ({offer.airline})</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink/80">Route:</span>
                    <span className="font-semibold text-navy">{offer.origin} &rarr; {offer.destination}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink/80">Time:</span>
                    <span className="font-mono text-navy">{segment.departureTime} – {segment.arrivalTime}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink/80">Base Fare:</span>
                    <span className="font-mono text-navy">₹{Math.round(offer.price.baseFarePaise / 100).toLocaleString("en-IN")}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink/80">Airport Taxes:</span>
                    <span className="font-mono text-navy">₹{Math.round((offer.price.taxesPaise + offer.price.feesPaise) / 100).toLocaleString("en-IN")}</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-ground text-[11px] text-ink/75 leading-relaxed border border-line/60">
                  <strong className="block text-navy font-semibold mb-0.5">Demo Reservation Notice:</strong>
                  Clicking Complete Demo Booking processes a simulated reservation. No money will be charged.
                </div>

                <PillButton
                  type="submit"
                  variant="blue"
                  size="lg"
                  disabled={isSubmitting}
                  className="w-full text-xs font-semibold py-3 shadow-md flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Complete Demo Booking</span>
                  <ArrowRight className="w-4 h-4" />
                </PillButton>
              </div>
            </aside>
          </form>
        </section>
      </main>

      <ContextualWhatsApp destinationName="Flight Checkout Help" isBookingPage={true} />
      <Footer />
    </div>
  );
}
