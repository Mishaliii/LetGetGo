"use client";

import React from "react";
import { X } from "lucide-react";

export interface FlightFilterDrawerProps {
  isOpen: boolean;
  filteredCount: number;
  onClose: () => void;
  children: React.ReactNode;
}

export function FlightFilterDrawer({
  isOpen,
  filteredCount,
  onClose,
  children
}: FlightFilterDrawerProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 lg:hidden flex"
      role="dialog"
      aria-modal="true"
      aria-label="Filter flights drawer"
    >
      <div
        className="fixed inset-0 bg-ink/50"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-80 max-w-[85vw] h-full bg-white border-r border-line p-4 overflow-y-auto shadow-xl flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-line">
            <span className="text-sm font-bold text-navy">Filter Flights</span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close filters"
              className="p-1.5 rounded-lg border border-line text-ink hover:bg-ground cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
          {children}
        </div>

        <div className="pt-4 mt-6 border-t border-line">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-full bg-navy py-2.5 text-xs font-semibold text-white hover:bg-navy/90 cursor-pointer"
          >
            Show {filteredCount} {filteredCount === 1 ? "flight" : "flights"}
          </button>
        </div>
      </div>
    </div>
  );
}
