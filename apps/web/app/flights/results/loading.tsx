import React from "react";

export default function FlightResultsLoading() {
  return (
    <div
      className="min-h-screen bg-ground text-ink flex flex-col font-poppins"
      aria-busy="true"
      aria-label="Loading flight results"
    >
      <div className="h-16 bg-white border-b border-line" />
      <div className="h-12 bg-white border-b border-line" />
      <div className="bg-gradient-brand px-4 sm:px-6 lg:px-10 py-6">
        <div className="max-w-7xl mx-auto space-y-4">
          <div className="h-8 w-28 mx-auto rounded-full bg-white/20 animate-pulse" />
          <div className="h-10 w-80 mx-auto rounded-full bg-white/25 animate-pulse" />
          <div className="h-14 w-full rounded-2xl lg:rounded-full bg-white/90 animate-pulse" />
        </div>
      </div>
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-10 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="hidden lg:block lg:col-span-3 h-[480px] rounded-lg bg-white border border-line animate-pulse" />
          <div className="lg:col-span-9 space-y-4">
            <div className="h-20 rounded-md bg-white border border-line animate-pulse" />
            <div className="h-12 rounded-md bg-white border border-line animate-pulse" />
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="h-32 rounded-md bg-white border border-line animate-pulse"
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
