"use client";

import React from "react";
import Link from "next/link";
import { Header, CategoryPills, Footer, PillButton } from "@letgetgo/ui";
import { AlertCircle } from "lucide-react";

export default function StaysError({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between font-poppins">
      <Header variant="inner" activePath="/stays" />
      <CategoryPills activeCategory="stays" />
      <main className="max-w-xl mx-auto px-4 py-16 w-full">
        <div className="bg-white border border-line rounded-md p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-red/10 text-red flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-bold text-navy">Unable to load stays</h1>
          <p className="text-xs text-muted">
            {error.message || "Could not load Kerala stays right now. Please try again."}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <PillButton variant="outline" size="sm" onClick={reset}>
              Try again
            </PillButton>
            <Link href="/stays">
              <PillButton variant="red" size="sm">
                Reset Stays Search
              </PillButton>
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
