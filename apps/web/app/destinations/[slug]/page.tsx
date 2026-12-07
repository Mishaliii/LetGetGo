import React from "react";
import { notFound } from "next/navigation";
import { Header, CategoryPills, Footer, Breadcrumb } from "@letgetgo/ui";
import {
  getDestinationBySlugWithSource,
  getPublishedDestinations,
  getMinReviewsForBest
} from "../../../lib/catalogue";
import { getApprovedPhoto } from "../../../lib/photo-manifest";
import { ContextualWhatsApp } from "../../../components/contextual-whatsapp";
import { RecentViewItem } from "../../../components/recent-view-tracker";
import { DestinationGuideView } from "../../../components/destination-guide-view";

export const revalidate = 60;

interface DestinationDetailRouteProps {
  params: Promise<{ slug: string }>;
}

export default async function DestinationDetailRoute({
  params
}: DestinationDetailRouteProps) {
  const { slug } = await params;
  const { data: destination, source } = await getDestinationBySlugWithSource(slug);

  if (!destination) {
    notFound();
  }

  const allDestinations = await getPublishedDestinations();
  const otherDestinations = allDestinations
    .filter((d) => d.slug !== destination.slug && !d.name.toLowerCase().includes("test"))
    .map((d) => ({ id: d.id, slug: d.slug, name: d.name }));

  const rawDestHero = destination.hero_image_url || "";
  const verifiedDestHero =
    !rawDestHero.startsWith("/images/destinations/") && rawDestHero
      ? rawDestHero
      : null;

  const destPhoto =
    getApprovedPhoto(`${destination.slug}-card`)?.path ||
    getApprovedPhoto(`${destination.slug}-hero`)?.path ||
    verifiedDestHero ||
    null;

  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between selection:bg-navy selection:text-white w-full overflow-x-hidden font-poppins">
      <RecentViewItem
        href={`/destinations/${destination.slug}`}
        title={destination.name}
        subtitle={`${destination.district}, Kerala`}
        imageUrl={destPhoto}
      />

      {source === "fallback" && (
        <div
          data-testid="data-source-indicator"
          className="bg-notice-bg text-navy border-b border-line px-4 py-2 text-xs font-mono font-medium flex items-center justify-between"
        >
          <span>Sample data: database not connected</span>
          <span className="text-muted hidden sm:inline">Local fallback catalog active</span>
        </div>
      )}

      <Header variant="inner" activePath="/destinations" />
      <CategoryPills activeCategory="destinations" />

      <div className="bg-white border-b border-line px-4 sm:px-6 md:px-12 py-2.5">
        <div className="max-w-7xl mx-auto">
          <Breadcrumb
            items={[
              { label: "Home", href: "/" },
              { label: "Destinations", href: "/destinations" },
              { label: destination.name }
            ]}
          />
        </div>
      </div>

      <main className="w-full flex-1">
        <DestinationGuideView
          destination={destination}
          otherDestinations={otherDestinations}
          minReviewsForBest={getMinReviewsForBest()}
          basePath="/destinations"
        />
      </main>

      <ContextualWhatsApp destinationName={destination.name} />
      <Footer />
    </div>
  );
}
