"use client";

import React, { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

export interface FilterOption {
  id: string;
  label: string;
  count?: number;
  checked?: boolean;
}

export interface FilterSidebarGroupProps {
  title: string;
  options?: FilterOption[];
  isRange?: boolean;
  minRange?: number;
  maxRange?: number;
  currentRange?: number;
  rangeUnit?: string;
  isLoading?: boolean;
  isEmpty?: boolean;
  onToggleOption?: (id: string) => void;
  onRangeChange?: (value: number) => void;
  className?: string;
}

export function FilterSidebarGroup({
  title,
  options = [],
  isRange = false,
  minRange = 0,
  maxRange = 25000,
  currentRange = 15000,
  rangeUnit = "₹",
  isLoading = false,
  isEmpty = false,
  onToggleOption,
  onRangeChange,
  className = ""
}: FilterSidebarGroupProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [rangeVal, setRangeVal] = useState(currentRange);

  const handleRange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    setRangeVal(val);
    onRangeChange?.(val);
  };

  return (
    <div className={`border-b border-line py-4 text-ink ${className}`}>
      {/* Group Header */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        className="w-full flex justify-between items-center text-sm font-semibold text-ink hover:text-navy transition-colors select-none"
      >
        <span>{title}</span>
        {isOpen ? (
          <ChevronUp className="w-4 h-4 text-ink" aria-hidden="true" />
        ) : (
          <ChevronDown className="w-4 h-4 text-ink" aria-hidden="true" />
        )}
      </button>

      {isOpen && (
        <div className="pt-3 space-y-2.5">
          {isLoading ? (
            <div className="space-y-2 animate-pulse">
              <div className="h-4 bg-line/60 rounded w-3/4" />
              <div className="h-4 bg-line/60 rounded w-1/2" />
              <div className="h-4 bg-line/60 rounded w-2/3" />
            </div>
          ) : isEmpty ? (
            <p className="text-xs text-ink/70 italic py-1">No filter options available.</p>
          ) : isRange ? (
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold text-ink">
                <span>{rangeUnit} {minRange.toLocaleString()}</span>
                <span className="text-navy">{rangeUnit} {rangeVal.toLocaleString()}</span>
              </div>
              <input
                type="range"
                min={minRange}
                max={maxRange}
                step={500}
                value={rangeVal}
                onChange={handleRange}
                aria-label={title}
                className="w-full h-1.5 bg-line rounded-lg appearance-none cursor-pointer accent-navy"
              />
            </div>
          ) : (
            <div className="space-y-2">
              {options.map((opt) => (
                <label
                  key={opt.id}
                  className="flex items-center justify-between text-xs sm:text-sm text-ink hover:text-navy cursor-pointer select-none"
                >
                  <div className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={Boolean(opt.checked)}
                      onChange={() => onToggleOption?.(opt.id)}
                      className="w-4 h-4 rounded border-line text-navy focus:ring-navy focus:ring-1 cursor-pointer accent-navy"
                    />
                    <span>{opt.label}</span>
                  </div>
                  {opt.count !== undefined && (
                    <span className="text-xs text-ink font-mono bg-line/50 px-1.5 py-0.5 rounded">
                      {opt.count}
                    </span>
                  )}
                </label>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
