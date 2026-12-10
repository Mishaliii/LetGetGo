"use client";

import { useState, useEffect, useRef, type FormEvent } from "react";
import { Logo } from "./logo";
import { PillButton } from "./pill-button";
import {
  Search,
  Plus,
  Bell,
  Heart,
  Menu,
  X,
  User,
  LogOut,
  ChevronDown,
  Compass,
  CalendarDays
} from "lucide-react";

export interface HeaderUser {
  email?: string;
  displayName?: string;
}

export interface HeaderProps {
  variant?: "home" | "inner";
  activePath?: string;
  currency?: string;
  language?: string;
  hideSearch?: boolean;
  user?: HeaderUser | null;
  onSearchSubmit?: (query: string) => void;
  onPostClick?: () => void;
  onAlertClick?: () => void;
  onTripsClick?: () => void;
  onLoginClick?: () => void;
  onSignOutClick?: () => void;
  className?: string;
}

const AUTH_ROUTES = new Set(["/sign-in", "/sign-up", "/forgot-password", "/reset-password"]);

export function Header({
  variant = "inner",
  activePath,
  currency = "INR",
  language = "EN",
  hideSearch = false,
  user,
  onSearchSubmit,
  onPostClick,
  onAlertClick,
  onTripsClick,
  onLoginClick,
  onSignOutClick,
  className = ""
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [comingSoonFeature, setComingSoonFeature] = useState<"post" | "alert" | null>(null);
  const [resolvedUser, setResolvedUser] = useState<HeaderUser | null>(user ?? null);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [returnPath, setReturnPath] = useState<string>(activePath || "/");

  const hamburgerRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const mobileSearchInputRef = useRef<HTMLInputElement>(null);
  const accountMenuRef = useRef<HTMLDivElement>(null);
  const accountButtonRef = useRef<HTMLButtonElement>(null);
  const actionsWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const pathWithQuery = `${window.location.pathname}${window.location.search}`;
    if (AUTH_ROUTES.has(window.location.pathname)) {
      setReturnPath("/");
    } else {
      setReturnPath(pathWithQuery || "/");
    }
  }, [activePath]);

  // Auto-resolve user from browser storage/cookies if user prop is not passed
  useEffect(() => {
    if (user !== undefined) {
      setResolvedUser(user);
      return;
    }

    if (typeof window === "undefined") return;

    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith("sb-") && key.endsWith("-auth-token")) {
          const raw = localStorage.getItem(key);
          if (raw) {
            const parsed = JSON.parse(raw);
            const authUser = parsed?.user ?? parsed?.currentSession?.user;
            if (authUser?.email) {
              setResolvedUser({
                email: authUser.email,
                displayName: authUser.user_metadata?.display_name || authUser.email.split("@")[0]
              });
              return;
            }
          }
        }
      }

      const cookies = document.cookie.split(";");
      for (const cookie of cookies) {
        const trimmed = cookie.trim();
        if (trimmed.startsWith("sb-") && trimmed.includes("-auth-token")) {
          const eqIdx = trimmed.indexOf("=");
          if (eqIdx !== -1) {
            const rawVal = decodeURIComponent(trimmed.slice(eqIdx + 1));
            let jsonString = rawVal;
            if (rawVal.startsWith("base64-")) {
              jsonString = atob(rawVal.slice(7));
            }
            const parsed = JSON.parse(jsonString);
            const authUser = parsed?.user ?? parsed?.[0]?.user;
            if (authUser?.email) {
              setResolvedUser({
                email: authUser.email,
                displayName: authUser.user_metadata?.display_name || authUser.email.split("@")[0]
              });
              return;
            }
          }
        }
      }
    } catch {
      // Safe fallback if parsing storage/cookies fails
    }

    setResolvedUser(null);
  }, [user]);

  // Click outside to close account dropdown or coming soon notice
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(e.target as Node) &&
        !accountButtonRef.current?.contains(e.target as Node)
      ) {
        setAccountMenuOpen(false);
      }
      if (actionsWrapRef.current && !actionsWrapRef.current.contains(e.target as Node)) {
        setComingSoonFeature(null);
      }
    };
    if (accountMenuOpen || comingSoonFeature) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [accountMenuOpen, comingSoonFeature]);

  // Auto-dismiss coming soon notice after 3.5s
  useEffect(() => {
    if (!comingSoonFeature) return;
    const timer = setTimeout(() => setComingSoonFeature(null), 3500);
    return () => clearTimeout(timer);
  }, [comingSoonFeature]);

  // Focus mobile search input when expanded
  useEffect(() => {
    if (mobileSearchOpen) {
      mobileSearchInputRef.current?.focus();
    }
  }, [mobileSearchOpen]);

  // Body scroll lock for mobile drawer
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileMenuOpen]);

  // Keyboard accessibility for mobile drawer & menus
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (comingSoonFeature) {
          setComingSoonFeature(null);
        }
        if (mobileSearchOpen) {
          setMobileSearchOpen(false);
        }
        if (accountMenuOpen) {
          setAccountMenuOpen(false);
          accountButtonRef.current?.focus();
        }
        if (mobileMenuOpen) {
          setMobileMenuOpen(false);
          hamburgerRef.current?.focus();
        }
        return;
      }

      if (mobileMenuOpen && e.key === "Tab") {
        const container = drawerRef.current;
        if (!container) return;
        const focusables = container.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (first && last) {
          if (e.shiftKey) {
            if (document.activeElement === first) {
              e.preventDefault();
              last.focus();
            }
          } else {
            if (document.activeElement === last) {
              e.preventDefault();
              first.focus();
            }
          }
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    if (mobileMenuOpen) {
      const timer = setTimeout(() => {
        const firstFocusable = drawerRef.current?.querySelector<HTMLElement>(
          "button, [href], input"
        );
        firstFocusable?.focus();
      }, 50);
      return () => {
        window.removeEventListener("keydown", handleKeyDown);
        clearTimeout(timer);
      };
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileMenuOpen, accountMenuOpen, mobileSearchOpen, comingSoonFeature]);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) return;
    if (onSearchSubmit) {
      onSearchSubmit(trimmed);
    } else if (typeof window !== "undefined") {
      window.location.href = `/?q=${encodeURIComponent(trimmed)}`;
    }
    setMobileSearchOpen(false);
  };

  const handleSignOut = async () => {
    setIsSigningOut(true);
    if (onSignOutClick) {
      onSignOutClick();
      return;
    }

    try {
      if (typeof window !== "undefined") {
        const keysToRemove: string[] = [];
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key && (key.startsWith("sb-") || key.includes("supabase"))) {
            keysToRemove.push(key);
          }
        }
        keysToRemove.forEach((k) => localStorage.removeItem(k));

        document.cookie.split(";").forEach((c) => {
          const eqPos = c.indexOf("=");
          const name = eqPos > -1 ? c.substring(0, eqPos).trim() : c.trim();
          if (name.startsWith("sb-")) {
            document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;`;
          }
        });

        setResolvedUser(null);
        setAccountMenuOpen(false);
        window.location.href = "/sign-in?signedOut=1";
      }
    } catch {
      window.location.href = "/sign-in?signedOut=1";
    } finally {
      setIsSigningOut(false);
    }
  };

  const isAuthenticated = Boolean(resolvedUser?.email);
  const userInitials = (
    resolvedUser?.displayName
      ? resolvedUser.displayName.slice(0, 2)
      : resolvedUser?.email
      ? resolvedUser.email.slice(0, 2)
      : "ME"
  ).toUpperCase();

  const signInReturnHref =
    returnPath && returnPath !== "/"
      ? `/sign-in?next=${encodeURIComponent(returnPath)}`
      : "/sign-in";

  const handleSignedInComingSoon = (feature: "post" | "alert") => {
    setComingSoonFeature((prev) => (prev === feature ? null : feature));
    if (feature === "post") onPostClick?.();
    if (feature === "alert") onAlertClick?.();
  };

  // Variant: Home (Top corner bar + centered shared Logo and search area)
  if (variant === "home") {
    return (
      <header className={`w-full bg-white text-ink ${className}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 pb-2 flex justify-between items-center">
          <div>
            <a
              href="/plan"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-white bg-gradient-to-r from-navy to-red hover:opacity-95 transition-opacity"
            >
              <Compass className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Create Trip with AI</span>
            </a>
          </div>

          <div className="flex items-center space-x-3 text-xs font-medium text-ink/80 divide-x divide-line">
            <button type="button" className="hover:text-navy transition-colors">
              {currency}
            </button>
            <button type="button" className="pl-3 hover:text-navy transition-colors">
              {language}
            </button>
            {isAuthenticated ? (
              <a
                href="/account"
                className="pl-3 flex items-center gap-1.5 hover:text-navy transition-colors font-semibold"
              >
                <span className="w-5 h-5 rounded-full bg-navy text-white text-[10px] flex items-center justify-center font-bold">
                  {userInitials}
                </span>
                <span>{resolvedUser?.displayName || "My Profile"}</span>
              </a>
            ) : (
              <a
                href="/sign-in"
                className="pl-3 flex items-center gap-1 hover:text-navy transition-colors"
              >
                <User className="w-3.5 h-3.5 text-navy" aria-hidden="true" />
                <span>Login</span>
              </a>
            )}
          </div>
        </div>

        <div className="max-w-3xl mx-auto px-4 py-8 sm:py-12 flex flex-col items-center text-center space-y-6">
          <Logo size="lg" href="/" />

          {!hideSearch && (
            <form onSubmit={handleSearch} className="w-full max-w-xl relative">
              <div className="relative flex items-center rounded-full border-2 border-line bg-white shadow-xs hover:border-navy focus-within:border-navy transition-colors">
                <span className="pl-5 text-muted pointer-events-none">
                  <Search className="w-5 h-5 text-navy" aria-hidden="true" />
                </span>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Where to in Kerala?"
                  className="w-full py-3.5 pl-3 pr-28 rounded-full text-sm sm:text-base text-ink placeholder:text-muted/70 focus:outline-none"
                />
                <div className="absolute right-2">
                  <PillButton
                    type="submit"
                    variant="gradient"
                    size="sm"
                    className="px-5 py-2 font-semibold"
                  >
                    Search
                  </PillButton>
                </div>
              </div>
            </form>
          )}
        </div>
      </header>
    );
  }

  // Variant: Inner (Legacy sub-page header: Logo, Search pill, Post, Alert, Trips, Login)
  const actionButtonClasses =
    "inline-flex items-center gap-2 px-2 py-1 rounded-full text-sm font-medium text-ink hover:text-navy transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy cursor-pointer";
  const iconCircleClasses =
    "w-7 h-7 rounded-full border-2 border-ink flex items-center justify-center shrink-0";

  return (
    <header className={`w-full bg-white border-b border-line sticky top-0 z-40 ${className}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-4">
          {/* Left: Shared Logo + Compact Search Pill (desktop) */}
          <div className="flex items-center gap-4 lg:gap-6 flex-1 min-w-0">
            <Logo size="sm" href="/" />

            {!hideSearch && (
              <form
                onSubmit={handleSearch}
                className="hidden lg:flex items-center flex-1 max-w-xs"
              >
                <div className="w-full relative flex items-center rounded-full border-2 border-line bg-white hover:border-navy focus-within:border-navy transition-colors">
                  <Search className="w-4 h-4 ml-3.5 text-ink shrink-0 pointer-events-none" aria-hidden="true" />
                  <input
                    type="text"
                    aria-label="Search Kerala"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Where to?"
                    className="w-full py-1.5 pl-2.5 pr-4 bg-transparent text-sm text-ink placeholder:text-muted/70 focus:outline-none"
                  />
                </div>
              </form>
            )}
          </div>

          {/* Right Desktop Actions (>= 1024px) */}
          <div
            ref={actionsWrapRef}
            className="hidden lg:flex items-center gap-3 shrink-0 relative"
          >
            {/* Post */}
            {isAuthenticated ? (
              <button
                type="button"
                onClick={() => handleSignedInComingSoon("post")}
                className={actionButtonClasses}
              >
                <span className={iconCircleClasses}>
                  <Plus className="w-4 h-4 text-ink" aria-hidden="true" />
                </span>
                <span>Post</span>
              </button>
            ) : (
              <a
                href={signInReturnHref}
                onClick={onPostClick}
                className={actionButtonClasses}
              >
                <span className={iconCircleClasses}>
                  <Plus className="w-4 h-4 text-ink" aria-hidden="true" />
                </span>
                <span>Post</span>
              </a>
            )}

            {/* Alert */}
            {isAuthenticated ? (
              <button
                type="button"
                onClick={() => handleSignedInComingSoon("alert")}
                className={actionButtonClasses}
              >
                <span className={iconCircleClasses}>
                  <Bell className="w-4 h-4 text-ink" aria-hidden="true" />
                </span>
                <span>Alert</span>
              </button>
            ) : (
              <a
                href={signInReturnHref}
                onClick={onAlertClick}
                className={actionButtonClasses}
              >
                <span className={iconCircleClasses}>
                  <Bell className="w-4 h-4 text-ink" aria-hidden="true" />
                </span>
                <span>Alert</span>
              </a>
            )}

            {/* Trips */}
            <a
              href="/account?tab=trips"
              onClick={onTripsClick}
              className={actionButtonClasses}
            >
              <span className={iconCircleClasses}>
                <Heart className="w-4 h-4 text-ink" aria-hidden="true" />
              </span>
              <span>Trips</span>
            </a>

            {/* Coming soon inline toast for signed-in Post / Alert */}
            {comingSoonFeature && (
              // TODO(lead): Replace Post/Alert coming soon notice with actual composer/alert drawer once specified.
              <div
                role="status"
                aria-live="polite"
                className="absolute right-0 top-full mt-2 bg-white border border-line rounded-xl shadow-md px-3.5 py-2 text-xs text-navy font-medium whitespace-nowrap z-50"
              >
                {comingSoonFeature === "post" ? "Post" : "Alert"} — Coming soon
              </div>
            )}

            {/* Login pill or Account Menu */}
            {isAuthenticated ? (
              <div className="relative ml-2">
                <button
                  ref={accountButtonRef}
                  type="button"
                  id="account-menu-button"
                  aria-haspopup="menu"
                  aria-expanded={accountMenuOpen}
                  aria-controls="account-menu-dropdown"
                  onClick={() => setAccountMenuOpen(!accountMenuOpen)}
                  className="inline-flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full border border-line bg-white hover:border-navy hover:bg-ground text-xs font-semibold text-navy transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
                >
                  <div className="w-6 h-6 rounded-full bg-navy text-white text-[11px] flex items-center justify-center font-bold">
                    {userInitials}
                  </div>
                  <span className="max-w-[120px] truncate">
                    {resolvedUser?.displayName || resolvedUser?.email?.split("@")[0]}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-muted" aria-hidden="true" />
                </button>

                {accountMenuOpen && (
                  <div
                    ref={accountMenuRef}
                    id="account-menu-dropdown"
                    role="menu"
                    aria-orientation="vertical"
                    aria-labelledby="account-menu-button"
                    className="absolute right-0 mt-2 w-56 rounded-2xl bg-white border border-line shadow-lg py-2 z-50"
                  >
                    <div className="px-4 py-2 border-b border-line">
                      <p className="text-xs font-bold text-navy truncate">
                        {resolvedUser?.displayName || "Traveler"}
                      </p>
                      <p className="text-[11px] text-muted truncate">
                        {resolvedUser?.email}
                      </p>
                    </div>

                    <a
                      href="/account"
                      role="menuitem"
                      onClick={() => setAccountMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs text-ink hover:bg-ground hover:text-navy transition-colors"
                    >
                      <User className="w-4 h-4 text-navy" aria-hidden="true" />
                      <span>My Profile</span>
                    </a>

                    <a
                      href="/account?tab=trips"
                      role="menuitem"
                      onClick={() => setAccountMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs text-ink hover:bg-ground hover:text-navy transition-colors"
                    >
                      <CalendarDays className="w-4 h-4 text-navy" aria-hidden="true" />
                      <span>Bookings &amp; Trips</span>
                    </a>

                    <div className="border-t border-line mt-1 pt-1">
                      <button
                        type="button"
                        role="menuitem"
                        disabled={isSigningOut}
                        onClick={handleSignOut}
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs text-red hover:bg-ground transition-colors text-left font-medium"
                      >
                        <LogOut className="w-4 h-4 text-red" aria-hidden="true" />
                        <span>{isSigningOut ? "Signing Out..." : "Sign Out"}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <a href="/sign-in" onClick={onLoginClick} className="ml-2">
                <PillButton variant="gradient" size="sm" className="px-6 py-2 font-semibold">
                  Login
                </PillButton>
              </a>
            )}
          </div>

          {/* Mobile / Tablet Collapsed Right Controls (360px & 768px): Search Icon + Menu */}
          <div className="flex lg:hidden items-center gap-1 shrink-0">
            {!hideSearch && (
              <button
                type="button"
                aria-label="Search"
                aria-expanded={mobileSearchOpen}
                onClick={() => setMobileSearchOpen((prev) => !prev)}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-ink hover:bg-ground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
              >
                <Search className="w-5 h-5" aria-hidden="true" />
              </button>
            )}

            <button
              ref={hamburgerRef}
              type="button"
              aria-label="Open menu"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
              onClick={() => setMobileMenuOpen(true)}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-ink hover:bg-ground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
            >
              <Menu className="w-6 h-6" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Expandable Mobile Search Bar */}
        {mobileSearchOpen && !hideSearch && (
          <div className="lg:hidden pb-3">
            <form onSubmit={handleSearch} className="flex items-center gap-2">
              <div className="flex-1 relative flex items-center rounded-full border-2 border-line bg-white focus-within:border-navy">
                <Search className="w-4 h-4 ml-3.5 text-muted pointer-events-none" aria-hidden="true" />
                <input
                  ref={mobileSearchInputRef}
                  type="text"
                  aria-label="Search Kerala"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Where to in Kerala?"
                  className="w-full py-2 pl-2.5 pr-3 bg-transparent text-sm text-ink placeholder:text-muted/70 focus:outline-none"
                />
              </div>
              <PillButton type="submit" variant="gradient" size="sm" className="px-4 py-2">
                Go
              </PillButton>
            </form>
          </div>
        )}
      </div>

      {/* Accessible Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
          ref={drawerRef}
          tabIndex={-1}
          className="fixed inset-0 z-50 flex lg:hidden"
        >
          <div
            className="fixed inset-0 bg-ink/40 transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />

          <div className="relative w-4/5 max-w-sm bg-white h-full shadow-2xl p-6 flex flex-col justify-between z-10 overflow-y-auto">
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-line pb-4">
                <Logo size="sm" href="/" onClick={() => setMobileMenuOpen(false)} />
                <button
                  type="button"
                  aria-label="Close menu"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    hamburgerRef.current?.focus();
                  }}
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-ink hover:bg-ground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              {/* Mobile Navigation Links (No Home link — Logo links to /) */}
              <nav aria-label="Drawer Navigation" className="flex flex-col space-y-1">
                <a
                  href="/flights"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-ink hover:bg-ground transition-colors"
                >
                  <span>Flights</span>
                </a>
                <a
                  href="/stays"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-ink hover:bg-ground transition-colors"
                >
                  <span>Stays</span>
                </a>
                <a
                  href="/transfers"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-ink hover:bg-ground transition-colors"
                >
                  <span>Cars</span>
                </a>
                <a
                  href="/packages"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-ink hover:bg-ground transition-colors"
                >
                  <span>Packages</span>
                </a>
                <a
                  href="/destinations"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-ink hover:bg-ground transition-colors"
                >
                  <span>Destinations</span>
                </a>
                <a
                  href="/plan"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-ink hover:bg-ground transition-colors"
                >
                  <span>Plan a trip</span>
                </a>

                <div className="border-t border-line my-2 pt-2 space-y-1">
                  {isAuthenticated ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleSignedInComingSoon("post")}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium text-ink hover:bg-ground transition-colors text-left"
                      >
                        <span>Post</span>
                        {comingSoonFeature === "post" && (
                          <span className="text-xs text-muted">Coming soon</span>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSignedInComingSoon("alert")}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium text-ink hover:bg-ground transition-colors text-left"
                      >
                        <span>Alert</span>
                        {comingSoonFeature === "alert" && (
                          <span className="text-xs text-muted">Coming soon</span>
                        )}
                      </button>
                    </>
                  ) : (
                    <>
                      <a
                        href={signInReturnHref}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-ink hover:bg-ground transition-colors"
                      >
                        <span>Post</span>
                      </a>
                      <a
                        href={signInReturnHref}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-ink hover:bg-ground transition-colors"
                      >
                        <span>Alert</span>
                      </a>
                    </>
                  )}

                  <a
                    href="/account?tab=trips"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-ink hover:bg-ground transition-colors"
                  >
                    <span>Trips</span>
                  </a>
                </div>

                {isAuthenticated ? (
                  <a
                    href="/account"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-semibold text-navy hover:bg-ground transition-colors"
                  >
                    <User className="w-4 h-4 text-navy" aria-hidden="true" />
                    <span>My Profile</span>
                  </a>
                ) : (
                  <a
                    href="/sign-in"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-semibold text-navy hover:bg-ground transition-colors"
                  >
                    <User className="w-4 h-4 text-navy" aria-hidden="true" />
                    <span>Login</span>
                  </a>
                )}
              </nav>
            </div>

            <div className="pt-6 border-t border-line space-y-3">
              {isAuthenticated ? (
                <button
                  type="button"
                  disabled={isSigningOut}
                  onClick={handleSignOut}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-full border border-red/30 text-red text-xs font-semibold hover:bg-ground transition-colors"
                >
                  <LogOut className="w-4 h-4 text-red" aria-hidden="true" />
                  <span>{isSigningOut ? "Signing Out..." : "Sign Out"}</span>
                </button>
              ) : null}
              <div className="flex justify-center items-center space-x-4 text-xs text-muted pt-1">
                <span>{currency}</span>
                <span>•</span>
                <span>{language}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
