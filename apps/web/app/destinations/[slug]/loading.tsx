import React from "react";
import { Header, CategoryPills, Footer } from "@letgetgo/ui";

export default function DestinationDetailLoading() {
  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between font-poppins">
      <Header variant="inner" activePath="/destinations" />
      <CategoryPills activeCategory="destinations" />
      <main className="w-full flex-1 max-w-7xl mx-auto px-4 sm:px-6 md:px-12 py-10 space-y-8">
        <div className="bg-white rounded-2xl border border-line p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 animate-pulse">
          <div className="lg:col-span-7 space-y-4">
            <div className="h-5 w-32 bg-ground rounded" />
            <div className="h-10 w-64 bg-ground rounded" />
            <div className="h-16 w-full bg-ground rounded" />
          </div>
          <div className="lg:col-span-5 h-64 bg-ground rounded-2xl" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse">
          <div className="h-36 bg-white rounded-2xl border border-line" />
          <div className="h-36 bg-white rounded-2xl border border-line" />
          <div className="h-36 bg-white rounded-2xl border border-line" />
        </div>
      </main>
      <Footer />
    </div>
  );
}
