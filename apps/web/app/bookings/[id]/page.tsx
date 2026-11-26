import React from "react";
import { notFound } from "next/navigation";
import { Header, CategoryPills, Footer, Breadcrumb } from "@letgetgo/ui";
import { getBookingTrackerData, buildSyntheticDemoBooking } from "../../../lib/transfers";
import { BookingTrackerClient } from "./booking-tracker-client";
import { ContextualWhatsApp } from "../../../components/contextual-whatsapp";
import type { BookingWithDetails } from "@letgetgo/db";

export const revalidate = 0; // Dynamic status tracker

interface BookingTrackerPageProps {
  params: Promise<{ id: string }>;
  searchParams?: Promise<{ payment?: string; sample_completed?: string }>;
}

export default async function BookingTrackerPage({ params, searchParams }: BookingTrackerPageProps) {
  const { id } = await params;
  const sParams = searchParams ? await searchParams : {};
  const isSampleCompleted = sParams.sample_completed === "true";

  let booking: BookingWithDetails | null = null;
  let isDemo = false;

  if (id.startsWith("demo-")) {
    isDemo = true;
    booking = await buildSyntheticDemoBooking(id, isSampleCompleted, sParams.payment);
  } else {
    const { booking: dbBooking, error } = await getBookingTrackerData(id);
    if (error || !dbBooking) {
      notFound();
    }
    booking = dbBooking;
  }

  if (!booking) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between selection:bg-navy selection:text-white w-full overflow-x-hidden font-poppins">
      <Header variant="inner" />
      <CategoryPills activeCategory="cars" />

      {/* Breadcrumb Navigation */}
      <div className="bg-white border-b border-line px-4 sm:px-6 md:px-12 py-2.5">
        <div className="max-w-7xl mx-auto">
          <Breadcrumb
            items={[
              { label: "Home", href: "/" },
              { label: "Transfers", href: "/transfers" },
              { label: "Bookings", href: "#" },
              { label: booking.booking_reference }
            ]}
          />
        </div>
      </div>

      <main className="w-full flex-1 max-w-7xl mx-auto px-4 sm:px-6 md:px-12 py-8">
        <BookingTrackerClient booking={booking} isDemo={isDemo} />
      </main>

      <ContextualWhatsApp destinationName={`Booking Ref: ${booking.booking_reference}`} />
      <Footer />
    </div>
  );
}
