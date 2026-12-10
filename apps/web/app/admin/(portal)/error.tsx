"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";

export default function AdminError({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div
      role="alert"
      className="bg-white border border-red rounded-xl p-6 max-w-xl mx-auto my-8 space-y-4"
    >
      <div className="flex items-start gap-3 text-red">
        <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <h2 className="font-display text-lg font-semibold">Something went wrong</h2>
          <p className="text-sm text-ink mt-1">
            {error.message || "Unable to load this admin screen right now."}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => reset()}
        className="inline-flex items-center gap-2 rounded-full bg-navy text-white px-4 py-2 text-xs font-medium hover:bg-navy/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
      >
        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
        Try again
      </button>
    </div>
  );
}
