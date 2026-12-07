import React from "react";
import { Header, CategoryPills, Footer } from "@letgetgo/ui";

export default function StayBookLoading() {
  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between font-poppins">
      <Header variant="inner" activePath="/stays" />
      <CategoryPills activeCategory="hotels" />
      <main className="w-full flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          <div className="h-72 bg-white rounded-2xl border border-line animate-pulse" />
          <div className="h-44 bg-white rounded-2xl border border-line animate-pulse" />
        </div>
        <div className="lg:col-span-4 h-80 bg-white rounded-2xl border border-line animate-pulse" />
      </main>
      <Footer />
    </div>
  );
}
