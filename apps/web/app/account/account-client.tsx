"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Logo,
  Header,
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
import { getUserInitials } from "../../lib/use-auth-submit-state";

type AccountTab = "saved" | "trips" | "bookings" | "profile";

interface AccountClientProps {
  initialData: AccountPageData;
  initialTab?: AccountTab;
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

export function AccountClient({ initialData, initialTab = "bookings" }: AccountClientProps) {
  const router = useRouter();
  const supabase = createSupabaseBrowserClient();

  const [activeTab, setActiveTab] = useState<AccountTab>(initialTab);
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
  const initials = getUserInitials(greetingName);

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
    <div className="min-h-screen md:h-screen md:overflow-hidden bg-ground text-ink flex flex-col selection:bg-navy selection:text-white w-full overflow-x-hidden font-poppins">
      <Header
        variant="inner"
        user={{
          email: userEmail,
          displayName: savedDisplayName || userEmail.split("@")[0]
        }}
      />

      <main className="w-full flex-1 md:min-h-0 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4 md:py-5 flex flex-col md:grid md:grid-cols-12 gap-4 md:gap-5">
        {/* Left Column: Compact Profile Card */}
        <aside
          aria-label="Account profile summary"
          className="md:col-span-4 bg-white rounded-2xl border border-line p-4 sm:p-5 shadow-xs flex flex-col justify-between gap-4 md:h-full md:min-h-0 md:overflow-y-auto shrink-0"
        >
          <div className="space-y-3 sm:space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div
                  aria-hidden="true"
                  className="w-11 h-11 md:w-12 md:h-12 rounded-full bg-navy text-white font-semibold text-sm flex items-center justify-center shrink-0"
                >
                  {initials}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-muted font-semibold">
                    <span>Traveler Space</span>
                    <span className="text-line">·</span>
                    <span className="font-malayalam text-navy normal-case">സ്വാഗതം</span>
                  </div>
                  <h1 className="text-lg md:text-xl font-bold text-navy leading-snug mt-0.5 [overflow-wrap:anywhere]">
                    Hello, {greetingName}.
                  </h1>
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <p className="text-xs font-medium text-muted uppercase tracking-wider">
                Signed-in Email
              </p>
              <p className="text-xs sm:text-sm text-ink break-all">{userEmail}</p>
            </div>

            <div className="hidden md:grid grid-cols-2 gap-2.5 pt-3 border-t border-line">
              <div className="bg-ground rounded-xl border border-line p-3">
                <span className="text-[11px] uppercase tracking-wider text-muted font-semibold block">
                  Bookings
                </span>
                <span className="text-lg font-bold text-navy tabular-nums">
                  {initialData.bookings.length}
                </span>
              </div>
              <div className="bg-ground rounded-xl border border-line p-3">
                <span className="text-[11px] uppercase tracking-wider text-muted font-semibold block">
                  Group Trips
                </span>
                <span className="text-lg font-bold text-navy tabular-nums">
                  {initialData.trips.length}
                </span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-line flex items-center justify-between gap-3">
            <span className="text-xs text-muted">
              Locale: <span className="font-medium text-ink uppercase">{locale}</span>
            </span>
            <PillButton
              variant="outline"
              size="sm"
              onClick={handleSignOut}
              isLoading={isLoggingOut}
            >
              Sign Out
            </PillButton>
          </div>
        </aside>

        {/* Right Column: Tabs + Internally Scrollable Panel */}
        <section
          aria-label="Account sections"
          className="md:col-span-8 bg-white rounded-2xl border border-line p-4 sm:p-5 shadow-xs flex flex-col md:min-h-0 md:h-full flex-1"
        >
          <div className="shrink-0 pb-3 border-b border-line w-full overflow-x-auto">
            <TabRow
              tabs={[
                { id: "bookings", label: "Bookings" },
                { id: "trips", label: "Group Trips" },
                { id: "saved", label: "Saved Plans" },
                { id: "profile", label: "Profile & Locale" }
              ]}
              activeTab={activeTab}
              onChange={(id) => setActiveTab(id as AccountTab)}
              className="max-w-full [&_button]:px-2.5 [&_button]:py-1.5 [&_button]:text-xs lg:[&_button]:px-4 lg:[&_button]:py-2 lg:[&_button]:text-sm"
            />
          </div>

          <div
            data-testid="account-panel-scroll"
            className="flex-1 md:min-h-0 md:overflow-y-auto pt-4 md:pr-1"
          >
            {/* Tab 1: Bookings */}
            {activeTab === "bookings" && (
              <div className="space-y-3" data-testid="account-bookings-panel">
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
              <div className="space-y-3" data-testid="account-trips-panel">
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
                    <div className="pt-3">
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
              <div className="space-y-3" data-testid="account-saved-panel">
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
              <div className="max-w-xl pb-2">
                <form onSubmit={handleSaveProfile} className="space-y-4" noValidate>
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
                    <div role="status" className="text-xs text-navy font-semibold">
                      Preferences saved successfully.
                    </div>
                  ) : null}

                  <div className="pt-1">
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
        </section>
      </main>

      <footer className="bg-ground border-t border-line px-4 sm:px-6 py-2.5 text-xs text-muted shrink-0">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <Logo size="xs" href="/" />
          <span>&copy; {new Date().getFullYear()} LetGetGo Kerala &middot; Traveler Space</span>
        </div>
      </footer>
    </div>
  );
}
