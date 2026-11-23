import React from "react";
import { Info } from "lucide-react";

interface DemoBannerProps {
  className?: string;
  itemType?: string;
}

export function DemoBanner({ className = "", itemType = "fares or availability" }: DemoBannerProps) {
  return (
    <aside
      aria-label="Demo mode announcement"
      className={`w-full bg-navy text-white text-xs px-4 py-2 border-b border-white/10 ${className}`}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4 text-red shrink-0" aria-hidden="true" />
          <span className="font-medium tracking-wide">
            <strong className="font-semibold text-white">Demo data:</strong> not real {itemType}. Fictional airline carriers (&quot;Sample Air&quot;) and simulated schedules (AGENTS.md &sect;3b).
          </span>
        </div>
        <span className="hidden sm:inline-block font-mono text-[11px] text-white/70 bg-white/10 px-2 py-0.5 rounded">
          DEMO MODE
        </span>
      </div>
    </aside>
  );
}
