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
 * CategoryPills aligned with lead reference screen (03-train-results-1.png) and AGENTS.md §0b.3:
 * - Flights -> /flights
 * - Trains -> Coming soon (disabled)
 * - Hotels -> /stays
 * - Cars -> /transfers
 * - Flight + Hotel -> Coming soon (disabled)
 * - Cruise -> Coming soon (disabled)
 * - Destinations -> /kerala
 * Packages, Group Trips, and Plan a trip are accessed via dedicated page sections/navigation.
 */
const CATEGORIES: CategoryItem[] = [
  { id: "flights", label: "Flights", href: "/flights", icon: <Plane className="w-4 h-4" /> },
  { id: "trains", label: "Trains", disabled: true, badge: "Coming soon", icon: <Train className="w-4 h-4" /> },
  { id: "stays", label: "Hotels", href: "/stays", icon: <Building2 className="w-4 h-4" /> },
  { id: "transfers", label: "Cars", href: "/transfers", icon: <Car className="w-4 h-4" /> },
  { id: "flight-hotel", label: "Flight + Hotel", disabled: true, badge: "Coming soon", icon: <Luggage className="w-4 h-4" /> },
  { id: "cruise", label: "Cruise", disabled: true, badge: "Coming soon", icon: <Ship className="w-4 h-4" /> },
  { id: "destinations", label: "Destinations", href: "/kerala", icon: <MapPin className="w-4 h-4" /> }
];

export function CategoryPills({
  activeCategory = "destinations",
  onSelectCategory,
  className = ""
}: CategoryPillsProps) {
  return (
    <nav
      aria-label="Travel Categories"
      className={`w-full bg-white border-b border-line py-3 px-4 overflow-x-auto no-scrollbar ${className}`}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-start sm:justify-center gap-2 sm:gap-3 min-w-max">
        {CATEGORIES.map((cat) => {
          const isActive = cat.id === activeCategory;

          if (cat.disabled) {
            return (
              <span
                key={cat.id}
                aria-disabled="true"
                title={`${cat.label} (Coming soon)`}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium bg-ground/50 text-muted/70 border border-line/60 cursor-not-allowed select-none opacity-70"
              >
                <span className="text-muted/60">{cat.icon}</span>
                <span>{cat.label}</span>
                {cat.badge && (
                  <span className="text-[10px] bg-line/80 text-muted px-1.5 py-0.5 rounded-full font-mono">
                    {cat.badge}
                  </span>
                )}
              </span>
            );
          }

          const buttonClasses = `inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-all select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy ${
            isActive
              ? "bg-navy text-white shadow-xs ring-1 ring-navy font-semibold"
              : "bg-ground/70 text-ink hover:bg-ground hover:text-navy border border-line"
          }`;

          if (cat.href) {
            return (
              <a
                key={cat.id}
                href={cat.href}
                onClick={() => onSelectCategory?.(cat.id)}
                className={buttonClasses}
                aria-current={isActive ? "page" : undefined}
              >
                <span className={isActive ? "text-white" : "text-navy"}>
                  {cat.icon}
                </span>
                <span>{cat.label}</span>
              </a>
            );
          }

          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory?.(cat.id)}
              className={buttonClasses}
              aria-current={isActive ? "page" : undefined}
            >
              <span className={isActive ? "text-white" : "text-navy"}>
                {cat.icon}
              </span>
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
