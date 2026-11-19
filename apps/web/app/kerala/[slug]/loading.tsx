import React from "react";

export default function DestinationDetailLoading() {
  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col justify-center items-center py-24">
      <div className="max-w-md w-full px-6 text-center space-y-4">
        <span className="text-xs uppercase tracking-widest text-monsoon font-semibold animate-pulse">
          Loading Destination Guide...
        </span>
        <h2 className="font-display text-2xl text-ink font-normal">
          Kerala Field Guide
        </h2>
        <p className="text-xs text-ink/60">
          Fetching verified places of interest, fact-checked coordinates, and active transfer fares.
        </p>
      </div>
    </div>
  );
}
