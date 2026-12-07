import React from "react";
import { Header, CategoryPills, Footer } from "@letgetgo/ui";

export default function StayDetailLoading() {
  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between font-poppins">
      <Header variant="inner" activePath="/stays" />
      <CategoryPills activeCategory="hotels" />
      <main className="w-full flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-6 space-y-5">
        <div className="bg-white rounded-2xl border border-line p-6 space-y-3 animate-pulse">
          <div className="h-7 w-72 bg-ground rounded" />
          <div className="h-4 w-56 bg-ground rounded" />
          <div className="flex gap-2">
            <div className="h-5 w-24 bg-ground rounded" />
            <div className="h-5 w-20 bg-ground rounded" />
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-line p-5 space-y-3 animate-pulse">
          <div className="h-72 sm:h-96 w-full bg-ground rounded-xl" />
          <div className="flex gap-3">
            <div className="h-16 w-28 bg-ground rounded-lg" />
            <div className="h-16 w-28 bg-ground rounded-lg" />
            <div className="h-16 w-28 bg-ground rounded-lg" />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
