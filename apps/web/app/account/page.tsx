import React from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAccountPageData } from "../../lib/account";
import { AccountClient } from "./account-client";
import AccountLoading from "./loading";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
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
    redirect("/sign-in?redirectedFrom=/account");
  }

  return <AccountClient initialData={accountData} />;
}
