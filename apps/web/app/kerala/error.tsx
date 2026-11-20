"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { PillButton, Header, Footer } from "@letgetgo/ui";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function KeralaError({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error("Kerala directory error:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between selection:bg-navy selection:text-white font-poppins">
      <Header variant="inner" activePath="/kerala" />

      <main className="flex-1 flex items-center justify-center py-16 px-6">
        <div className="bg-white rounded-2xl border border-line p-8 max-w-md w-full space-y-6 text-center shadow-xs">
          <span className="text-xs uppercase tracking-widest text-red font-semibold block">
            Directory Notice
          </span>
          <h1 className="text-2xl font-bold text-navy leading-tight">
            We couldn&apos;t load the Kerala destinations index.
          </h1>
          <p className="text-sm text-ink/75 leading-relaxed">
            The connection to our verified catalogue was interrupted. You can retry loading the directory or return to the verified transfers homepage.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <PillButton
              variant="primary"
              onClick={() => reset()}
              size="md"
            >
              Try Again
            </PillButton>
            <Link href="/">
              <PillButton
                variant="outline"
                size="md"
                className="w-full sm:w-auto"
              >
                Return to Homepage
              </PillButton>
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
