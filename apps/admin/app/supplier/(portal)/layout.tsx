import React from "react";
import { requireSupplierPortalUser } from "../../../lib/auth";
import { SupplierShell } from "../../../components/supplier-shell";

export const dynamic = "force-dynamic";

export default async function SupplierLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const session = await requireSupplierPortalUser();
  const websiteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  return (
    <SupplierShell email={session.email} websiteUrl={websiteUrl}>
      {children}
    </SupplierShell>
  );
}
