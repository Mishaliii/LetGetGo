import React from "react";

export default function FlightsLoading() {
  return (
    <div
      className="min-h-screen bg-white text-ink flex flex-col font-poppins"
      aria-busy="true"
      aria-label="Loading flights"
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
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-10 py-8 space-y-8">
        <div className="h-8 w-44 rounded-lg bg-ground animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-8 h-64 rounded-xl bg-ground animate-pulse" />
          <div className="md:col-span-4 h-64 rounded-xl bg-ground animate-pulse" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((idx) => (
            <div key={idx} className="h-24 rounded-xl bg-ground animate-pulse" />
          ))}
        </div>
      </div>
    </div>
  );
}
