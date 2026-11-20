"use client";

import React from "react";
import {
  Plane,
  Building2,
  Car,
  Package,
  Users,
  Compass
} from "lucide-react";

export interface CategoryItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  href?: string;
}

export interface CategoryPillsProps {
  activeCategory?: string;
  onSelectCategory?: (id: string) => void;
  className?: string;
}

const CATEGORIES: CategoryItem[] = [
  { id: "flights", label: "Flights", icon: <Plane className="w-4 h-4" /> },
  { id: "stays", label: "Stays", icon: <Building2 className="w-4 h-4" /> },
  { id: "transfers", label: "Transfers", icon: <Car className="w-4 h-4" /> },
  { id: "packages", label: "Packages", icon: <Package className="w-4 h-4" /> },
  { id: "group-trips", label: "Group Trips", icon: <Users className="w-4 h-4" /> },
  { id: "plan-a-trip", label: "Plan a trip", icon: <Compass className="w-4 h-4" /> }
];

export function CategoryPills({
  activeCategory = "flights",
  onSelectCategory,
  className = ""
}: CategoryPillsProps) {
  return (
    <nav
      aria-label="Travel Categories"
      className={`w-full bg-white border-b border-line py-3 px-4 overflow-x-auto no-scrollbar ${className}`}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-start sm:justify-center gap-2 sm:gap-4 min-w-max">
        {CATEGORIES.map((cat) => {
          const isActive = cat.id === activeCategory;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory?.(cat.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-all select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy ${
                isActive
                  ? "bg-navy text-white shadow-sm ring-1 ring-navy"
                  : "bg-ground/60 text-ink hover:bg-ground hover:text-navy border border-line/60"
              }`}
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
