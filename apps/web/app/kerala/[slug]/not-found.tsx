import React from "react";
import Link from "next/link";
import { Header, CategoryPills, Footer, PillButton } from "@letgetgo/ui";

export default function DestinationNotFound() {
  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between selection:bg-navy selection:text-white font-poppins">
      <Header variant="inner" activePath="/kerala" />
      <CategoryPills activeCategory="destinations" />

      <main className="max-w-xl mx-auto px-6 py-20 text-center space-y-6 my-auto">
        <span className="text-xs uppercase tracking-widest text-muted font-semibold block font-mono">
          404 &bull; Unpublished or Unknown Region
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold text-navy">
          Destination Not Found
        </h1>
        <p className="text-sm text-ink/75 leading-relaxed max-w-md mx-auto">
          The requested Kerala destination either does not exist or has not yet completed editorial fact-checking and route pricing verification.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link href="/kerala">
            <PillButton variant="primary" size="md">
              View Published Kerala Destinations
            </PillButton>
          </Link>
          <Link href="/">
            <PillButton variant="outline" size="md">
              Return Home
            </PillButton>
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
