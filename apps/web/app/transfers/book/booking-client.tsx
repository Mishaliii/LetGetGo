"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { PillButton, Badge } from "@letgetgo/ui";
import {
  ShieldCheck,
  AlertCircle,
  MapPin,
  CreditCard,
  QrCode,
  Building2,
  Wallet,
  Info
} from "lucide-react";
import type { TransferOffer, DemoTransferRoute } from "@letgetgo/db";
import { createTransferBookingAction } from "../../../lib/transfers";
import { MapLibreSingle } from "../../../components/maplibre-single";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

interface BookingClientProps {
  route: DemoTransferRoute;
  offer: TransferOffer;
  initialDate: string;
  initialPassengers: number;
  currentUser?: { id: string; email?: string } | null;
  isDemo: boolean;
  razorpayKeyId?: string;
}

export function BookingClient({
  route,
  offer,
  initialDate,
  initialPassengers,
  currentUser = null,
  isDemo,
  razorpayKeyId
}: BookingClientProps) {
  const router = useRouter();

  // Form State
  const [customerName, setCustomerName] = useState<string>("");
  const [customerEmail, setCustomerEmail] = useState<string>(currentUser?.email || "");
  const [customerPhone, setCustomerPhone] = useState<string>("");
  const [pickupDate, setPickupDate] = useState<string>(initialDate);
  const [pickupTime, setPickupTime] = useState<string>("10:00");
  const [pickupAddress, setPickupAddress] = useState<string>(
    route.originCode === "COK" ? "Terminal 3 Arrival Hall, Cochin International Airport" : route.originName
  );
  const [dropoffAddress, setDropoffAddress] = useState<string>(
    route.destinationName + " Resort / Hotel Address"
  );
  const [flightNumber, setFlightNumber] = useState<string>("");
  const [notes, setNotes] = useState<string>("");
  const [passengerCount, setPassengerCount] = useState<number>(initialPassengers);
  const [luggageCount, setLuggageCount] = useState<number>(Math.min(2, offer.vehicle.luggageCapacity));

  // Checkbox states
  const [termsAccepted, setTermsAccepted] = useState<boolean>(false);
  const [marketingConsent, setMarketingConsent] = useState<boolean>(false);

  // Payment method selection (UI only - card data never collected here per AGENTS.md §0b.6)
  const [paymentMethod, setPaymentMethod] = useState<"razorpay_upi" | "razorpay_card" | "razorpay_netbanking" | "razorpay_wallet">("razorpay_upi");

  // Submission state
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const totalFareInr = offer.pricing.totalAmountInr;
  const totalFarePaise = offer.pricing.totalAmountPaise;

  // Load Razorpay Checkout SDK dynamically if key is provided
  useEffect(() => {
    if (razorpayKeyId && typeof window !== "undefined" && !window.Razorpay) {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      document.body.appendChild(script);
    }
  }, [razorpayKeyId]);

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!termsAccepted) {
      setErrorMessage("Please accept the terms, cancellation policy, and booking conditions to proceed.");
      return;
    }

    if (!customerPhone.trim() || customerPhone.length < 10) {
      setErrorMessage("Please enter a valid 10-digit mobile/WhatsApp number for driver coordination.");
      return;
    }

    setSubmitting(true);

    try {
      // 1. Create booking in system
      const pickupDatetimeUtc = new Date(`${pickupDate}T${pickupTime}:00`).toISOString();

      const res = await createTransferBookingAction({
        routeSlug: route.slug,
        vehicleCode: offer.vehicle.code,
        pickupDatetimeUtc,
        pickupAddress,
        dropoffAddress,
        flightNumber: flightNumber.trim() || null,
        passengerCount,
        luggageCount,
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim(),
        customerPhone: customerPhone.trim(),
        notes: notes.trim() || null,
        totalAmountPaise: totalFarePaise,
        termsAccepted: true,
        marketingConsent
      });

      if (!res.success || !res.bookingId) {
        setErrorMessage(res.error || "Failed to create transfer booking. Please try again.");
        setSubmitting(false);
        return;
      }

      const bookingId = res.bookingId;

      // 2. Handle Payment:
      // If Razorpay Key is configured and Checkout SDK is loaded, launch Razorpay overlay
      if (razorpayKeyId && window.Razorpay) {
        const options = {
          key: razorpayKeyId,
          amount: totalFarePaise,
          currency: "INR",
          name: "LetGetGo Kerala Transfers",
          description: `Fixed Transfer: ${route.originName} to ${route.destinationName}`,
          prefill: {
            name: customerName,
            email: customerEmail,
            contact: customerPhone
          },
          theme: {
            color: "#042859"
          },
          handler: function (_response: unknown) {
            router.push(`/bookings/${bookingId}?payment=success`);
          },
          modal: {
            ondismiss: function () {
              setSubmitting(false);
              // Route to tracker in pending payment state
              router.push(`/bookings/${bookingId}?payment=pending`);
            }
          }
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
      } else {
        // Safe Demo or simulated checkout guard per §0b.6
        // Direct to unified booking tracker
        router.push(`/bookings/${bookingId}?payment=demo`);
      }
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : "An unexpected error occurred during booking.");
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full space-y-8">
      {/* Demo Warning Banner if in demo mode */}
      {isDemo && (
        <div
          data-testid="data-source-indicator"
          className="bg-amber-50 border border-amber-200 p-4 rounded-2xl text-xs text-amber-950 flex items-start gap-3"
        >
          <Info className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <span className="font-bold">Demo mode active: Not real fares or availability.</span>
            <p className="text-amber-800">
              Per AGENTS.md §3b, this journey runs on sample data. A demo booking never takes real payment and ends on a verified demo receipt.
            </p>
          </div>
        </div>
      )}

      {/* Main Two-Column Layout Matching 05-car-booking-payment-1.png */}
      <form onSubmit={handleBookingSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Booking Details Card */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-line p-6 sm:p-8 shadow-xs space-y-6">
          <div className="border-b border-line pb-4 flex items-center justify-between">
            <h2 className="text-xl sm:text-2xl font-extrabold text-navy tracking-tight">
              Booking Details
            </h2>
            <Badge variant="navy">{offer.vehicle.name}</Badge>
          </div>

          {/* Departure, Arrival & Price Summary Header (matching screenshot layout) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-ground p-4 rounded-2xl border border-line text-xs">
            <div>
              <span className="text-[10px] uppercase font-mono text-muted block mb-0.5">Departure</span>
              <span className="font-bold text-navy block text-sm">{route.originName}</span>
              <span className="text-[11px] text-muted font-mono">{route.originCode}</span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-mono text-muted block mb-0.5">Arrival</span>
              <span className="font-bold text-navy block text-sm">{route.destinationName}</span>
              <span className="text-[11px] text-muted font-mono">{route.destinationCode}</span>
            </div>
            <div className="sm:text-right border-t sm:border-t-0 pt-2 sm:pt-0 border-line">
              <span className="text-[10px] uppercase font-mono text-muted block mb-0.5">Total Fixed Price</span>
              <span className="font-extrabold text-navy font-mono text-xl sm:text-2xl text-navy">
                ₹{totalFareInr.toLocaleString("en-IN")}
              </span>
              <span className="text-[10px] text-emerald-700 block font-mono">Tolls &amp; Parking Included</span>
            </div>
          </div>

          {/* Transfer Summary Description */}
          <div className="space-y-1.5 text-xs text-ink/80 leading-relaxed bg-white border border-line p-4 rounded-2xl">
            <span className="font-bold text-navy block text-xs">Summary :</span>
            <p>
              Verified point-to-point transfer covering approximately {route.distanceKm} km along {route.highwayName}. 
              Typical travel time is {Math.round(route.typicalDurationMinutes / 60)} hours with dedicated AC {offer.vehicle.name}, Ghat-road certified driver, and 
              guaranteed baggage assistance. All highway toll charges, entry permits, and airport parking fees are completely included.
            </p>
          </div>

          {/* Passenger Information Fields */}
          <div className="space-y-4 pt-2">
            <h3 className="text-sm font-bold text-navy border-b border-line pb-2">
              Passenger Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="customer-name" className="block text-xs font-semibold text-navy mb-1">
                  Full Name *
                </label>
                <input
                  id="customer-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Anand Varma"
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-line bg-ground focus:bg-white focus:outline-none focus:border-navy text-ink"
                />
              </div>

              <div>
                <label htmlFor="customer-phone" className="block text-xs font-semibold text-navy mb-1">
                  WhatsApp Phone Number *
                </label>
                <input
                  id="customer-phone"
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-line bg-ground focus:bg-white focus:outline-none focus:border-navy text-ink font-mono"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="customer-email" className="block text-xs font-semibold text-navy mb-1">
                  Email Address (for booking confirmation) *
                </label>
                <input
                  id="customer-email"
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="anand@example.com"
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-line bg-ground focus:bg-white focus:outline-none focus:border-navy text-ink font-mono"
                />
              </div>
            </div>
          </div>

          {/* Pickup & Dropoff Specifics */}
          <div className="space-y-4 pt-2">
            <h3 className="text-sm font-bold text-navy border-b border-line pb-2">
              Pickup &amp; Drop-off Details
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="pickup-date" className="block text-xs font-semibold text-navy mb-1">
                  Pickup Date *
                </label>
                <input
                  id="pickup-date"
                  type="date"
                  required
                  value={pickupDate}
                  min={new Date().toISOString().split("T")[0]}
                  onChange={(e) => setPickupDate(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-line bg-ground focus:bg-white focus:outline-none focus:border-navy text-ink font-mono"
                />
              </div>

              <div>
                <label htmlFor="pickup-time" className="block text-xs font-semibold text-navy mb-1">
                  Pickup Time *
                </label>
                <input
                  id="pickup-time"
                  type="time"
                  required
                  value={pickupTime}
                  onChange={(e) => setPickupTime(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-line bg-ground focus:bg-white focus:outline-none focus:border-navy text-ink font-mono"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="pickup-address" className="block text-xs font-semibold text-navy mb-1">
                  Pickup Point / Airport Terminal Address *
                </label>
                <input
                  id="pickup-address"
                  type="text"
                  required
                  value={pickupAddress}
                  onChange={(e) => setPickupAddress(e.target.value)}
                  placeholder="e.g. Terminal 3 Arrival Pillar #4, Cochin Airport"
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-line bg-ground focus:bg-white focus:outline-none focus:border-navy text-ink"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="dropoff-address" className="block text-xs font-semibold text-navy mb-1">
                  Drop-off Address / Hotel Name *
                </label>
                <input
                  id="dropoff-address"
                  type="text"
                  required
                  value={dropoffAddress}
                  onChange={(e) => setDropoffAddress(e.target.value)}
                  placeholder="e.g. Fragrant Nature Resort, Pothamedu, Munnar"
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-line bg-ground focus:bg-white focus:outline-none focus:border-navy text-ink"
                />
              </div>

              <div>
                <label htmlFor="flight-num" className="block text-xs font-semibold text-navy mb-1">
                  Flight / Train Number (Optional)
                </label>
                <input
                  id="flight-num"
                  type="text"
                  value={flightNumber}
                  onChange={(e) => setFlightNumber(e.target.value)}
                  placeholder="e.g. 6E-204"
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-line bg-ground focus:bg-white focus:outline-none focus:border-navy text-ink font-mono uppercase"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="passengers-count" className="block text-xs font-semibold text-navy mb-1">
                    Pax
                  </label>
                  <select
                    id="passengers-count"
                    value={passengerCount}
                    onChange={(e) => setPassengerCount(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-line bg-ground focus:bg-white focus:outline-none focus:border-navy text-ink"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].slice(0, offer.vehicle.passengerCapacity).map((n) => (
                      <option key={n} value={n}>{n} Pax</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="luggage-count" className="block text-xs font-semibold text-navy mb-1">
                    Bags
                  </label>
                  <select
                    id="luggage-count"
                    value={luggageCount}
                    onChange={(e) => setLuggageCount(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-line bg-ground focus:bg-white focus:outline-none focus:border-navy text-ink"
                  >
                    {[0, 1, 2, 3, 4, 5, 6, 8, 10].slice(0, offer.vehicle.luggageCapacity + 1).map((n) => (
                      <option key={n} value={n}>{n} Bags</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="booking-notes" className="block text-xs font-semibold text-navy mb-1">
                  Special Requests / Driver Instructions (Optional)
                </label>
                <textarea
                  id="booking-notes"
                  rows={2}
                  maxLength={500}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Travelling with infant child seat, need Malayalam/English speaking driver..."
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-line bg-ground focus:bg-white focus:outline-none focus:border-navy text-ink"
                />
              </div>
            </div>
          </div>

          {/* Cancellation Policy & Terms Checkboxes (matching reference screen) */}
          <div className="space-y-3 pt-3 border-t border-line">
            <div className="p-3.5 rounded-2xl bg-emerald-50/60 border border-emerald-200/80 text-xs text-emerald-950 space-y-1">
              <span className="font-bold flex items-center gap-1.5 text-emerald-900">
                <ShieldCheck className="w-4 h-4 text-emerald-700" />
                <span>Transparent Cancellation &amp; Refund Terms</span>
              </span>
              <p className="text-[11px] leading-relaxed text-emerald-800">
                Free cancellation up to 12 hours before scheduled pickup. 100% refund processed automatically to your original payment method. Booking confirmation comes from operations/dispatch.
              </p>
            </div>

            <div className="flex items-start gap-2.5 pt-1">
              <input
                id="terms-checkbox"
                type="checkbox"
                required
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
                className="mt-0.5 rounded border-line text-navy focus:ring-navy h-4 w-4"
              />
              <label htmlFor="terms-checkbox" className="text-xs text-ink/80 leading-normal select-none">
                I agree to the Terms and Conditions, cancellation policy, and verified transfer carrier guidelines.
              </label>
            </div>

            {/* DPDP Act Marketing Consent (Unchecked by default per AGENTS.md §8) */}
            <div className="flex items-start gap-2.5">
              <input
                id="marketing-consent"
                type="checkbox"
                checked={marketingConsent}
                onChange={(e) => setMarketingConsent(e.target.checked)}
                className="mt-0.5 rounded border-line text-navy focus:ring-navy h-4 w-4"
              />
              <label htmlFor="marketing-consent" className="text-[11px] text-muted leading-normal select-none">
                I consent to receive travel updates and WhatsApp journey updates from LetGetGo (DPDP compliant; optional).
              </label>
            </div>
          </div>
        </div>

        {/* Right Column: Choose Payment Method Card (matching 05-car-booking-payment-1.png) */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-line p-6 sm:p-8 shadow-xs space-y-6 lg:sticky lg:top-24">
          <div className="border-b border-line pb-4">
            <h3 className="text-xl font-extrabold text-navy tracking-tight">
              Choose Payment Method
            </h3>
            <p className="text-xs text-muted mt-1">
              Protected by Razorpay Checkout. No card or CVV details are ever collected on this page.
            </p>
          </div>

          {/* Payment Method Selector Options */}
          <div className="space-y-3">
            {/* UPI Option */}
            <label
              className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all cursor-pointer ${
                paymentMethod === "razorpay_upi"
                  ? "border-navy bg-navy/5 text-navy font-semibold"
                  : "border-line bg-white hover:border-navy/50 text-ink/80"
              }`}
            >
              <div className="flex items-center gap-3">
                <input
                  type="radio"
                  name="payment_method"
                  value="razorpay_upi"
                  checked={paymentMethod === "razorpay_upi"}
                  onChange={() => setPaymentMethod("razorpay_upi")}
                  className="text-navy focus:ring-navy h-4 w-4"
                />
                <span className="text-xs sm:text-sm">UPI (Google Pay, PhonePe, Paytm, QR)</span>
              </div>
              <QrCode className="w-5 h-5 text-muted shrink-0" />
            </label>

            {/* Credit/Debit Card Option */}
            <label
              className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all cursor-pointer ${
                paymentMethod === "razorpay_card"
                  ? "border-navy bg-navy/5 text-navy font-semibold"
                  : "border-line bg-white hover:border-navy/50 text-ink/80"
              }`}
            >
              <div className="flex items-center gap-3">
                <input
                  type="radio"
                  name="payment_method"
                  value="razorpay_card"
                  checked={paymentMethod === "razorpay_card"}
                  onChange={() => setPaymentMethod("razorpay_card")}
                  className="text-navy focus:ring-navy h-4 w-4"
                />
                <span className="text-xs sm:text-sm">Credit / Debit Card (via Razorpay)</span>
              </div>
              <CreditCard className="w-5 h-5 text-muted shrink-0" />
            </label>

            {/* Net Banking Option */}
            <label
              className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all cursor-pointer ${
                paymentMethod === "razorpay_netbanking"
                  ? "border-navy bg-navy/5 text-navy font-semibold"
                  : "border-line bg-white hover:border-navy/50 text-ink/80"
              }`}
            >
              <div className="flex items-center gap-3">
                <input
                  type="radio"
                  name="payment_method"
                  value="razorpay_netbanking"
                  checked={paymentMethod === "razorpay_netbanking"}
                  onChange={() => setPaymentMethod("razorpay_netbanking")}
                  className="text-navy focus:ring-navy h-4 w-4"
                />
                <span className="text-xs sm:text-sm">Net Banking (50+ Indian Banks)</span>
              </div>
              <Building2 className="w-5 h-5 text-muted shrink-0" />
            </label>

            {/* Wallet Option */}
            <label
              className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all cursor-pointer ${
                paymentMethod === "razorpay_wallet"
                  ? "border-navy bg-navy/5 text-navy font-semibold"
                  : "border-line bg-white hover:border-navy/50 text-ink/80"
              }`}
            >
              <div className="flex items-center gap-3">
                <input
                  type="radio"
                  name="payment_method"
                  value="razorpay_wallet"
                  checked={paymentMethod === "razorpay_wallet"}
                  onChange={() => setPaymentMethod("razorpay_wallet")}
                  className="text-navy focus:ring-navy h-4 w-4"
                />
                <span className="text-xs sm:text-sm">Wallets (Paytm, Mobikwik, etc.)</span>
              </div>
              <Wallet className="w-5 h-5 text-muted shrink-0" />
            </label>
          </div>

          {/* Secure Checkout Overlay Notice */}
          <div className="bg-ground p-4 rounded-2xl border border-line text-xs space-y-1.5 text-ink/70">
            <div className="flex items-center gap-2 font-semibold text-navy">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Razorpay 256-bit Secure Gateway</span>
            </div>
            <p className="text-[11px] leading-relaxed">
              When you click Pay Now, Razorpay&apos;s certified payment overlay opens to handle authentication directly. Our platform stores zero card, CVV, or bank credentials.
            </p>
          </div>

          {/* Price Breakdown */}
          <div className="pt-2 border-t border-line space-y-2 text-xs">
            <div className="flex justify-between text-ink/70">
              <span>Transfer Base Fare</span>
              <span className="font-mono">₹{offer.pricing.baseFareInr.toLocaleString("en-IN")}</span>
            </div>
            <div className="flex justify-between text-ink/70">
              <span>Highway Tolls &amp; Parking</span>
              <span className="font-mono text-emerald-700 font-semibold">Included</span>
            </div>
            <div className="flex justify-between text-ink/70">
              <span>Driver Allowance &amp; Fuel</span>
              <span className="font-mono text-emerald-700 font-semibold">Included</span>
            </div>
            <div className="flex justify-between text-base font-bold text-navy pt-2 border-t border-line">
              <span>Total Payable</span>
              <span className="font-mono text-xl font-extrabold text-navy">
                ₹{totalFareInr.toLocaleString("en-IN")}
              </span>
            </div>
          </div>

          {/* Error Message */}
          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-red/10 border border-red/20 text-xs text-red flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Primary Pay Action */}
          <div className="pt-2">
            <PillButton
              type="submit"
              variant="primary"
              size="lg"
              className="w-full font-bold shadow-md justify-center text-sm"
              disabled={submitting}
            >
              {submitting ? "Preparing Checkout..." : `Pay ₹${totalFareInr.toLocaleString("en-IN")} with Razorpay`}
            </PillButton>
            <p className="text-[10px] text-muted text-center mt-2 font-mono">
              Instant confirmation • Encrypted via Razorpay
            </p>
          </div>
        </div>
      </form>

      {/* Map Section Below (Replacing Google Maps embed per AGENTS.md §0b.8) */}
      <section className="bg-white rounded-3xl border border-line p-6 sm:p-8 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-line pb-4">
          <div>
            <h3 className="text-lg font-bold text-navy flex items-center gap-2">
              <MapPin className="w-4 h-4 text-red" />
              <span>Kerala Route &amp; Terrain Map</span>
            </h3>
            <p className="text-xs text-muted">
              {route.originName} to {route.destinationName} via {route.highwayName} ({route.distanceKm} km)
            </p>
          </div>
          <span className="text-xs font-mono text-muted">
            Powered by MapLibre Open Data
          </span>
        </div>

        <div className="h-80 sm:h-96 w-full rounded-2xl overflow-hidden border border-line relative bg-ground">
          <MapLibreSingle
            name={`${route.originName} to ${route.destinationName}`}
            slug={route.slug}
            coordinates={route.destCoords}
            className="w-full h-full min-h-[320px]"
          />
        </div>
      </section>
    </div>
  );
}
