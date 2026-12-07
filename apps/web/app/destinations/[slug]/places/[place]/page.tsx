import React from "react";
import { notFound } from "next/navigation";
import { Header, CategoryPills, Footer, Breadcrumb } from "@letgetgo/ui";
import { getPlaceDetailWithSource, getWebSupabaseClient } from "../../../../../lib/catalogue";
import { ContextualWhatsApp } from "../../../../../components/contextual-whatsapp";
import {
  PlaceDetailClient
} from "../../../../kerala/[slug]/places/[place]/place-client";
import type { ReviewRow } from "../../../../../lib/catalogue";

export const revalidate = 60;

interface DestinationPlacePageProps {
  params: Promise<{ slug: string; place: string }>;
  searchParams?: Promise<{ booking_id?: string }>;
}

export default async function DestinationPlaceDetailPage({
  params,
  searchParams
}: DestinationPlacePageProps) {
  const { slug, place: placeSlug } = await params;
  const sParams = searchParams ? await searchParams : {};
  const bookingId = sParams.booking_id || null;
  const { data, source } = await getPlaceDetailWithSource(slug, placeSlug);

  if (!data || !data.place || !data.destination) {
    notFound();
  }

  const { destination, place, reviews } = data;

  let currentUser: { id: string; email?: string } | null = null;
  let userExistingReview: ReviewRow | null = null;

  try {
    const supabase = await getWebSupabaseClient();
    const { data: authData } = await supabase.auth.getUser();
    if (authData?.user) {
      currentUser = {
        id: authData.user.id,
        email: authData.user.email
      };
      if (place.id) {
        const { data: existingRev } = await supabase
          .from("reviews")
          .select("*")
          .eq("place_id", place.id)
          .eq("user_id", authData.user.id)
          .maybeSingle();
        userExistingReview = existingRev;
      }
    }
  } catch {
    // Unauthenticated or SSR context
  }

  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between selection:bg-navy selection:text-white w-full overflow-x-hidden font-poppins">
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
              { label: destination.name, href: `/destinations/${destination.slug}` },
              { label: place.name }
            ]}
          />
        </div>
      </div>

      <main className="w-full flex-1">
        <PlaceDetailClient
          destination={destination}
          place={place}
          initialReviews={reviews}
          currentUser={currentUser}
          userExistingReview={userExistingReview}
          bookingId={bookingId}
          basePath="/destinations"
        />
      </main>

      <ContextualWhatsApp destinationName={`${destination.name} - ${place.name}`} />
      <Footer />
    </div>
  );
}
