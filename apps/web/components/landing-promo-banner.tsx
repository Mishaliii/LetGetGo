import React from "react";
import { Plane } from "lucide-react";

export function LandingPromoBanner({ surface = "white" }: { surface?: "white" | "ground" } = {}) {
  return (
    <section
      className={`w-full ${surface === "ground" ? "bg-ground" : "bg-white"} border-b border-line py-12 md:py-16`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="rounded-3xl border border-line bg-ground p-6 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-8 shadow-xs">
          <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-2xl bg-white border border-line flex items-center justify-center shrink-0 shadow-2xs">
            <Plane className="w-14 h-14 text-navy stroke-[1.5]" aria-hidden="true" />
          </div>

          <div className="flex-1 text-center md:text-left space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy tracking-tight">
              Experience Flights and Hotel Booking with{" "}
              <span
                style={{
                  background: "var(--gradient-brand)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent"
                }}
              >
                LetGetGo
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-ink/75 max-w-2xl leading-relaxed">
              Explore domestic flights, stays, and fixed-fare road transfers with clear totals, upfront cancellation terms, and direct WhatsApp trip coordination.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
