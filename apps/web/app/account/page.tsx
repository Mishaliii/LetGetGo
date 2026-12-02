import React from "react";
import { redirect } from "next/navigation";
import { getAccountPageData } from "../../lib/account";
import { AccountClient } from "./account-client";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const accountData = await getAccountPageData();

  if (!accountData) {
    redirect("/sign-in?redirectedFrom=/account");
  }

  return <AccountClient initialData={accountData} />;
}
