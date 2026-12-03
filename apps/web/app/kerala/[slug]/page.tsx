import React from "react";
import { notFound } from "next/navigation";
import { Header, CategoryPills, Footer, Breadcrumb } from "@letgetgo/ui";
import { getDestinationBySlugWithSource, getPublishedDestinations } from "../../../lib/catalogue";
import { getApprovedPhoto } from "../../../lib/photo-manifest";
import { ContextualWhatsApp } from "../../../components/contextual-whatsapp";
import { RecentViewItem } from "../../../components/recent-view-tracker";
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
    .filter((d) => d.slug !== destination.slug && !d.name.toLowerCase().includes("test"))
    .map((d) => ({ id: d.id, slug: d.slug, name: d.name }));

  const destPhoto =
    getApprovedPhoto(`${destination.slug}-card`)?.path ||
    getApprovedPhoto(`${destination.slug}-hero`)?.path ||
    destination.hero_image_url ||
    null;

  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between selection:bg-navy selection:text-white w-full overflow-x-hidden font-poppins">
      <RecentViewItem
        href={`/kerala/${destination.slug}`}
        title={destination.name}
        subtitle={`${destination.district}, Kerala`}
        imageUrl={destPhoto}
      />
      {/* Notice whenever data source is fallback in every environment (including production) */}
      {source === "fallback" && (
        <div
          data-testid="data-source-indicator"
          className="bg-amber-50 text-amber-950 border-b border-amber-200 px-4 py-2 text-xs font-mono font-medium flex items-center justify-between"
        >
          <span>Sample data: database not connected</span>
          <span className="text-amber-800 hidden sm:inline">Local fallback catalog active</span>
        </div>
      )}

      {/* Developer Data Source Indicator when database is connected (development only) */}
      {process.env.NODE_ENV === "development" && source === "database" && (
        <div
          data-testid="data-source-indicator"
          className="bg-emerald-50 text-emerald-900 border-b border-emerald-200 px-4 py-1.5 text-xs font-mono font-medium flex items-center justify-between"
        >
          <span>Data Source: <strong>database</strong></span>
          <span>✓ Real Supabase dev database</span>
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
