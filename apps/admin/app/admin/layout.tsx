import React from "react";
import { requireAdminPortalUser } from "../../lib/auth";
import { AdminShell } from "../../components/admin-shell";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const session = await requireAdminPortalUser();
  const websiteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  return (
    <AdminShell role={session.role} email={session.email} websiteUrl={websiteUrl}>
      {children}
    </AdminShell>
  );
}
