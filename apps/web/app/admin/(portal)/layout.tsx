import React from "react";
import type { Metadata } from "next";
import { requireAdminPortalUser } from "../../../lib/auth";
import { AdminShell } from "../../../components/admin-shell";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  robots: { index: false, follow: false }
};

export default async function AdminLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const session = await requireAdminPortalUser();

  return (
    <AdminShell role={session.role} email={session.email} websiteUrl="/">
      {children}
    </AdminShell>
  );
}
