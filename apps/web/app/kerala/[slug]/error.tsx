"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { Button } from "@letgetgo/ui";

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
    <div className="min-h-screen bg-paper text-ink flex flex-col justify-center items-center py-24 px-6 text-center space-y-6">
      <span className="text-xs uppercase tracking-widest text-laterite font-semibold block">
        Error Loading Destination
      </span>
      <h1 className="font-display text-3xl text-ink font-normal">
        Unable to load destination data
      </h1>
      <p className="text-sm text-ink/70 max-w-md">
        An error occurred while loading verified routes and place citations. Please retry or browse the destinations index.
      </p>
      <div className="flex gap-4">
        <Button onClick={() => reset()} variant="outline" size="sm">
          Retry
        </Button>
        <Link href="/kerala">
          <Button variant="primary" size="sm" className="bg-laterite text-paper">
            Back to Destinations
          </Button>
        </Link>
      </div>
    </div>
  );
}
