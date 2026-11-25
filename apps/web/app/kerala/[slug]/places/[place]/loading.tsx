import React from "react";

export default function PlaceDetailLoading() {
  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-start">
      <div className="w-full bg-white border-b border-line h-16 animate-pulse" />
      <div className="w-full bg-white border-b border-line h-12 animate-pulse" />

      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 md:px-12 py-10 space-y-8 animate-pulse font-poppins">
        <div className="space-y-4 max-w-xl">
          <div className="h-4 bg-line rounded w-32" />
          <div className="h-10 bg-line rounded w-72" />
          <div className="h-4 bg-line rounded w-full" />
        </div>

        <div className="w-full h-72 bg-line rounded-2xl" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-6">
            <div className="h-48 bg-line rounded-2xl" />
            <div className="h-64 bg-line rounded-2xl" />
          </div>
          <div className="lg:col-span-4 space-y-6">
            <div className="h-64 bg-line rounded-2xl" />
          </div>
        </div>
      </main>
    </div>
  );
}
