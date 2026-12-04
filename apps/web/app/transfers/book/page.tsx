import React from "react";
import { notFound } from "next/navigation";
import { Header, CategoryPills, Footer, Breadcrumb } from "@letgetgo/ui";
import { DemoBanner } from "../../../components/demo-banner";
import { getTransfersSearch } from "../../../lib/transfers";
import { getWebSupabaseClient } from "../../../lib/catalogue";
import { getSignedInBookingPrefill } from "../../../lib/account";
import { BookingClient } from "./booking-client";
import { ContextualWhatsApp } from "../../../components/contextual-whatsapp";

export const revalidate = 60;

interface BookingPageProps {
  searchParams?: Promise<{
    route?: string;
    vehicle?: string;
    date?: string;
    passengers?: string;
  }>;
}

export default async function TransferBookingPage({ searchParams }: BookingPageProps) {
  const params = searchParams ? await searchParams : {};
  const routeSlug = params.route || "cok-munnar";
  const vehicleCode = params.vehicle || "sedan";
  const passengers = params.passengers ? parseInt(params.passengers, 10) : 2;
  const date = params.date || new Date().toISOString().split("T")[0]!;

  const { searchResult, isDemo } = await getTransfersSearch(
    routeSlug.split("-")[0],
    routeSlug.split("-")[1],
    date,
    passengers
  );

  if (!searchResult.route) {
    notFound();
  }

  const selectedOffer =
    searchResult.offers.find((o) => o.vehicle.code === vehicleCode) ||
    searchResult.offers[0];

  if (!selectedOffer) {
    notFound();
  }

  let currentUser: { id: string; email?: string } | null = null;
  let savedProfile = { name: "", email: "", phone: "" };
  try {
    const supabase = await getWebSupabaseClient();
    const { data: authData } = await supabase.auth.getUser();
    if (authData?.user) {
      currentUser = {
        id: authData.user.id,
        email: authData.user.email
      };
      savedProfile = await getSignedInBookingPrefill();
    }
  } catch {
    // Unauthenticated
  }

  const razorpayKeyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || undefined;

  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between selection:bg-navy selection:text-white w-full overflow-x-hidden font-poppins">
      <Header variant="inner" />
      <CategoryPills activeCategory="cars" />
      {isDemo && <DemoBanner itemType="fares or availability" />}

      {/* Breadcrumb Navigation */}
      <div className="bg-white border-b border-line px-4 sm:px-6 md:px-12 py-2.5">
        <div className="max-w-7xl mx-auto">
          <Breadcrumb
            items={[
              { label: "Home", href: "/" },
              { label: "Kerala Transfers", href: "/transfers" },
              { label: `${searchResult.route.originName} to ${searchResult.route.destinationName}`, href: `/transfers?origin=${searchResult.route.originCode}&destination=${searchResult.route.destinationCode}` },
              { label: `Book ${selectedOffer.vehicle.name}` }
            ]}
          />
        </div>
      </div>

      <main className="w-full flex-1 max-w-7xl mx-auto px-4 sm:px-6 md:px-12 py-8">
        <BookingClient
          route={searchResult.route}
          offer={selectedOffer}
          initialDate={date}
          initialPassengers={passengers}
          currentUser={currentUser}
          savedProfile={savedProfile}
          isDemo={isDemo}
          razorpayKeyId={razorpayKeyId}
        />
      </main>

      <ContextualWhatsApp
        destinationName={`${searchResult.route.originName} to ${searchResult.route.destinationName} Transfer`}
        isBookingPage={true}
      />
      <Footer />
    </div>
  );
}
