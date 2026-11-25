import React from "react";
import { notFound } from "next/navigation";
import { Header, CategoryPills, Footer, Breadcrumb } from "@letgetgo/ui";
import { getDestinationBySlugWithSource, getPublishedDestinations } from "../../../lib/catalogue";
import { ContextualWhatsApp } from "../../../components/contextual-whatsapp";
import { DestinationDetailClient } from "./destination-client";

export const revalidate = 60;

interface DestinationPageProps {
  params: Promise<{ slug: string }>;
}

export default async function DestinationDetailPage({ params }: DestinationPageProps) {
  const { slug } = await params;
  const { data: destination, source } = await getDestinationBySlugWithSource(slug);

  if (!destination) {
    notFound();
  }

  const allDestinations = await getPublishedDestinations();
  const otherDestinations = allDestinations
    .filter((d) => d.slug !== destination.slug)
    .map((d) => ({ id: d.id, slug: d.slug, name: d.name }));

  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between selection:bg-navy selection:text-white w-full overflow-x-hidden font-poppins">
      {/* Developer Data Source Indicator (visible in development only) */}
      {process.env.NODE_ENV === "development" && (
        <div
          data-testid="data-source-indicator"
          className={`px-4 py-1.5 text-xs font-mono font-medium border-b flex items-center justify-between ${
            source === "database"
              ? "bg-emerald-50 text-emerald-900 border-emerald-200"
              : "bg-amber-50 text-amber-900 border-amber-200"
          }`}
        >
          <span>Data Source: <strong>{source}</strong></span>
          <span>{source === "database" ? "✓ Real Supabase dev database" : "⚠ Local fallback catalog"}</span>
        </div>
      )}

      {/* Sub-page Header */}
      <Header variant="inner" activePath="/kerala" />

      {/* Category Pills with active Destinations */}
      <CategoryPills activeCategory="destinations" />

      {/* Desktop Breadcrumbs */}
      <div className="bg-white border-b border-line px-4 sm:px-6 md:px-12 py-2.5">
        <div className="max-w-7xl mx-auto">
          <Breadcrumb
            items={[
              { label: "Home", href: "/" },
              { label: "Kerala", href: "/kerala" },
              { label: destination.name }
            ]}
          />
        </div>
      </div>

      <main className="w-full flex-1">
        <DestinationDetailClient
          destination={destination}
          otherDestinations={otherDestinations}
        />
      </main>

      <ContextualWhatsApp destinationName={destination.name} />
      <Footer />
    </div>
  );
}
