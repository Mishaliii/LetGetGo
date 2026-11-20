import React from "react";
import { Header, Footer, Badge } from "@letgetgo/ui";

interface HotelsPageProps {
  searchParams: Promise<{
    destination?: string;
    checkin?: string;
    guests?: string;
  }>;
}

export default async function HotelsPage({ searchParams }: HotelsPageProps) {
  const params = await searchParams;
  const destination = params.destination ? params.destination.toUpperCase() : "MUNNAR";

  return (
    <div className="min-h-screen bg-white text-ink flex flex-col justify-between font-poppins">
      <Header variant="inner" />
      <main className="w-full flex-1 max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <div className="flex items-center gap-3">
          <Badge variant="navy">Curated Stays</Badge>
          <span className="text-xs text-muted">Homestays, plantation bungalows &amp; boutique resorts</span>
        </div>
        <h1 className="text-3xl font-extrabold text-navy">
          Stays in {destination}
        </h1>
        <p className="text-muted text-sm">
          Destination: {destination} {params.guests ? `| ${params.guests} guests` : ""}
        </p>
        <div className="p-8 rounded-2xl border border-line bg-ground text-center space-y-2">
          <p className="font-semibold text-navy">Direct Host Connections &amp; Verified Properties</p>
          <p className="text-xs text-muted max-w-md mx-auto">
            Catalogue stays and partner feeds coming in Slice C5. Direct WhatsApp host verification.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
