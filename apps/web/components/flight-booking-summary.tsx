"use client";

import React, { useState, useSyncExternalStore } from "react";
import type { FlightFareOption, FlightOffer } from "@letgetgo/db";
import { Check, Copy, ShieldCheck, Share2 } from "lucide-react";

const emptySubscribe = () => () => {};

export interface FlightBookingSummaryProps {
  offer: FlightOffer;
  paxCount: number;
  baseFarePaise: number;
  taxesAndFeesPaise: number;
  selectedOption: FlightFareOption | null;
  totalPaise: number;
}

export function FlightBookingSummary({
  offer,
  paxCount,
  baseFarePaise,
  taxesAndFeesPaise,
  selectedOption,
  totalPaise
}: FlightBookingSummaryProps) {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [copied, setCopied] = useState(false);

  const relativeSharePath = `/flights/${offer.id}/book?pax=${paxCount}`;
  const shareUrl = isClient
    ? `${window.location.origin}${relativeSharePath}`
    : `https://letgetgo.com${relativeSharePath}`;

  const handleCopyLink = async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const totalInr = Math.round(totalPaise / 100);
  const penaltyInr = Math.round(
    offer.cancellationPolicy.penaltyFeePaise / 100
  );

  return (
    <aside className="lg:col-span-4 lg:sticky lg:top-20 space-y-4">
      {/* Fare Summary Box */}
      <div
        id="baggage-fare-rules"
        className="bg-white rounded-md border border-line shadow-xs overflow-hidden"
      >
        <div className="px-5 py-3.5 border-b border-line flex items-baseline justify-between gap-2">
          <h2 className="text-base font-bold text-navy">Fare Summary</h2>
          <span className="text-xs text-muted">
            Travelers: {paxCount} {paxCount === 1 ? "Adult" : "Adults"}
          </span>
        </div>

        <div className="p-5 space-y-4 text-xs">
          <div className="space-y-2 pb-3 border-b border-line">
            <div className="flex justify-between">
              <span className="text-ink/80">Base Fare</span>
              <span className="font-mono font-semibold text-ink">
                ₹{Math.round(baseFarePaise / 100).toLocaleString("en-IN")}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink/80">Taxes &amp; Fees</span>
              <span className="font-mono font-semibold text-ink">
                ₹{Math.round(taxesAndFeesPaise / 100).toLocaleString("en-IN")}
              </span>
            </div>
            {selectedOption && selectedOption.priceDeltaPaise > 0 && (
              <div className="flex justify-between">
                <span className="text-ink/80">
                  Fare Option ({selectedOption.title})
                </span>
                <span className="font-mono font-semibold text-ink">
                  +₹{selectedOption.priceDeltaInr.toLocaleString("en-IN")}
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-2 pb-3 border-b border-line">
            <div>
              <span className="text-sm font-bold text-navy block">
                Total Amount
              </span>
              <span className="text-[11px] text-muted">
                All taxes included &bull; {paxCount}{" "}
                {paxCount === 1 ? "passenger" : "passengers"}
              </span>
            </div>
            <div className="text-right">
              <span className="text-2xl font-extrabold text-navy font-mono">
                ₹{totalInr.toLocaleString("en-IN")}
              </span>
              {offer.isDemo && (
                <span className="block text-[10px] font-mono bg-navy text-white px-1.5 py-0.5 rounded w-fit ml-auto mt-0.5">
                  Sample
                </span>
              )}
            </div>
          </div>

          {/* Plain Cancellation & Refund Terms */}
          <div className="p-3 rounded-md bg-ground/50 border border-line space-y-1.5">
            <div className="flex items-center gap-1.5 font-semibold text-navy">
              <ShieldCheck className="w-4 h-4 text-navy shrink-0" aria-hidden="true" />
              <span>Cancellation &amp; Refund Terms</span>
            </div>
            <p className="text-ink/80 leading-relaxed">
              {offer.cancellationPolicy.refundTerms} Standard fee: ₹
              {penaltyInr.toLocaleString("en-IN")} per passenger.
            </p>
          </div>

          {/* Baggage Rules summary */}
          <div className="p-3 rounded-md bg-ground/50 border border-line space-y-1">
            <strong className="block text-navy font-semibold">
              Baggage Allowance
            </strong>
            <p className="text-ink/80">
              Cabin: {offer.baggage.cabin || "Not provided by this fare"}
            </p>
            <p className="text-ink/80">
              Check-in: {offer.baggage.checkin || "Not provided by this fare"}
            </p>
          </div>

          {/* Seller Disclosure */}
          <div className="p-3 rounded-md bg-ground/50 border border-line space-y-1">
            <strong className="block text-navy font-semibold">
              Seller Disclosure
            </strong>
            <p className="text-ink/80 leading-relaxed">
              {offer.sellerDisclosure}
            </p>
          </div>
        </div>
      </div>

      {/* Share this deal (copy link only, never sends email) + True LetGetGo statements */}
      <div className="bg-white rounded-md border border-line shadow-xs overflow-hidden">
        <div className="px-5 py-3 border-b border-line flex items-center gap-2">
          <Share2 className="w-4 h-4 text-navy" aria-hidden="true" />
          <h2 className="text-base font-bold text-navy">Share this deal</h2>
        </div>

        <div className="p-5 space-y-4">
          <div className="space-y-2">
            <label htmlFor="share-deal-url" className="sr-only">
              Booking page link
            </label>
            <input
              id="share-deal-url"
              type="text"
              readOnly
              value={shareUrl}
              className="w-full px-3 py-2 text-xs font-mono rounded-md border border-line bg-ground/40 text-ink"
            />
            <button
              type="button"
              onClick={handleCopyLink}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-gradient-brand px-4 py-2 text-xs font-bold text-white hover:opacity-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Link copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copy link</span>
                </>
              )}
            </button>
          </div>

          <div className="rounded-md bg-ground/50 border border-line p-4 space-y-2">
            <h3 className="text-xs font-bold text-navy uppercase tracking-wide">
              Booking with LetGetGo
            </h3>
            <ul className="space-y-1.5 text-xs text-ink/85 list-disc pl-4">
              <li>Total INR fare is shown on this page before you pay.</li>
              <li>
                Plain-language cancellation and refund terms are displayed upfront.
              </li>
              <li>
                {offer.isDemo
                  ? "This is a demo booking and takes no payment."
                  : "Requests are confirmed by our ops team or supplier before payment."}
              </li>
            </ul>
          </div>
        </div>
      </div>
    </aside>
  );
}
