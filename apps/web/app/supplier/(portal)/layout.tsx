import React from "react";
import type { Metadata } from "next";
import { requireSupplierPortalUser } from "../../../lib/auth";
import { SupplierShell } from "../../../components/supplier-shell";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  robots: { index: false, follow: false }
};

export default async function SupplierLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const session = await requireSupplierPortalUser();

  return (
    <SupplierShell email={session.email} websiteUrl="/">
      {children}
    </SupplierShell>
  );
}
