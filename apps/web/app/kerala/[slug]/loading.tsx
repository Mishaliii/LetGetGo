import React from "react";

export default function DestinationDetailLoading() {
  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-start">
      {/* Top placeholder */}
      <div className="w-full bg-white border-b border-line h-16 animate-pulse" />
      <div className="w-full bg-white border-b border-line h-12 animate-pulse" />

      {/* Main Skeleton */}
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 md:px-12 py-10 space-y-8 animate-pulse">
        <div className="space-y-4 max-w-xl">
          <div className="h-4 bg-line rounded w-32" />
          <div className="h-10 bg-line rounded w-64" />
          <div className="h-4 bg-line rounded w-full" />
          <div className="h-4 bg-line rounded w-5/6" />
        </div>

        <div className="w-full h-64 bg-line rounded-2xl" />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="h-40 bg-line rounded-2xl" />
          <div className="h-40 bg-line rounded-2xl" />
          <div className="h-40 bg-line rounded-2xl" />
        </div>
      </main>
    </div>
  );
}
