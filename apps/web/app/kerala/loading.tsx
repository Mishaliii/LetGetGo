import React from "react";

export default function KeralaLoading() {
  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col justify-between selection:bg-mist selection:text-ink w-full overflow-x-hidden animate-pulse">
      {/* Header skeleton */}
      <div className="w-full bg-paper border-b border-mist px-4 sm:px-6 md:px-12 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="h-6 w-32 bg-mist/60 rounded" />
          <div className="h-8 w-20 bg-mist/40 rounded" />
        </div>
      </div>

      <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 md:px-12 py-16 space-y-16">
        {/* Hero skeleton */}
        <div className="max-w-[60ch] space-y-4">
          <div className="h-3 w-40 bg-mist/60 rounded" />
          <div className="h-10 w-3/4 bg-mist/50 rounded" />
          <div className="h-4 w-full bg-mist/40 rounded" />
          <div className="h-4 w-5/6 bg-mist/40 rounded" />
          <div className="h-10 w-44 bg-mist/50 rounded pt-2" />
        </div>

        {/* Map & selection skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center border-t border-mist pt-12">
          <div className="lg:col-span-5 space-y-4">
            <div className="h-3 w-32 bg-mist/60 rounded" />
            <div className="h-8 w-4/5 bg-mist/50 rounded" />
            <div className="h-16 w-full bg-mist/30 rounded" />
            <div className="flex gap-2">
              <div className="h-7 w-20 bg-mist/50 rounded" />
              <div className="h-7 w-20 bg-mist/50 rounded" />
              <div className="h-7 w-20 bg-mist/50 rounded" />
            </div>
          </div>
          <div className="lg:col-span-7">
            <div className="w-full h-80 sm:h-96 bg-mist/30 rounded border border-mist flex items-center justify-center">
              <span className="text-xs uppercase tracking-widest text-ink/40">
                Loading Kerala Road Geometry...
              </span>
            </div>
          </div>
        </div>

        {/* Directory cards skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-mist pt-12">
          {[1, 2, 3].map((i) => (
            <div key={i} className="border border-mist rounded p-6 space-y-4 bg-paper">
              <div className="h-4 w-28 bg-mist/60 rounded" />
              <div className="h-6 w-40 bg-mist/50 rounded" />
              <div className="h-12 w-full bg-mist/30 rounded" />
              <div className="h-4 w-32 bg-mist/40 rounded" />
            </div>
          ))}
        </div>
      </main>

      {/* Footer skeleton */}
      <div className="w-full border-t border-mist px-4 py-8 max-w-6xl mx-auto">
        <div className="h-4 w-48 bg-mist/40 rounded" />
      </div>
    </div>
  );
}
