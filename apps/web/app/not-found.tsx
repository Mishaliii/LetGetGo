import React from "react";
import Link from "next/link";
import { Header, Footer } from "@letgetgo/ui";
import { Compass, Home, MapPin } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-white text-ink flex flex-col justify-between selection:bg-navy selection:text-white font-poppins">
      <Header />
      <main className="flex-1 max-w-3xl mx-auto px-4 py-16 sm:py-24 text-center flex flex-col items-center justify-center">
        <span className="text-xs uppercase font-mono font-bold tracking-widest text-red bg-ground border border-line px-3 py-1 rounded-full mb-4">
          Error 404 • Destination Not Found
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-navy tracking-tight mb-3">
          We couldn&apos;t find that Kerala journey
        </h1>
        <p className="text-sm sm:text-base text-muted max-w-lg mb-8 leading-relaxed">
          The page or destination you are looking for has moved or does not exist. Let&apos;s get you back on track to explore Kerala.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-navy text-white text-xs font-semibold hover:bg-navy/90 transition-colors shadow-xs"
          >
            <Home className="w-4 h-4" />
            <span>Return Home</span>
          </Link>
          <Link
            href="/plan"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-ground text-navy border border-line text-xs font-semibold hover:border-navy transition-colors"
          >
            <Compass className="w-4 h-4 text-red" />
            <span>Plan with AI</span>
          </Link>
          <Link
            href="/destinations"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-ground text-navy border border-line text-xs font-semibold hover:border-navy transition-colors"
          >
            <MapPin className="w-4 h-4 text-mid-blue" />
            <span>Explore Destinations</span>
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
