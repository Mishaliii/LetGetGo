import React from "react";

export default function KeralaLoading() {
  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col justify-center items-center py-24">
      <div className="max-w-md w-full px-6 text-center space-y-4">
        <span className="text-xs uppercase tracking-widest text-monsoon font-semibold animate-pulse">
          Loading Destination Directory...
        </span>
        <h2 className="font-display text-2xl text-ink font-normal">
          Where in Kerala next?
        </h2>
        <p className="text-xs text-ink/60">
          Gathering verified road transfer routes, fact-checked coordinates, and regional climate notes.
        </p>
      </div>
    </div>
  );
}
