import React from "react";
import { Header, CategoryPills, Footer } from "@letgetgo/ui";

export default function KeralaLoading() {
  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between selection:bg-navy selection:text-white w-full overflow-x-hidden animate-pulse">
      <Header variant="inner" activePath="/kerala" />
      <CategoryPills activeCategory="stays" />

      <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 md:px-12 py-10 space-y-10 flex-1">
        {/* Hero skeleton */}
        <div className="bg-white rounded-2xl border border-line p-8 space-y-4">
          <div className="h-3 w-40 bg-line rounded" />
          <div className="h-10 w-2/3 bg-line rounded" />
          <div className="h-4 w-full bg-line rounded" />
          <div className="h-10 w-44 bg-line rounded-full pt-2" />
        </div>

        {/* Map & selection skeleton */}
        <div className="bg-white rounded-2xl border border-line p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-4">
            <div className="h-3 w-32 bg-line rounded" />
            <div className="h-8 w-4/5 bg-line rounded" />
            <div className="h-16 w-full bg-line rounded" />
            <div className="flex gap-2">
              <div className="h-8 w-20 bg-line rounded-full" />
              <div className="h-8 w-20 bg-line rounded-full" />
              <div className="h-8 w-20 bg-line rounded-full" />
            </div>
          </div>
          <div className="lg:col-span-7">
            <div className="w-full h-80 bg-line/60 rounded-xl flex items-center justify-center">
              <span className="text-xs uppercase tracking-widest text-muted">
                Loading Kerala Road Geometry...
              </span>
            </div>
          </div>
        </div>

        {/* Directory cards skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="border border-line rounded-2xl p-6 space-y-4 bg-white">
              <div className="h-4 w-28 bg-line rounded" />
              <div className="h-6 w-40 bg-line rounded" />
              <div className="h-12 w-full bg-line rounded" />
              <div className="h-4 w-32 bg-line rounded" />
            </div>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}
