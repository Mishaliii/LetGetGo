"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Navigation,
  Footer,
  Button,
  Input,
  Select,
  EditorialRow,
  HairlineDivider
} from "@letgetgo/ui";
import { createSupabaseBrowserClient } from "@letgetgo/db";

type AccountTab = "saved" | "trips" | "bookings" | "profile";

export default function AccountPage() {
  const router = useRouter();
  const supabase = createSupabaseBrowserClient();

  const [activeTab, setActiveTab] = useState<AccountTab>("bookings");
  const [userEmail, setUserEmail] = useState<string>("traveler@letgetgo.com");
  const [displayName, setDisplayName] = useState<string>("Arun Kumar");
  const [phoneE164, setPhoneE164] = useState<string>("+919847012345");
  const [locale, setLocale] = useState<string>("en");
  const [isSaved, setIsSaved] = useState<boolean>(false);
  const [isLoggingOut, setIsLoggingOut] = useState<boolean>(false);

  useEffect(() => {
    async function loadUser() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUserEmail(user.email || "traveler@letgetgo.com");
        if (user.user_metadata?.display_name) {
          setDisplayName(user.user_metadata.display_name);
        }
      }
    }
    loadUser();
  }, [supabase]);

  const handleSignOut = async () => {
    setIsLoggingOut(true);
    await supabase.auth.signOut();
    router.push("/sign-in");
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col justify-between selection:bg-mist selection:text-ink w-full overflow-x-hidden">
      <Navigation
        brandName="LetGetGo"
        action={
          <Button
            variant="outline"
            size="sm"
            onClick={handleSignOut}
            isLoading={isLoggingOut}
          >
            Sign Out
          </Button>
        }
      />

      <main className="w-full flex-1 px-4 sm:px-6 md:px-12 py-[var(--section-padding-mobile)] md:py-[var(--section-padding-desktop)] max-w-6xl mx-auto">
        {/* Header Greeting */}
        <div className="max-w-[60ch] mb-12">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-[11px] sm:text-xs uppercase tracking-wider text-monsoon font-semibold">
              Traveler Space
            </span>
            <span className="text-mist">/</span>
            <span className="font-malayalam text-xs text-ink/60">
              സ്വാഗതം, {displayName || "സഞ്ചാരി"}
            </span>
          </div>

          <h1 className="font-display text-fluid-3xl md:text-fluid-hero font-normal text-ink leading-tight mb-4">
            Hello, {displayName || "Traveler"}.
          </h1>

          <p className="font-body text-fluid-base text-ink/80 leading-relaxed">
            Your personal hub for confirmed Kerala transfers, collaborative trip spaces, and journey preferences.
          </p>
        </div>

        {/* Client-Side Tab Switcher (No Page Reload) */}
        <div className="flex items-center gap-4 sm:gap-8 border-b border-mist pb-4 mb-8 overflow-x-auto text-sm font-body">
          <button
            onClick={() => setActiveTab("bookings")}
            className={`pb-2 transition-colors relative whitespace-nowrap ${
              activeTab === "bookings"
                ? "text-monsoon font-semibold after:absolute after:bottom-[-17px] after:left-0 after:right-0 after:h-0.5 after:bg-monsoon"
                : "text-ink/60 hover:text-ink"
            }`}
          >
            Bookings
          </button>

          <button
            onClick={() => setActiveTab("trips")}
            className={`pb-2 transition-colors relative whitespace-nowrap ${
              activeTab === "trips"
                ? "text-monsoon font-semibold after:absolute after:bottom-[-17px] after:left-0 after:right-0 after:h-0.5 after:bg-monsoon"
                : "text-ink/60 hover:text-ink"
            }`}
          >
            Group Trips
          </button>

          <button
            onClick={() => setActiveTab("saved")}
            className={`pb-2 transition-colors relative whitespace-nowrap ${
              activeTab === "saved"
                ? "text-monsoon font-semibold after:absolute after:bottom-[-17px] after:left-0 after:right-0 after:h-0.5 after:bg-monsoon"
                : "text-ink/60 hover:text-ink"
            }`}
          >
            Saved Plans
          </button>

          <button
            onClick={() => setActiveTab("profile")}
            className={`pb-2 transition-colors relative whitespace-nowrap ${
              activeTab === "profile"
                ? "text-monsoon font-semibold after:absolute after:bottom-[-17px] after:left-0 after:right-0 after:h-0.5 after:bg-monsoon"
                : "text-ink/60 hover:text-ink"
            }`}
          >
            Profile & Locale
          </button>
        </div>

        {/* Tab 1: Bookings Content */}
        {activeTab === "bookings" && (
          <div className="space-y-2">
            <EditorialRow
              number={1}
              title="Cochin Airport (COK) to Munnar"
              subtitle="Toyota Innova Crysta · 24-Nov-2026 at 09:30 AM IST · Booking Ref: LGG-2611-COK"
              action={
                <div className="flex items-center gap-3">
                  <span className="text-xs uppercase tracking-wider text-monsoon font-semibold px-2 py-1 bg-monsoon/10 rounded-sm">
                    Driver Assigned
                  </span>
                  <Button variant="outline" size="sm">
                    View Voucher
                  </Button>
                </div>
              }
            />

            <EditorialRow
              number={2}
              title="Munnar to Alleppey Finishing Point"
              subtitle="AC Sedan · 28-Nov-2026 at 10:00 AM IST · Booking Ref: LGG-2611-ALP"
              action={
                <div className="flex items-center gap-3">
                  <span className="text-xs uppercase tracking-wider text-ink/60 font-semibold px-2 py-1 bg-mist/40 rounded-sm">
                    Confirmed
                  </span>
                  <Button variant="outline" size="sm">
                    View Details
                  </Button>
                </div>
              }
            />
          </div>
        )}

        {/* Tab 2: Group Trips Content */}
        {activeTab === "trips" && (
          <div className="space-y-2">
            <EditorialRow
              number="T1"
              title="Family Monsoon Retreat — Wayanad & Alleppey"
              subtitle="5 Members · 4 Polls Active · Shared Kitty: ₹18,400 settled"
              action={
                <Button variant="outline" size="sm">
                  Open Trip Space
                </Button>
              }
            />

            <div className="pt-6">
              {/* Single primary action on this screen: Laterite #B8371F */}
              <Button variant="primary" size="md">
                Create New Group Trip Space
              </Button>
            </div>
          </div>
        )}

        {/* Tab 3: Saved Plans Content */}
        {activeTab === "saved" && (
          <div className="space-y-2">
            <EditorialRow
              number="S1"
              title="4-Day Munnar High Ranges Circuit"
              subtitle="Tea museum, Kolukkumalai sunrise trek, and mountain transfer itinerary."
              action={
                <Button variant="outline" size="sm">
                  Resume Itinerary
                </Button>
              }
            />
          </div>
        )}

        {/* Tab 4: Profile & Preferences */}
        {activeTab === "profile" && (
          <div className="max-w-xl">
            <form onSubmit={handleSaveProfile} className="space-y-5">
              <div>
                <label className="block text-xs font-medium text-ink/80 mb-1.5 uppercase tracking-wider">
                  Account Email
                </label>
                <Input type="email" disabled value={userEmail} />
                <span className="text-[11px] text-ink/50 mt-1 block">
                  Managed via Supabase Auth authentication provider.
                </span>
              </div>

              <div>
                <label className="block text-xs font-medium text-ink/80 mb-1.5 uppercase tracking-wider">
                  Display Name
                </label>
                <Input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Your full name"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-ink/80 mb-1.5 uppercase tracking-wider">
                  Phone (E.164 Format for Driver WhatsApp Dispatch)
                </label>
                <Input
                  type="text"
                  value={phoneE164}
                  onChange={(e) => setPhoneE164(e.target.value)}
                  placeholder="+919400000000"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-ink/80 mb-1.5 uppercase tracking-wider">
                  Language & Locale
                </label>
                <Select value={locale} onChange={(e) => setLocale(e.target.value)}>
                  <option value="en">English (India)</option>
                  <option value="ml">മലയാളം (Malayalam)</option>
                </Select>
              </div>

              {isSaved ? (
                <div className="text-xs text-monsoon font-semibold font-body">
                  Preferences saved successfully.
                </div>
              ) : null}

              <div className="pt-2">
                {/* Single primary action on this screen: Laterite #B8371F */}
                <Button type="submit" variant="primary" size="md">
                  Save Account Preferences
                </Button>
              </div>
            </form>
          </div>
        )}

        <HairlineDivider />
      </main>

      <Footer />
    </div>
  );
}
