"use client";

import React from "react";
import {
  Plane,
  Train,
  Building2,
  Car,
  Luggage,
  Ship,
  MapPin
} from "lucide-react";

export interface CategoryItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  href?: string;
  disabled?: boolean;
  badge?: string;
}

export interface CategoryPillsProps {
  activeCategory?: string;
  onSelectCategory?: (id: string) => void;
  className?: string;
}

/**
 * Legacy #links category pill row:
 * - Flights -> /flights
 * - Stays -> /stays
 * - Cars -> /transfers
 * - Packages -> /packages
 * - Destinations -> /destinations
 * - Trains -> Coming soon (disabled)
 * - Cruise -> Coming soon (disabled)
 */
const CATEGORIES: CategoryItem[] = [
  { id: "flights", label: "Flights", href: "/flights", icon: <Plane className="w-4 h-4" aria-hidden="true" /> },
  { id: "stays", label: "Stays", href: "/stays", icon: <Building2 className="w-4 h-4" aria-hidden="true" /> },
  { id: "transfers", label: "Cars", href: "/transfers", icon: <Car className="w-4 h-4" aria-hidden="true" /> },
  { id: "packages", label: "Packages", href: "/packages", icon: <Luggage className="w-4 h-4" aria-hidden="true" /> },
  { id: "destinations", label: "Destinations", href: "/destinations", icon: <MapPin className="w-4 h-4" aria-hidden="true" /> },
  { id: "trains", label: "Trains", disabled: true, badge: "Coming soon", icon: <Train className="w-4 h-4" aria-hidden="true" /> },
  { id: "cruise", label: "Cruise", disabled: true, badge: "Coming soon", icon: <Ship className="w-4 h-4" aria-hidden="true" /> }
];

export function CategoryPills({
  activeCategory = "destinations",
  onSelectCategory,
  className = ""
}: CategoryPillsProps) {
  return (
    <nav
      aria-label="Travel Categories"
      className={`w-full bg-white border-b border-line py-4 px-4 overflow-x-auto no-scrollbar ${className}`}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-start md:justify-center gap-2.5 sm:gap-3 min-w-max">
        {CATEGORIES.map((cat) => {
          const isActive = cat.id === activeCategory;

          if (cat.disabled) {
            return (
              <span
                key={cat.id}
                aria-disabled="true"
                title={`${cat.label} — ${cat.badge || "Coming soon"}`}
                className="inline-flex items-center gap-2 h-10 px-3.5 rounded-full text-xs sm:text-sm font-medium bg-ground/60 text-muted border-2 border-line cursor-not-allowed select-none"
              >
                <span className="text-muted shrink-0">{cat.icon}</span>
                <span>{cat.label}</span>
                {cat.badge && (
                  <span className="text-[10px] bg-white border border-line text-muted px-2 py-0.5 rounded-full font-medium">
                    {cat.badge}
                  </span>
                )}
              </span>
            );
          }

          const pillClasses = `group inline-flex items-center gap-2 h-10 px-4 rounded-full text-xs sm:text-sm font-medium border-2 transition-colors select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy ${
            isActive
              ? "bg-blue border-blue text-white font-semibold"
              : "bg-white border-ink text-ink hover:bg-blue hover:border-blue hover:text-white"
          }`;

          if (cat.href) {
            return (
              <a
                key={cat.id}
                href={cat.href}
                onClick={() => onSelectCategory?.(cat.id)}
                className={pillClasses}
                aria-current={isActive ? "page" : undefined}
              >
                <span className="shrink-0">{cat.icon}</span>
                <span>{cat.label}</span>
              </a>
            );
          }

          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory?.(cat.id)}
              className={pillClasses}
              aria-current={isActive ? "page" : undefined}
            >
              <span className="shrink-0">{cat.icon}</span>
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
