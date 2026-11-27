import React from "react";
import Link from "next/link";
import { Header, Footer, Badge } from "@letgetgo/ui";
import { CalendarDays, ArrowRight, User } from "lucide-react";

export const metadata = {
  title: "Your Bookings & Trips | LetGetGo Kerala",
  description: "View and manage your verified Kerala transfers, stays, and trip spaces."
};

export default function BookingsPage() {
  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between font-poppins">
      <Header variant="inner" />
      <main className="w-full flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-8">
        <div className="flex items-center gap-3">
          <Badge variant="navy">Bookings &amp; Trips</Badge>
          <span className="text-xs text-muted font-medium">Activity Hub</span>
        </div>

        <div className="space-y-3">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-navy">
            Your Bookings &amp; Trips
          </h1>
          <p className="text-sm text-muted max-w-2xl leading-relaxed">
            Manage your verified fixed-fare road transfers, sample hotel reservations, and group trip spaces in one place.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-line p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="flex items-center gap-3 border-b border-line pb-4">
            <CalendarDays className="w-5 h-5 text-navy" />
            <h2 className="text-base font-bold text-navy">Active &amp; Upcoming Travel</h2>
          </div>

          <p className="text-xs text-muted">
            Signed in travelers can view their live bookings, receipts, and driver status in the user account center.
          </p>

          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              href="/account"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-navy text-white text-xs font-semibold hover:bg-navy/90 transition-colors shadow-xs"
            >
              <User className="w-4 h-4" />
              <span>Go to My Profile &amp; Bookings</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/plan"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-ground text-navy border border-line text-xs font-semibold hover:border-navy transition-colors"
            >
              <span>Plan a New Trip</span>
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
