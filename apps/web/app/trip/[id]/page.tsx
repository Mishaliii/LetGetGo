import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header, Footer } from "@letgetgo/ui";
import { getTripSpaceAction } from "../../../lib/trips";
import { getWebSupabaseClient } from "../../../lib/catalogue";
import { TripSpaceClient } from "./trip-client";

interface TripPageProps {
  params: Promise<{
    id: string;
  }>;
  searchParams: Promise<{
    tab?: string;
  }>;
}

export async function generateMetadata({ params }: TripPageProps): Promise<Metadata> {
  const { id } = await params;
  return {
    title: `Trip Space: ${id} | LetGetGo`,
    description: "Shared group trip itinerary, member collaboration, and transfer coordination."
  };
}

export default async function TripPage({ params, searchParams }: TripPageProps) {
  const { id } = await params;
  const { tab } = await searchParams;

  const result = await getTripSpaceAction(id);
  if (!result.success || !result.tripDetail) {
    notFound();
  }

  let currentUserId: string | null = null;
  let currentUserEmail: string | null = null;

  try {
    const supabase = await getWebSupabaseClient();
    if (supabase) {
      const { data: userRes } = await supabase.auth.getUser();
      if (userRes?.user) {
        currentUserId = userRes.user.id;
        currentUserEmail = userRes.user.email || null;
      }
    }
  } catch {
    // fallback
  }

  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between font-poppins">
      <Header variant="inner" />
      <main className="w-full flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        <TripSpaceClient
          tripDetail={result.tripDetail}
          isDemo={result.isDemo}
          source={result.source}
          currentUserId={currentUserId}
          currentUserEmail={currentUserEmail}
          initialTab={tab || "itinerary"}
        />
      </main>
      <Footer />
    </div>
  );
}
