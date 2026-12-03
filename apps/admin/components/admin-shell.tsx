"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@letgetgo/ui";
import {
  LayoutDashboard,
  Users,
  MapPin,
  Package,
  Building2,
  CarFront,
  CalendarCheck2,
  Camera,
  MessageSquareCheck,
  Menu,
  X,
  LogOut
} from "lucide-react";
import type { AdminPortalRole } from "../lib/auth";

export interface AdminShellProps {
  role: AdminPortalRole;
  email: string;
  children: React.ReactNode;
}

interface NavItem {
  label: string;
  href: string;
  adminOnly?: boolean;
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Users", href: "/admin/users", adminOnly: true, icon: Users },
  { label: "Destinations and places", href: "/admin/destinations", icon: MapPin },
  { label: "Photos", href: "/admin/photos", icon: Camera },
  { label: "Reviews", href: "/admin/reviews", icon: MessageSquareCheck },
  { label: "Packages", href: "/admin/section/packages", icon: Package },
  { label: "Stays", href: "/admin/section/stays", icon: Building2 },
  { label: "Cars and transfers", href: "/admin/section/cars-and-transfers", icon: CarFront },
  { label: "Bookings", href: "/admin/section/bookings", icon: CalendarCheck2 }
];

export function AdminShell({ role, email, children }: AdminShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const visibleItems = NAV_ITEMS.filter((item) => !item.adminOnly || role === "admin");

  function isActiveLink(href: string) {
    if (href === "/admin") {
      return pathname === "/admin";
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  function renderNavLinks(onSelect?: () => void) {
    return (
      <nav aria-label="Admin sections" className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const active = isActiveLink(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onSelect}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue ${
                active
                  ? "bg-navy text-white"
                  : "text-ink hover:bg-ground hover:text-navy"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden={true} />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    );
  }

  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col lg:flex-row">
      {/* Mobile / Tablet Top Header (hidden on desktop lg+) */}
      <header className="lg:hidden bg-white border-b border-line px-4 py-3 flex items-center justify-between gap-3 sticky top-0 z-30">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="admin-mobile-nav"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-line bg-white text-navy hover:bg-ground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
          >
            {mobileOpen ? <X className="w-5 h-5" aria-hidden={true} /> : <Menu className="w-5 h-5" aria-hidden={true} />}
          </button>
          <div className="min-w-0">
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue rounded-sm"
            >
              <Logo size="xs" />
              <span className="text-xs font-semibold text-navy uppercase tracking-wider">Admin</span>
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-medium px-2.5 py-1 rounded-full border border-line bg-ground text-navy uppercase tracking-wider">
            {role}
          </span>
        </div>
      </header>

      {/* Mobile Drawer Navigation */}
      {mobileOpen && (
        <div
          id="admin-mobile-nav"
          className="lg:hidden bg-white border-b border-line flex flex-col z-20"
        >
          {renderNavLinks(() => setMobileOpen(false))}
          <div className="px-4 py-3 border-t border-line bg-ground/50 flex items-center justify-between gap-3">
            <span className="text-xs text-muted truncate">{email}</span>
            <form action="/logout" method="POST">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-line bg-white text-xs font-medium text-ink hover:bg-ground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden={true} />
                Sign Out
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col bg-white border-r border-line sticky top-0 h-screen">
        <div className="px-5 py-5 border-b border-line">
          <Link
            href="/admin"
            className="inline-flex items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue rounded-sm"
          >
            <Logo size="sm" />
          </Link>
          <p className="text-xs text-muted mt-1">Admin &bull; Kerala Travel Platform</p>
        </div>

        {renderNavLinks()}

        <div className="p-4 border-t border-line bg-ground/40 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-muted truncate" title={email}>
              {email}
            </span>
            <span className="shrink-0 text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full border border-line bg-white text-navy">
              {role}
            </span>
          </div>
          <form action="/logout" method="POST">
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-xs font-medium text-ink hover:bg-ground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden={true} />
              Sign Out
            </button>
          </form>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
