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

  return (
    <AdminShell role={session.role} email={session.email}>
      {children}
    </AdminShell>
  );
}
