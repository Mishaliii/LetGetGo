"use client";

import React from "react";
import Link from "next/link";
import { Header, CategoryPills, Footer } from "@letgetgo/ui";
import { AlertCircle, ArrowLeft } from "lucide-react";

export default function DestinationDetailError({
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between font-poppins">
      <Header variant="inner" activePath="/destinations" />
      <CategoryPills activeCategory="destinations" />
      <main className="w-full flex-1 max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-red mx-auto" aria-hidden="true" />
        <h1 className="text-2xl font-bold text-navy">Unable to load destination</h1>
        <p className="text-xs sm:text-sm text-muted">
          Something went wrong while loading this Kerala destination guide.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={reset}
            className="px-5 py-2.5 rounded-full bg-navy text-white text-xs font-bold cursor-pointer"
          >
            Try again
          </button>
          <Link
            href="/destinations"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white text-navy border border-line text-xs font-bold"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>All Destinations</span>
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
