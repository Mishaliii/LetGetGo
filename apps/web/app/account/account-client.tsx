"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Header,
  Footer,
  PillButton,
  Input,
  Select,
  EditorialRow,
  TabRow,
  ValidationError
} from "@letgetgo/ui";
import { createSupabaseBrowserClient } from "@letgetgo/db";
import type { AccountPageData } from "../../lib/account";
import { updateAccountProfileAction } from "../../lib/account-actions";

type AccountTab = "saved" | "trips" | "bookings" | "profile";

interface AccountClientProps {
  initialData: AccountPageData;
}

const STATUS_LABELS: Record<string, string> = {
  requested: "Requested",
  confirmed: "Confirmed",
  driver_assigned: "Driver Assigned",
  in_progress: "In Progress",
  completed: "Completed",
  cancelled: "Cancelled",
  refunded: "Refunded"
};

export function AccountClient({ initialData }: AccountClientProps) {
  const router = useRouter();
  const supabase = createSupabaseBrowserClient();

  const [activeTab, setActiveTab] = useState<AccountTab>("bookings");
  const [userEmail] = useState<string>(initialData.profile.email);
  const [displayName, setDisplayName] = useState<string>(initialData.profile.displayName);
  const [savedDisplayName, setSavedDisplayName] = useState<string>(
    initialData.profile.displayName
  );
  const [phoneE164, setPhoneE164] = useState<string>(initialData.profile.phoneE164);
  const [locale, setLocale] = useState<"en" | "ml">(initialData.profile.locale);

  const [profileError, setProfileError] = useState<string>("");
  const [isSavingProfile, setIsSavingProfile] = useState<boolean>(false);
  const [isSaved, setIsSaved] = useState<boolean>(false);
  const [isLoggingOut, setIsLoggingOut] = useState<boolean>(false);

  const greetingName = savedDisplayName || userEmail;

  const handleSignOut = async () => {
    setIsLoggingOut(true);
    await supabase.auth.signOut();
    router.push("/sign-in");
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError("");
    setIsSaved(false);
    setIsSavingProfile(true);

    const res = await updateAccountProfileAction({
      displayName,
      phoneE164,
      locale
    });

    setIsSavingProfile(false);

    if (!res.success) {
      setProfileError(res.error || "Unable to save profile preferences.");
      return;
    }

    setSavedDisplayName(displayName.trim());
    setIsSaved(true);
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between selection:bg-navy selection:text-white w-full overflow-x-hidden font-poppins">
      <Header variant="inner" />

      <main className="w-full flex-1 px-4 sm:px-6 md:px-12 py-10 max-w-6xl mx-auto space-y-8">
        {/* Header Greeting Banner */}
        <div className="bg-white rounded-2xl border border-line p-6 sm:p-8 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="min-w-0 flex-1 max-w-[60ch]">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="text-xs uppercase tracking-wider text-muted font-semibold">
                Traveler Space
              </span>
              <span className="text-line">/</span>
              <span className="font-malayalam text-xs text-navy font-medium break-all">
                സ്വാഗതം, {greetingName}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-navy leading-tight mb-2 [overflow-wrap:anywhere]">
              Hello, {greetingName}.
            </h1>

            <p className="text-sm text-ink/80 leading-relaxed">
              Your personal hub for confirmed Kerala transfers, collaborative trip spaces, and journey preferences.
            </p>
          </div>

          <div className="shrink-0">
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

          {/* Tab 1: Bookings */}
          {activeTab === "bookings" && (
            <div className="space-y-4 pt-2" data-testid="account-bookings-panel">
              {initialData.bookings.length === 0 ? (
                <div className="bg-ground rounded-xl border border-line p-6 sm:p-8 text-center space-y-4">
                  <p className="text-base font-bold text-navy">No bookings yet</p>
                  <p className="text-xs text-muted max-w-md mx-auto leading-relaxed">
                    When you request a fixed-price Kerala transfer, your reservation reference and driver status appear here.
                  </p>
                  <div>
                    <Link href="/transfers">
                      <PillButton variant="primary" size="md">
                        Browse Fixed-Price Transfers
                      </PillButton>
                    </Link>
                  </div>
                </div>
              ) : (
                initialData.bookings.map((booking, idx) => (
                  <EditorialRow
                    key={booking.id}
                    number={idx + 1}
                    title={booking.routeLabel}
                    subtitle={`${booking.vehicleLabel} · ${booking.pickupFormattedIst} · Ref: ${booking.bookingReference} · ₹${booking.totalAmountInr.toLocaleString("en-IN")}`}
                    action={
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="text-xs uppercase tracking-wider text-navy font-semibold px-3 py-1 bg-ground rounded-full border border-line">
                          {STATUS_LABELS[booking.status] || booking.status}
                        </span>
                        <Link href={`/bookings/${booking.id}`}>
                          <PillButton variant="outline" size="sm">
                            View Details
                          </PillButton>
                        </Link>
                      </div>
                    }
                  />
                ))
              )}
            </div>
          )}

          {/* Tab 2: Group Trips */}
          {activeTab === "trips" && (
            <div className="space-y-4 pt-2" data-testid="account-trips-panel">
              {initialData.trips.length === 0 ? (
                <div className="bg-ground rounded-xl border border-line p-6 sm:p-8 text-center space-y-4">
                  <p className="text-base font-bold text-navy">No group trips yet</p>
                  <p className="text-xs text-muted max-w-md mx-auto leading-relaxed">
                    Create a shared Trip Space to plan days, vote on stops, and coordinate transfers with your group.
                  </p>
                  <div>
                    <Link href="/trip/new">
                      <PillButton variant="primary" size="md">
                        Create New Group Trip Space
                      </PillButton>
                    </Link>
                  </div>
                </div>
              ) : (
                <>
                  {initialData.trips.map((trip, idx) => (
                    <EditorialRow
                      key={trip.id}
                      number={`T${idx + 1}`}
                      title={trip.title}
                      subtitle={`${trip.corridor} · ${trip.dateLabel}${trip.isOwner ? " · Owner" : ""}`}
                      action={
                        <Link href={`/trip/${trip.slug}`}>
                          <PillButton variant="outline" size="sm">
                            Open Trip Space
                          </PillButton>
                        </Link>
                      }
                    />
                  ))}
                  <div className="pt-4">
                    <Link href="/trip/new">
                      <PillButton variant="primary" size="md">
                        Create New Group Trip Space
                      </PillButton>
                    </Link>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Tab 3: Saved Plans */}
          {activeTab === "saved" && (
            <div className="space-y-4 pt-2" data-testid="account-saved-panel">
              {initialData.savedPlans.length === 0 ? (
                <div className="bg-ground rounded-xl border border-line p-6 sm:p-8 text-center space-y-4">
                  <p className="text-base font-bold text-navy">No saved plans yet</p>
                  <p className="text-xs text-muted max-w-md mx-auto leading-relaxed">
                    Draft a personalised Kerala route in our itinerary planner and turn it into a group trip when you are ready.
                  </p>
                  <div>
                    <Link href="/plan">
                      <PillButton variant="primary" size="md">
                        Create Trip with AI
                      </PillButton>
                    </Link>
                  </div>
                </div>
              ) : (
                initialData.savedPlans.map((plan, idx) => (
                  <EditorialRow
                    key={plan.id}
                    number={`S${idx + 1}`}
                    title={plan.title}
                    subtitle={plan.subtitle}
                    action={
                      <Link href={plan.href}>
                        <PillButton variant="outline" size="sm">
                          Open Plan
                        </PillButton>
                      </Link>
                    }
                  />
                ))
              )}
            </div>
          )}

          {/* Tab 4: Profile & Locale */}
          {activeTab === "profile" && (
            <div className="max-w-xl pt-2">
              <form onSubmit={handleSaveProfile} className="space-y-5" noValidate>
                <div>
                  <label
                    htmlFor="account-email"
                    className="block text-xs font-semibold text-navy mb-1.5 uppercase tracking-wider"
                  >
                    Account Email
                  </label>
                  <Input
                    id="account-email"
                    type="email"
                    disabled
                    autoComplete="email"
                    value={userEmail}
                    className="bg-ground"
                  />
                  <span className="text-xs text-muted mt-1 block">
                    Managed via Supabase Auth authentication provider.
                  </span>
                </div>

                <div>
                  <label
                    htmlFor="account-display-name"
                    className="block text-xs font-semibold text-navy mb-1.5 uppercase tracking-wider"
                  >
                    Display Name
                  </label>
                  <Input
                    id="account-display-name"
                    type="text"
                    autoComplete="name"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Your full name"
                  />
                </div>

                <div>
                  <label
                    htmlFor="account-phone"
                    className="block text-xs font-semibold text-navy mb-1.5 uppercase tracking-wider"
                  >
                    Phone (E.164 Format for Driver WhatsApp Dispatch)
                  </label>
                  <Input
                    id="account-phone"
                    type="tel"
                    autoComplete="tel"
                    value={phoneE164}
                    onChange={(e) => setPhoneE164(e.target.value)}
                    placeholder="+91XXXXXXXXXX"
                  />
                </div>

                <div>
                  <label
                    htmlFor="account-locale"
                    className="block text-xs font-semibold text-navy mb-1.5 uppercase tracking-wider"
                  >
                    Language &amp; Locale
                  </label>
                  <Select
                    id="account-locale"
                    value={locale}
                    onChange={(e) => setLocale(e.target.value === "ml" ? "ml" : "en")}
                  >
                    <option value="en">English (India)</option>
                    <option value="ml">മലയാളം (Malayalam)</option>
                  </Select>
                </div>

                {profileError ? <ValidationError message={profileError} /> : null}

                {isSaved ? (
                  <div className="text-xs text-navy font-semibold">
                    Preferences saved successfully.
                  </div>
                ) : null}

                <div className="pt-2">
                  <PillButton
                    type="submit"
                    variant="primary"
                    size="md"
                    isLoading={isSavingProfile}
                  >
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
