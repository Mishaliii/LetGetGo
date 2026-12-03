import React from "react";

export default function FlightsLoading() {
  return (
    <div
      className="min-h-screen bg-ground text-ink flex flex-col font-poppins"
      aria-busy="true"
      aria-label="Loading flights"
    >
      <div className="h-16 bg-white border-b border-line" />
      <div className="h-12 bg-white border-b border-line" />
      <div className="bg-white border-b border-line px-4 sm:px-6 lg:px-10 py-4">
        <div className="max-w-7xl mx-auto h-24 rounded-2xl border border-line bg-ground/40 animate-pulse" />
      </div>
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-10 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="hidden lg:block lg:col-span-3 h-96 rounded-2xl bg-white border border-line animate-pulse" />
        <div className="lg:col-span-9 space-y-3">
          <div className="h-12 rounded-2xl bg-white border border-line animate-pulse" />
          {[1, 2, 3, 4].map((idx) => (
            <div
              key={idx}
              className="h-24 rounded-2xl bg-white border border-line animate-pulse"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
