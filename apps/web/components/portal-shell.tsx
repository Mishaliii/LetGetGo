"use client";

import { useEffect, useId, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  CalendarCheck2,
  CarFront,
  ChevronDown,
  ChevronRight,
  Compass,
  FileText,
  Globe,
  ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  MapPin,
  Menu,
  Monitor,
  Package,
  Plane,
  PlaneLanding,
  PlaneTakeoff,
  RefreshCw,
  Route,
  Settings,
  Ship,
  Star,
  Tag,
  Ticket,
  UserCircle2,
  Users,
  Wallet,
  X
} from "lucide-react";
import { Logo } from "@letgetgo/ui";
import {
  isPortalLeafActive,
  type PortalIconName,
  type PortalNavGroup,
  type PortalNavItem,
  type PortalNavLeaf
} from "../lib/portal-nav";

export interface PortalShellProps {
  portalName: string;
  roleLabel: string;
  email: string;
  homeHref: string;
  websiteUrl: string;
  navItems: PortalNavItem[];
  children: ReactNode;
}

function NavIcon({ name }: { name: PortalIconName }) {
  const cls = "w-4 h-4 shrink-0";
  switch (name) {
    case "dashboard":
      return <LayoutDashboard className={cls} aria-hidden="true" />;
    case "updates":
      return <RefreshCw className={cls} aria-hidden="true" />;
    case "general":
      return <Settings className={cls} aria-hidden="true" />;
    case "users":
      return <Users className={cls} aria-hidden="true" />;
    case "locations":
      return <Globe className={cls} aria-hidden="true" />;
    case "mapPin":
      return <MapPin className={cls} aria-hidden="true" />;
    case "compass":
      return <Compass className={cls} aria-hidden="true" />;
    case "image":
      return <ImageIcon className={cls} aria-hidden="true" />;
    case "star":
      return <Star className={cls} aria-hidden="true" />;
    case "stays":
      return <Building2 className={cls} aria-hidden="true" />;
    case "flights":
      return <Plane className={cls} aria-hidden="true" />;
    case "route":
      return <Route className={cls} aria-hidden="true" />;
    case "airport":
      return <PlaneTakeoff className={cls} aria-hidden="true" />;
    case "airline":
      return <PlaneLanding className={cls} aria-hidden="true" />;
    case "car":
      return <CarFront className={cls} aria-hidden="true" />;
    case "package":
      return <Package className={cls} aria-hidden="true" />;
    case "ship":
      return <Ship className={cls} aria-hidden="true" />;
    case "visa":
      return <FileText className={cls} aria-hidden="true" />;
    case "blog":
      return <FileText className={cls} aria-hidden="true" />;
    case "payout":
      return <Wallet className={cls} aria-hidden="true" />;
    case "tag":
      return <Tag className={cls} aria-hidden="true" />;
    case "ticket":
      return <Ticket className={cls} aria-hidden="true" />;
    case "mail":
      return <Mail className={cls} aria-hidden="true" />;
    case "calendar":
      return <CalendarCheck2 className={cls} aria-hidden="true" />;
    case "settings":
      return <Settings className={cls} aria-hidden="true" />;
  }
}

function SidebarLeaf({
  item,
  pathname,
  nested = false,
  onNavigate
}: {
  item: PortalNavLeaf;
  pathname: string;
  nested?: boolean;
  onNavigate?: (href: string) => void;
}) {
  const active = isPortalLeafActive(item, pathname);
  const padClass = nested ? "pl-7 pr-3 py-2.5 text-xs" : "px-4 py-3 text-xs";

  return (
    <Link
      href={item.href}
      prefetch
      onClick={() => onNavigate?.(item.href)}
      aria-current={active ? "page" : undefined}
      className={`flex items-center justify-between gap-2 ${padClass} border-b border-white/10 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue ${
        active
          ? "bg-blue text-white font-semibold"
          : "text-white/90 hover:bg-white/10 hover:text-white font-medium"
      }`}
    >
      <span className="flex items-center gap-2.5 min-w-0">
        <NavIcon name={item.icon} />
        <span className="truncate">{item.label}</span>
      </span>
      {item.sampleBadge ? (
        <span className="rounded px-1.5 py-0.5 text-[10px] font-medium bg-white/10 text-white/80 border border-white/20 shrink-0">
          Sample
        </span>
      ) : item.soonBadge || item.href.includes("/module/") ? (
        <span className="rounded px-1.5 py-0.5 text-[10px] font-medium bg-white/10 text-white/75 border border-white/20 shrink-0">
          Soon
        </span>
      ) : null}
    </Link>
  );
}

function SidebarGroup({
  group,
  pathname,
  isOpen,
  onToggle,
  onNavigate
}: {
  group: PortalNavGroup;
  pathname: string;
  isOpen: boolean;
  onToggle: () => void;
  onNavigate?: (href: string) => void;
}) {
  const panelId = useId();
  const hasActiveChild = group.items.some((leaf) => isPortalLeafActive(leaf, pathname));

  return (
    <div className="border-b border-white/10">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={onToggle}
        className={`w-full flex items-center justify-between gap-2 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue ${
          isOpen || hasActiveChild
            ? "bg-navy text-white border-l-4 border-blue"
            : "text-white/90 hover:bg-white/10"
        }`}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <NavIcon name={group.icon} />
          <span className="truncate">{group.label}</span>
        </span>
        {isOpen ? (
          <ChevronDown className="w-4 h-4 shrink-0 text-white/80" aria-hidden="true" />
        ) : (
          <ChevronRight className="w-4 h-4 shrink-0 text-white/80" aria-hidden="true" />
        )}
      </button>

      {isOpen ? (
        <div id={panelId} className="bg-white/10">
          {group.items.map((leaf) => (
            <SidebarLeaf
              key={leaf.id}
              item={leaf}
              pathname={pathname}
              nested
              onNavigate={onNavigate}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

function SidebarContent({
  portalName,
  roleLabel,
  email,
  homeHref,
  navItems,
  pathname,
  openGroupId,
  onToggleGroup,
  onNavigate,
  onCloseMobile
}: {
  portalName: string;
  roleLabel: string;
  email: string;
  homeHref: string;
  navItems: PortalNavItem[];
  pathname: string;
  openGroupId: string | null;
  onToggleGroup: (groupId: string) => void;
  onNavigate?: (href: string) => void;
  onCloseMobile?: () => void;
}) {
  return (
    <>
      <div className="bg-white px-4 h-16 flex items-center justify-between gap-2 border-b border-line shrink-0">
        <Logo size="sm" href={homeHref} onClick={() => onNavigate?.(homeHref)} />
        {onCloseMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="p-1.5 rounded text-ink hover:bg-ground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <nav aria-label={`${portalName} navigation`} className="flex-1 overflow-y-auto">
        {navItems.map((item) => {
          if (item.kind === "group") {
            const isOpen = openGroupId === item.id;
            return (
              <SidebarGroup
                key={item.id}
                group={item}
                pathname={pathname}
                isOpen={isOpen}
                onToggle={() => onToggleGroup(item.id)}
                onNavigate={onNavigate}
              />
            );
          }

          return (
            <SidebarLeaf
              key={item.id}
              item={item}
              pathname={pathname}
              onNavigate={onNavigate}
            />
          );
        })}
      </nav>

      <div className="border-t border-white/15 px-4 py-3 text-xs text-white/80 shrink-0">
        <p className="font-semibold text-white">{roleLabel}</p>
        <p className="truncate text-white/70 mt-0.5">{email}</p>
      </div>
    </>
  );
}

function findActiveGroupId(navItems: PortalNavItem[], path: string): string | null {
  for (const entry of navItems) {
    if (entry.kind === "group" && entry.items.some((leaf) => isPortalLeafActive(leaf, path))) {
      return entry.id;
    }
  }
  return null;
}

export function PortalShell({
  portalName,
  roleLabel,
  email,
  homeHref,
  websiteUrl,
  navItems,
  children
}: PortalShellProps) {
  const pathname = usePathname();
  const [prevPath, setPrevPath] = useState(pathname);
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [openGroupId, setOpenGroupId] = useState<string | null>(() =>
    findActiveGroupId(navItems, pathname)
  );

  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setPendingHref(null);
    setOpenGroupId(findActiveGroupId(navItems, pathname));
  }

  const effectivePath = pendingHref ?? pathname;

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileOpen(false);
        setAccountOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  function toggleGroup(groupId: string) {
    setOpenGroupId((prev) => (prev === groupId ? null : groupId));
  }

  function handleNavigate(href: string) {
    setPendingHref(href);
    const targetGroup = findActiveGroupId(navItems, href);
    if (targetGroup) {
      setOpenGroupId(targetGroup);
    }
  }

  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col lg:flex-row">
      {/* Desktop dark sidebar with white Logo top area */}
      <aside className="hidden lg:flex lg:w-72 lg:shrink-0 lg:flex-col bg-ink text-white border-r border-line">
        <SidebarContent
          portalName={portalName}
          roleLabel={roleLabel}
          email={email}
          homeHref={homeHref}
          navItems={navItems}
          pathname={effectivePath}
          openGroupId={openGroupId}
          onToggleGroup={toggleGroup}
          onNavigate={handleNavigate}
        />
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen ? (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label={`${portalName} menu`}
        >
          <div
            className="fixed inset-0 bg-ink/60"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-ink text-white flex flex-col border-r border-line">
            <SidebarContent
              portalName={portalName}
              roleLabel={roleLabel}
              email={email}
              homeHref={homeHref}
              navItems={navItems}
              pathname={effectivePath}
              openGroupId={openGroupId}
              onToggleGroup={toggleGroup}
              onNavigate={(href) => {
                handleNavigate(href);
                setMobileOpen(false);
              }}
              onCloseMobile={() => setMobileOpen(false)}
            />
          </aside>
        </div>
      ) : null}

      {/* Main white top bar + content area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="bg-white border-b border-line h-16 px-2.5 sm:px-6 flex items-center justify-between gap-1.5 sm:gap-2 sticky top-0 z-30">
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              className="lg:hidden inline-flex items-center justify-center p-1.5 sm:p-2 rounded border border-line bg-ground text-ink hover:bg-line/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue shrink-0"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>

            <Logo size="xs" href={homeHref} className="hidden sm:block lg:hidden" />

            <a
              href={websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded border border-ink/40 bg-white px-2 sm:px-3 py-1.5 text-[11px] sm:text-sm font-medium text-ink hover:bg-ground whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue shrink-0"
            >
              <Monitor className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" aria-hidden="true" />
              <span>View Website</span>
            </a>
          </div>

          <div className="flex items-center gap-1 sm:gap-3 shrink-0 relative">
            <div className="relative">
              <button
                type="button"
                aria-expanded={accountOpen}
                onClick={() => setAccountOpen((prev) => !prev)}
                className="inline-flex items-center gap-1 sm:gap-1.5 rounded px-1.5 sm:px-3 py-1.5 text-[11px] sm:text-sm font-medium text-ink hover:bg-ground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue whitespace-nowrap"
              >
                <UserCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" aria-hidden="true" />
                <span>Account</span>
              </button>

              {accountOpen ? (
                <div
                  role="region"
                  aria-label="Signed-in account details"
                  className="absolute right-0 mt-2 w-64 rounded border border-line bg-white p-3 text-xs text-ink z-40"
                >
                  <p className="font-semibold text-navy">{roleLabel}</p>
                  <p className="text-muted break-all mt-1">{email}</p>
                </div>
              ) : null}
            </div>

            <form action="/logout" method="POST">
              <button
                type="submit"
                className="inline-flex items-center gap-1 sm:gap-1.5 rounded px-1.5 sm:px-3 py-1.5 text-[11px] sm:text-sm font-medium text-ink hover:bg-ground hover:text-red focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" aria-hidden="true" />
                <span>Logout</span>
              </button>
            </form>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0">
          <div className="max-w-6xl mx-auto">{children}</div>
        </main>

        <footer className="bg-white border-t border-line px-4 sm:px-6 py-4 text-xs text-muted">
          LetGetGo Kerala &mdash; {portalName}
        </footer>
      </div>
    </div>
  );
}
