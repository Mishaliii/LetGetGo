import React from "react";
import Link from "next/link";
import { Header, CategoryPills, Footer } from "@letgetgo/ui";
import { Compass, ArrowLeft } from "lucide-react";

export default function DestinationNotFound() {
  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between font-poppins">
      <Header variant="inner" activePath="/destinations" />
      <CategoryPills activeCategory="destinations" />
      <main className="w-full flex-1 max-w-xl mx-auto px-4 py-20 text-center space-y-5">
        <Compass className="w-14 h-14 text-navy/40 mx-auto" aria-hidden="true" />
        <h1 className="text-2xl sm:text-3xl font-bold text-navy">
          Destination Not Found
        </h1>
        <p className="text-sm text-muted">
          The destination you requested is not published or could not be found.
        </p>
        <div className="pt-2 flex flex-wrap justify-center gap-3">
          <Link
            href="/destinations"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-navy text-white text-xs font-bold"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Browse Destinations</span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-white text-navy border border-line text-xs font-bold"
          >
            Home
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
