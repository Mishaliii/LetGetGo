"use client";

import React, { useState } from "react";
import { PillButton } from "./pill-button";
import { ShieldCheck, Loader2 } from "lucide-react";

export interface FareSummaryBreakdownItem {
  label: string;
  amountPaise?: number;
  placeholderText?: string;
}

export interface FareSummaryPanelProps {
  baseFarePaise?: number;
  taxesPaise?: number;
  convenienceFeePaise?: number;
  discountPaise?: number;
  totalPaise?: number;
  /** When true, renders placeholder figures (e.g. "₹ ----") without fake numbers */
  isPlaceholder?: boolean;
  isLoading?: boolean;
  error?: string;
  onApplyPromo?: (code: string) => void;
  onCheckout?: () => void;
  checkoutButtonText?: string;
  className?: string;
}

function formatPaiseToInr(paise?: number): string {
  if (paise === undefined || isNaN(paise)) return "₹ ----";
  const rupees = Math.floor(paise / 100);
  return `₹ ${rupees.toLocaleString("en-IN")}`;
}

export function FareSummaryPanel({
  baseFarePaise,
  taxesPaise,
  convenienceFeePaise,
  discountPaise = 0,
  totalPaise,
  isPlaceholder = false,
  isLoading = false,
  error,
  onApplyPromo,
  onCheckout,
  checkoutButtonText = "Proceed to Booking",
  className = ""
}: FareSummaryPanelProps) {
  const [promoInput, setPromoInput] = useState("");
  const [promoError, setPromoError] = useState<string | null>(null);

  const calculatedTotal =
    totalPaise !== undefined
      ? totalPaise
      : (baseFarePaise || 0) + (taxesPaise || 0) + (convenienceFeePaise || 0) - (discountPaise || 0);

  const handlePromoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoInput.trim()) {
      setPromoError("Enter a coupon or promo code");
      return;
    }
    setPromoError(null);
    onApplyPromo?.(promoInput.trim());
  };

  return (
    <div
      className={`bg-white rounded-xl border border-line p-5 sm:p-6 shadow-sm space-y-5 text-ink ${className}`}
    >
      <div className="flex items-center justify-between border-b border-line pb-3">
        <h3 className="font-semibold text-base sm:text-lg text-ink">Fare Summary</h3>
        <span className="text-xs text-muted">1 Adult</span>
      </div>

      {isLoading ? (
        <div className="py-8 flex flex-col items-center justify-center space-y-2 text-muted">
          <Loader2 className="w-6 h-6 animate-spin text-navy" />
          <span className="text-xs">Calculating verified fare...</span>
        </div>
      ) : (
        <div className="space-y-3 text-sm">
          <div className="flex justify-between items-center">
            <span className="text-muted">Base Fare</span>
            <span className="font-medium text-ink">
              {isPlaceholder ? "₹ ----" : formatPaiseToInr(baseFarePaise)}
            </span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-muted">Taxes & Surcharges</span>
            <span className="font-medium text-ink">
              {isPlaceholder ? "₹ ----" : formatPaiseToInr(taxesPaise)}
            </span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-muted">Convenience Fee</span>
            <span className="font-medium text-ink">
              {isPlaceholder ? "₹ ----" : formatPaiseToInr(convenienceFeePaise)}
            </span>
          </div>

          {discountPaise > 0 && !isPlaceholder && (
            <div className="flex justify-between items-center text-emerald-700">
              <span>Promo Discount</span>
              <span className="font-semibold">- {formatPaiseToInr(discountPaise)}</span>
            </div>
          )}

          <div className="pt-3 border-t border-line flex justify-between items-baseline">
            <span className="text-base font-semibold text-ink">Total Fare</span>
            <span className="text-xl sm:text-2xl font-bold text-red">
              {isPlaceholder ? "₹ ----" : formatPaiseToInr(calculatedTotal)}
            </span>
          </div>
        </div>
      )}

      {/* Promo Code Form */}
      <form onSubmit={handlePromoSubmit} className="space-y-1.5 pt-2 border-t border-line">
        <div className="flex gap-2">
          <input
            type="text"
            value={promoInput}
            onChange={(e) => setPromoInput(e.target.value)}
            placeholder="Promo code"
            disabled={isLoading}
            className="flex-1 rounded-md border border-line px-3 py-2 text-xs uppercase tracking-wider text-ink placeholder:text-muted/60 focus:outline-none focus:border-navy"
          />
          <button
            type="submit"
            disabled={isLoading}
            className="px-4 py-2 bg-navy text-white text-xs font-semibold rounded-md hover:bg-navy/90 transition-colors disabled:opacity-50"
          >
            Apply
          </button>
        </div>
        {(promoError || error) && (
          <p className="text-xs text-red font-medium">{promoError || error}</p>
        )}
      </form>

      {/* Trust Signal */}
      <div className="bg-ground/70 rounded-lg p-3 flex items-start gap-2.5 text-xs text-ink">
        <ShieldCheck className="w-4 h-4 text-navy shrink-0 mt-0.5" />
        <p className="leading-tight">
          Clear upfront pricing. Free cancellation within 24 hours on eligible fare types.
        </p>
      </div>

      {/* Primary Action Button */}
      <PillButton
        variant="gradient"
        size="lg"
        className="w-full justify-center"
        onClick={onCheckout}
        disabled={isLoading}
      >
        {checkoutButtonText}
      </PillButton>
    </div>
  );
}
