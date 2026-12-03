import React from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAccountPageData } from "../../lib/account";
import { AccountClient } from "./account-client";
import AccountLoading from "./loading";

export const dynamic = "force-dynamic";

const VALID_TABS = new Set(["bookings", "trips", "saved", "profile"] as const);
type AccountTab = "bookings" | "trips" | "saved" | "profile";

interface AccountPageProps {
  searchParams?: Promise<{ tab?: string }>;
}

export default async function AccountPage({ searchParams }: AccountPageProps) {
  const params = searchParams ? await searchParams : {};
  const requestedTab = params?.tab;
  const initialTab: AccountTab = VALID_TABS.has(requestedTab as AccountTab)
    ? (requestedTab as AccountTab)
    : "bookings";

  const reqHeaders = await headers();
  const isPrefetch =
    reqHeaders.get("x-lgg-prefetch") === "1" ||
    reqHeaders.get("next-router-prefetch") === "1" ||
    reqHeaders.get("next-router-segment-prefetch") !== null ||
    reqHeaders.get("purpose") === "prefetch";

  const accountData = await getAccountPageData();

  if (!accountData) {
    if (isPrefetch) {
      return <AccountLoading />;
    }
    const nextPath = initialTab !== "bookings" ? `/account?tab=${initialTab}` : "/account";
    redirect(`/sign-in?next=${encodeURIComponent(nextPath)}`);
  }

  return <AccountClient initialData={accountData} initialTab={initialTab} />;
}
