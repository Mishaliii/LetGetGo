"use client";

import type { ReactNode } from "react";
import { getSupplierNavItems } from "../lib/portal-nav";
import { PortalShell } from "./portal-shell";

interface SupplierShellProps {
  email: string;
  websiteUrl?: string;
  children: ReactNode;
}

export function SupplierShell({
  email,
  websiteUrl = "http://localhost:3000",
  children
}: SupplierShellProps) {
  return (
    <PortalShell
      portalName="Supplier Portal"
      roleLabel="Supplier"
      email={email}
      homeHref="/supplier"
      websiteUrl={websiteUrl}
      navItems={getSupplierNavItems()}
    >
      {children}
    </PortalShell>
  );
}
