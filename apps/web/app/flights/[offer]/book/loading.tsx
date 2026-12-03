import React from "react";

export default function FlightBookLoading() {
  return (
    <div
      className="min-h-screen bg-ground text-ink flex flex-col font-poppins"
      aria-busy="true"
      aria-label="Loading flight booking"
    >
      <div className="h-16 bg-white border-b border-line" />
      <div className="h-12 bg-white border-b border-line" />
      <div className="bg-white border-b border-line px-4 sm:px-6 lg:px-10 py-6">
        <div className="max-w-7xl mx-auto h-12 rounded-xl bg-ground/50 animate-pulse" />
      </div>
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-10 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          <div className="h-64 rounded-2xl bg-white border border-line animate-pulse" />
          <div className="h-56 rounded-2xl bg-white border border-line animate-pulse" />
        </div>
        <div className="lg:col-span-4 h-96 rounded-2xl bg-white border border-line animate-pulse" />
      </div>
    </div>
  );
}
