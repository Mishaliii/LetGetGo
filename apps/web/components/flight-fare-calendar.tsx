"use client";

import React from "react";
import { Calendar } from "lucide-react";
import { formatFlightDateReadable, getKolkataTodayIsoDate } from "@letgetgo/db";

export interface FlightFareCalendarProps {
  dateFareEntries: Array<[string, number]>;
  selectedDate: string;
  origin: string;
  destination: string;
  isDemo: boolean;
  isPending: boolean;
  onSelectDate: (dateStr: string) => void;
}

export function FlightFareCalendar({
  dateFareEntries,
  selectedDate,
  origin,
  destination,
  isDemo,
  isPending,
  onSelectDate
}: FlightFareCalendarProps) {
  const todayIso = getKolkataTodayIsoDate();
  const validEntries = dateFareEntries.filter(([dateStr]) => dateStr >= todayIso);
  if (validEntries.length === 0) return null;

  return (
    <section aria-label="Fare Calendar" className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-ink flex items-center gap-1.5">
          <Calendar className="w-4 h-4 text-navy" aria-hidden="true" />
          <span>Fare Calendar</span>
        </h2>
        <span className="text-xs text-muted">
          {origin} &rarr; {destination}
        </span>
      </div>
      <div className="bg-white rounded-md border border-line p-2.5 overflow-x-auto">
        <div className="flex items-center gap-2 min-w-max">
          {validEntries.map(([dateStr, fareInr]) => {
            const isSelected = dateStr === selectedDate;
            const readableDate = formatFlightDateReadable(dateStr);

            return (
              <button
                key={dateStr}
                type="button"
                disabled={isPending}
                onClick={() => onSelectDate(dateStr)}
                data-date={dateStr}
                className={`px-3 py-1.5 rounded-md border transition-colors cursor-pointer flex flex-col items-center min-w-[88px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue ${
                  isSelected
                    ? "bg-navy text-white border-navy font-semibold"
                    : "bg-white text-ink border-line hover:border-navy"
                }`}
              >
                <span className="text-[11px] uppercase tracking-wider">
                  {readableDate}
                </span>
                <span className="text-xs font-bold mt-0.5">
                  ₹{fareInr.toLocaleString("en-IN")}
                </span>
                {isDemo && (
                  <span
                    className={`text-[10px] ${
                      isSelected ? "text-white/80" : "text-muted"
                    }`}
                  >
                    Sample
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
