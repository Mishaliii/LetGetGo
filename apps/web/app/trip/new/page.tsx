import React from "react";
import type { Metadata } from "next";
import { Header, Footer } from "@letgetgo/ui";
import { getWebSupabaseClient } from "../../../lib/catalogue";
import { CreateTripClient } from "./create-trip-client";

export const metadata: Metadata = {
  title: "Create Shared Trip Space | LetGetGo",
  description: "Collaborative group trip planning across Kerala corridors. Plan days, vote on stays, and coordinate transfers."
};

interface CreateTripPageProps {
  searchParams: Promise<{
    title?: string;
    duration?: string;
    gateway?: string;
    corridor?: string;
    budget?: string;
  }>;
}

function getDefaultTripDates(durationDays: number) {
  const d1 = new Date();
  d1.setDate(d1.getDate() + 7);
  const d2 = new Date(d1);
  d2.setDate(d2.getDate() + durationDays);
  return {
    startDate: d1.toISOString().split("T")[0]!,
    endDate: d2.toISOString().split("T")[0]!
  };
}

export default async function CreateTripPage({ searchParams }: CreateTripPageProps) {
  const params = await searchParams;

  let isAuthenticated = false;
  let userEmail: string | null = null;
  let isDbConnected = false;

  try {
    const supabase = await getWebSupabaseClient();
    if (supabase) {
      isDbConnected = true;
      const { data: userRes } = await supabase.auth.getUser();
      if (userRes?.user) {
        isAuthenticated = true;
        userEmail = userRes.user.email || null;
      }
    }
  } catch {
    // fallback
  }

  const duration = params.duration ? parseInt(params.duration, 10) : 5;
  const safeDuration = isNaN(duration) || duration < 1 ? 5 : duration;
  const { startDate: defaultStartDate, endDate: defaultEndDate } = getDefaultTripDates(safeDuration);

  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between font-poppins">
      <Header variant="inner" />
      <main className="w-full flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <CreateTripClient
          initialTitle={params.title || ""}
          initialDuration={params.duration ? parseInt(params.duration, 10) : 5}
          initialGateway={params.gateway || ""}
          initialCorridor={params.corridor || ""}
          initialBudget={params.budget ? parseInt(params.budget, 10) : undefined}
          defaultStartDate={defaultStartDate}
          defaultEndDate={defaultEndDate}
          isAuthenticated={isAuthenticated}
          userEmail={userEmail}
          isDbConnected={isDbConnected}
        />
      </main>
      <Footer />
    </div>
  );
}
