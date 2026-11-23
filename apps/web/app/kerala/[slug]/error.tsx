"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { Header, CategoryPills, Footer, PillButton } from "@letgetgo/ui";

export default function DestinationDetailError({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log error in production monitoring
  }, [error]);

  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between selection:bg-navy selection:text-white font-poppins">
      <Header variant="inner" activePath="/kerala" />
      <CategoryPills activeCategory="destinations" />

      <main className="max-w-md mx-auto py-20 px-6 text-center space-y-6 my-auto">
        <span className="text-xs uppercase tracking-widest text-muted font-semibold block font-mono">
          Error Loading Region
        </span>
        <h1 className="text-3xl font-bold text-navy">
          Unable to load destination data
        </h1>
        <p className="text-sm text-ink/75 leading-relaxed">
          An error occurred while loading verified routes and place citations. Please retry or browse the destinations index.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <PillButton onClick={() => reset()} variant="outline" size="md">
            Retry
          </PillButton>
          <Link href="/kerala">
            <PillButton variant="primary" size="md">
              Back to Destinations
            </PillButton>
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
