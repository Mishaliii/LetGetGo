"use client";

import type { ReactNode } from "react";
import type { AdminPortalRole } from "../lib/auth";
import { getAdminNavItems } from "../lib/portal-nav";
import { PortalShell } from "./portal-shell";

interface AdminShellProps {
  role: AdminPortalRole;
  email: string;
  websiteUrl?: string;
  children: ReactNode;
}

export function AdminShell({
  role,
  email,
  websiteUrl = "http://localhost:3000",
  children
}: AdminShellProps) {
  return (
    <PortalShell
      portalName="Admin Portal"
      roleLabel={role === "admin" ? "Full Admin" : "Editor"}
      email={email}
      homeHref="/admin"
      websiteUrl={websiteUrl}
      navItems={getAdminNavItems(role)}
    >
      {children}
    </PortalShell>
  );
}
