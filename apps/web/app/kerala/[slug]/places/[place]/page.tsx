import React from "react";
import { notFound } from "next/navigation";
import { Header, CategoryPills, Footer, Breadcrumb } from "@letgetgo/ui";
import { getPlaceDetailWithSource, getWebSupabaseClient } from "../../../../../lib/catalogue";
import { ContextualWhatsApp } from "../../../../../components/contextual-whatsapp";
import { PlaceDetailClient } from "./place-client";
import type { ReviewRow } from "../../../../../lib/catalogue";

export const revalidate = 60;

interface PlacePageProps {
  params: Promise<{ slug: string; place: string }>;
  searchParams?: Promise<{ booking_id?: string }>;
}

export default async function PlaceDetailPage({ params, searchParams }: PlacePageProps) {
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
      {/* Fallback Data Source Indicator (visible in all environments including production when fallback active) */}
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

      {/* Category Pills */}
      <CategoryPills activeCategory="destinations" />

      {/* Desktop Breadcrumbs */}
      <div className="bg-white border-b border-line px-4 sm:px-6 md:px-12 py-2.5">
        <div className="max-w-7xl mx-auto">
          <Breadcrumb
            items={[
              { label: "Home", href: "/" },
              { label: "Kerala", href: "/kerala" },
              { label: destination.name, href: `/kerala/${destination.slug}` },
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
        />
      </main>

      <ContextualWhatsApp destinationName={`${destination.name} - ${place.name}`} />
      <Footer />
    </div>
  );
}
