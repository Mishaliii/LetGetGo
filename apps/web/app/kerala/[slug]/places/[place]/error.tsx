"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { PillButton } from "@letgetgo/ui";
import { AlertCircle, ArrowLeft } from "lucide-react";

export default function PlaceDetailError({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[PlaceDetailError] Encountered runtime error:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col items-center justify-center p-6 text-center font-poppins">
      <div className="max-w-md bg-white rounded-3xl p-8 border border-line shadow-xs space-y-4">
        <div className="w-12 h-12 rounded-full bg-red/10 text-red flex items-center justify-center mx-auto">
          <AlertCircle className="w-6 h-6" />
        </div>

        <h2 className="text-xl font-bold text-navy">
          Place Information Unavailable
        </h2>

        <p className="text-xs sm:text-sm text-ink/75 leading-relaxed">
          We encountered an issue reading this place catalog or its verified review history.
        </p>

        <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
          <PillButton variant="primary" size="md" onClick={() => reset()}>
            Retry
          </PillButton>
          <Link href="/kerala">
            <PillButton variant="outline" size="md" className="w-full">
              <ArrowLeft className="w-4 h-4 mr-1.5" />
              <span>Back to Kerala</span>
            </PillButton>
          </Link>
        </div>
      </div>
    </div>
  );
}
