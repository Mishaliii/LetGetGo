"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { Button } from "@letgetgo/ui";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function KeralaError({ error, reset }: ErrorProps) {
  useEffect(() => {
    // Log unexpected errors safely
    console.error("Kerala directory error:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col justify-center items-center py-24 px-6 text-center">
      <div className="max-w-md w-full space-y-6">
        <span className="text-[11px] uppercase tracking-widest text-laterite font-semibold block">
          Directory Notice
        </span>
        <h1 className="font-display text-fluid-2xl text-ink font-normal leading-tight">
          We couldn&apos;t load the Kerala destinations index.
        </h1>
        <p className="font-body text-sm text-ink/75 leading-relaxed">
          The connection to our verified catalogue was interrupted. You can retry loading the directory or return to the verified transfers homepage.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <Button
            variant="primary"
            onClick={() => reset()}
            className="bg-laterite hover:bg-laterite/90 text-paper px-6 py-2.5 text-sm"
          >
            Try Again
          </Button>
          <Link href="/">
            <Button
              variant="outline"
              className="border-mist text-ink hover:bg-mist/30 px-6 py-2.5 text-sm w-full sm:w-auto"
            >
              Return to Homepage
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
