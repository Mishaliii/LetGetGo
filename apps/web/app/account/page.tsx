"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Header,
  Footer,
  PillButton,
  Input,
  Select,
  EditorialRow,
  TabRow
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
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between selection:bg-navy selection:text-white w-full overflow-x-hidden font-poppins">
      <Header variant="inner" />

      <main className="w-full flex-1 px-4 sm:px-6 md:px-12 py-10 max-w-6xl mx-auto space-y-8">
        {/* Header Greeting Banner */}
        <div className="bg-white rounded-2xl border border-line p-6 sm:p-8 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="max-w-[60ch]">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs uppercase tracking-wider text-muted font-semibold">
                Traveler Space
              </span>
              <span className="text-line">/</span>
              <span className="font-malayalam text-xs text-navy font-medium">
                സ്വാഗതം, {displayName || "സഞ്ചാരി"}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-navy leading-tight mb-2">
              Hello, {displayName || "Traveler"}.
            </h1>

            <p className="text-sm text-ink/80 leading-relaxed">
              Your personal hub for confirmed Kerala transfers, collaborative trip spaces, and journey preferences.
            </p>
          </div>

          <div>
            <PillButton
              variant="outline"
              size="sm"
              onClick={handleSignOut}
              isLoading={isLoggingOut}
            >
              Sign Out
            </PillButton>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="bg-white rounded-2xl border border-line p-6 sm:p-8 shadow-xs space-y-6">
          <TabRow
            tabs={[
              { id: "bookings", label: "Bookings" },
              { id: "trips", label: "Group Trips" },
              { id: "saved", label: "Saved Plans" },
              { id: "profile", label: "Profile & Locale" }
            ]}
            activeTab={activeTab}
            onChange={(id) => setActiveTab(id as AccountTab)}
          />

          {/* Tab 1: Bookings Content */}
          {activeTab === "bookings" && (
            <div className="space-y-4 pt-2">
              <EditorialRow
                number={1}
                title="Cochin Airport (COK) to Munnar"
                subtitle="Toyota Innova Crysta · 24-Nov-2026 at 09:30 AM IST · Booking Ref: LGG-2611-COK"
                action={
                  <div className="flex items-center gap-3">
                    <span className="text-xs uppercase tracking-wider text-navy font-semibold px-3 py-1 bg-ground rounded-full border border-line">
                      Driver Assigned
                    </span>
                    <PillButton variant="outline" size="sm">
                      View Voucher
                    </PillButton>
                  </div>
                }
              />

              <EditorialRow
                number={2}
                title="Munnar to Alleppey Finishing Point"
                subtitle="AC Sedan · 28-Nov-2026 at 10:00 AM IST · Booking Ref: LGG-2611-ALP"
                action={
                  <div className="flex items-center gap-3">
                    <span className="text-xs uppercase tracking-wider text-muted font-semibold px-3 py-1 bg-ground rounded-full border border-line">
                      Confirmed
                    </span>
                    <PillButton variant="outline" size="sm">
                      View Details
                    </PillButton>
                  </div>
                }
              />
            </div>
          )}

          {/* Tab 2: Group Trips Content */}
          {activeTab === "trips" && (
            <div className="space-y-4 pt-2">
              <EditorialRow
                number="T1"
                title="Family Monsoon Retreat — Wayanad & Alleppey"
                subtitle="5 Members · 4 Polls Active · Shared Kitty: ₹18,400 settled"
                action={
                  <PillButton variant="outline" size="sm">
                    Open Trip Space
                  </PillButton>
                }
              />

              <div className="pt-4">
                <PillButton variant="primary" size="md">
                  Create New Group Trip Space
                </PillButton>
              </div>
            </div>
          )}

          {/* Tab 3: Saved Plans Content */}
          {activeTab === "saved" && (
            <div className="space-y-4 pt-2">
              <EditorialRow
                number="S1"
                title="4-Day Munnar High Ranges Circuit"
                subtitle="Tea museum, Kolukkumalai sunrise trek, and mountain transfer itinerary."
                action={
                  <PillButton variant="outline" size="sm">
                    Resume Itinerary
                  </PillButton>
                }
              />
            </div>
          )}

          {/* Tab 4: Profile & Preferences */}
          {activeTab === "profile" && (
            <div className="max-w-xl pt-2">
              <form onSubmit={handleSaveProfile} className="space-y-5">
                <div>
                  <label className="block text-xs font-semibold text-navy mb-1.5 uppercase tracking-wider">
                    Account Email
                  </label>
                  <Input type="email" disabled value={userEmail} className="bg-ground" />
                  <span className="text-xs text-muted mt-1 block">
                    Managed via Supabase Auth authentication provider.
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-navy mb-1.5 uppercase tracking-wider">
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
                  <label className="block text-xs font-semibold text-navy mb-1.5 uppercase tracking-wider">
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
                  <label className="block text-xs font-semibold text-navy mb-1.5 uppercase tracking-wider">
                    Language &amp; Locale
                  </label>
                  <Select value={locale} onChange={(e) => setLocale(e.target.value)}>
                    <option value="en">English (India)</option>
                    <option value="ml">മലയാളം (Malayalam)</option>
                  </Select>
                </div>

                {isSaved ? (
                  <div className="text-xs text-navy font-semibold">
                    Preferences saved successfully.
                  </div>
                ) : null}

                <div className="pt-2">
                  <PillButton type="submit" variant="primary" size="md">
                    Save Account Preferences
                  </PillButton>
                </div>
              </form>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
