import React from "react";
import { Header, CategoryPills, Footer } from "@letgetgo/ui";

export default function StayPhotosLoading() {
  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between font-poppins">
      <Header variant="inner" activePath="/stays" />
      <CategoryPills activeCategory="hotels" />
      <main className="w-full flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-8 space-y-6">
        <div className="h-24 bg-white rounded-2xl border border-line animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-64 bg-white rounded-2xl border border-line animate-pulse"
            />
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
