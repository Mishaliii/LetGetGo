import React from "react";
import Link from "next/link";
import { Navigation, Footer, Button } from "@letgetgo/ui";

export default function DestinationNotFound() {
  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col justify-between">
      <Navigation brandName="LetGetGo" />

      <main className="max-w-xl mx-auto px-6 py-24 text-center space-y-6">
        <span className="text-xs uppercase tracking-widest text-laterite font-semibold block">
          404 &bull; Unpublished or Unknown Region
        </span>
        <h1 className="font-display text-3xl sm:text-4xl text-ink font-normal">
          Destination Not Found
        </h1>
        <p className="font-body text-sm text-ink/70 leading-relaxed">
          The requested Kerala destination either does not exist or has not yet completed editorial fact-checking and route pricing verification.
        </p>
        <div>
          <Link href="/kerala">
            <Button variant="primary" className="bg-laterite text-paper px-6 py-2.5 text-sm">
              View Published Kerala Destinations
            </Button>
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
