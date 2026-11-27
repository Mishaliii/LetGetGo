"use client";

import { useState, useEffect, useRef, type FormEvent } from "react";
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

export function Header({
  variant = "inner",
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
  const [searchQuery, setSearchQuery] = useState("");
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [resolvedUser, setResolvedUser] = useState<HeaderUser | null>(user ?? null);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const hamburgerRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const accountMenuRef = useRef<HTMLDivElement>(null);
  const accountButtonRef = useRef<HTMLButtonElement>(null);

  // Auto-resolve user from browser storage/cookies if user prop is not passed
  useEffect(() => {
    if (user !== undefined) {
      setResolvedUser(user);
      return;
    }

    if (typeof window === "undefined") return;

    try {
      // 1. Inspect localStorage for Supabase auth token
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

      // 2. Inspect document.cookie for Supabase session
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

  // Click outside to close account dropdown menu
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(e.target as Node) &&
        !accountButtonRef.current?.contains(e.target as Node)
      ) {
        setAccountMenuOpen(false);
      }
    };
    if (accountMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [accountMenuOpen]);

  // Keyboard accessibility for mobile drawer & account menu (Escape to close, focus trap, body scroll lock)
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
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
          'button, [href], input'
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
  }, [mobileMenuOpen, accountMenuOpen]);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      onSearchSubmit?.(searchQuery.trim());
    }
  };

  const handleSignOut = async () => {
    setIsSigningOut(true);
    if (onSignOutClick) {
      onSignOutClick();
      return;
    }

    // Default client-side sign-out
    try {
      if (typeof window !== "undefined") {
        // Clear all Supabase tokens in localStorage
        const keysToRemove: string[] = [];
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key && (key.startsWith("sb-") || key.includes("supabase"))) {
            keysToRemove.push(key);
          }
        }
        keysToRemove.forEach((k) => localStorage.removeItem(k));

        // Clear cookies
        document.cookie.split(";").forEach((c) => {
          const eqPos = c.indexOf("=");
          const name = eqPos > -1 ? c.substring(0, eqPos).trim() : c.trim();
          if (name.startsWith("sb-")) {
            document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;`;
          }
        });

        setResolvedUser(null);
        setAccountMenuOpen(false);
        window.location.href = "/sign-in";
      }
    } catch {
      window.location.href = "/sign-in";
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

  // Variant: Home (Big centered logo and search area, and top corner bar)
  if (variant === "home") {
    return (
      <header className={`w-full bg-white text-ink ${className}`}>
        {/* Top corner bar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 pb-2 flex justify-between items-center">
          <div>
            <a
              href="/plan"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-white bg-gradient-to-r from-navy to-red hover:opacity-95 transition-opacity"
            >
              <Compass className="w-3.5 h-3.5" />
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
                <div className="w-5 h-5 rounded-full bg-navy text-white text-[10px] flex items-center justify-center font-bold">
                  {userInitials}
                </div>
                <span>{resolvedUser?.displayName || "My Profile"}</span>
              </a>
            ) : (
              <a
                href="/sign-in"
                className="pl-3 flex items-center gap-1 hover:text-navy transition-colors"
              >
                <User className="w-3.5 h-3.5 text-navy" />
                <span>Login</span>
              </a>
            )}
          </div>
        </div>

        {/* Big Centered Logo and Search Area */}
        <div className="max-w-3xl mx-auto px-4 py-8 sm:py-12 flex flex-col items-center text-center space-y-6">
          <a href="/" className="relative w-48 h-16 sm:w-60 sm:h-20 flex items-center justify-center">
            <img
              src="/images/logo.png"
              alt="LetGetGo Logo"
              width={240}
              height={80}
              className="max-h-full max-w-full object-contain"
            />
          </a>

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

  // Variant: Inner (Sub-page Header: Logo, Home link, Search, Navigation, and Account Dropdown)
  return (
    <header className={`w-full bg-white border-b border-line sticky top-0 z-40 ${className}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-4">
          {/* Left: Mobile Burger + Logo + Explicit Home Link + Small Search */}
          <div className="flex items-center gap-3 sm:gap-6 flex-1">
            <button
              ref={hamburgerRef}
              type="button"
              aria-label="Open menu"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
              onClick={() => setMobileMenuOpen(true)}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-md text-navy hover:bg-ground md:hidden transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
            >
              <Menu className="w-6 h-6" aria-hidden="true" />
            </button>

            <a href="/" className="relative w-32 h-10 sm:w-40 sm:h-12 shrink-0 flex items-center">
              <img
                src="/images/logo.png"
                alt="LetGetGo Logo"
                width={160}
                height={48}
                className="max-h-full max-w-full object-contain"
              />
            </a>

            {/* Explicit Home Link */}
            <a
              href="/"
              className="hidden lg:inline-flex items-center text-xs font-semibold text-ink hover:text-navy transition-colors px-2.5 py-1.5 rounded-full hover:bg-ground"
            >
              Home
            </a>

            {/* Small Search Pill */}
            {!hideSearch && (
              <form onSubmit={handleSearch} className="hidden sm:flex items-center flex-1 max-w-xs">
                <div className="w-full relative flex items-center rounded-full border border-line bg-ground/50 hover:bg-white hover:border-navy focus-within:border-navy focus-within:bg-white transition-colors">
                  <Search className="w-4 h-4 ml-3 text-muted pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Where to in Kerala?"
                    className="w-full py-1.5 pl-2 pr-3 bg-transparent text-xs sm:text-sm text-ink placeholder:text-muted/60 focus:outline-none"
                  />
                </div>
              </form>
            )}
          </div>

          {/* Right Desktop Actions */}
          <div className="hidden md:flex items-center space-x-2 sm:space-x-3 shrink-0">
            {/* Authenticated Header Items (Hide unbuilt items when logged out) */}
            {isAuthenticated && (
              <>
                <button
                  type="button"
                  onClick={onPostClick}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium text-ink hover:text-navy hover:bg-ground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
                >
                  <Plus className="w-4 h-4 text-navy" />
                  <span>Post</span>
                </button>

                <button
                  type="button"
                  onClick={onAlertClick}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium text-ink hover:text-navy hover:bg-ground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
                >
                  <Bell className="w-4 h-4 text-navy" />
                  <span>Alert</span>
                </button>

                <a
                  href="/bookings"
                  onClick={onTripsClick}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium text-ink hover:text-navy hover:bg-ground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
                >
                  <Heart className="w-4 h-4 text-navy" />
                  <span>Trips</span>
                </a>
              </>
            )}

            {/* Authenticated Account Menu vs Logged-Out Login Button */}
            {isAuthenticated ? (
              <div className="relative">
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
                  <ChevronDown className="w-3.5 h-3.5 text-muted" />
                </button>

                {/* Accessible Account Dropdown */}
                {accountMenuOpen && (
                  <div
                    ref={accountMenuRef}
                    id="account-menu-dropdown"
                    role="menu"
                    aria-orientation="vertical"
                    aria-labelledby="account-menu-button"
                    className="absolute right-0 mt-2 w-56 rounded-2xl bg-white border border-line shadow-lg py-2 z-50 animate-in fade-in-50 zoom-in-95 duration-100"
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
                      <User className="w-4 h-4 text-navy" />
                      <span>My Profile</span>
                    </a>

                    <a
                      href="/bookings"
                      role="menuitem"
                      onClick={() => setAccountMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs text-ink hover:bg-ground hover:text-navy transition-colors"
                    >
                      <CalendarDays className="w-4 h-4 text-navy" />
                      <span>Bookings & Trips</span>
                    </a>

                    <div className="border-t border-line mt-1 pt-1">
                      <button
                        type="button"
                        role="menuitem"
                        disabled={isSigningOut}
                        onClick={handleSignOut}
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs text-red hover:bg-ground transition-colors text-left font-medium"
                      >
                        <LogOut className="w-4 h-4 text-red" />
                        <span>{isSigningOut ? "Signing Out..." : "Sign Out"}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <a href="/sign-in" onClick={onLoginClick}>
                <PillButton variant="gradient" size="sm" className="px-5 py-2 font-semibold">
                  Login
                </PillButton>
              </a>
            )}
          </div>

          {/* Mobile Right Action */}
          <div className="md:hidden flex items-center">
            {isAuthenticated ? (
              <a
                href="/account"
                className="w-8 h-8 rounded-full bg-navy text-white text-xs flex items-center justify-center font-bold"
                aria-label="Go to My Profile"
              >
                {userInitials}
              </a>
            ) : (
              <a href="/sign-in">
                <PillButton variant="gradient" size="sm" className="px-4 py-1.5 text-xs font-semibold">
                  Login
                </PillButton>
              </a>
            )}
          </div>
        </div>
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
          className="fixed inset-0 z-50 flex md:hidden"
        >
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-ink/40 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />

          {/* Drawer Menu Panel */}
          <div className="relative w-4/5 max-w-sm bg-white h-full shadow-2xl p-6 flex flex-col justify-between z-10 overflow-y-auto">
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-line pb-4">
                <a href="/" className="relative w-32 h-10 flex items-center">
                  <img
                    src="/images/logo.png"
                    alt="LetGetGo Logo"
                    className="max-h-full max-w-full object-contain"
                  />
                </a>
                <button
                  type="button"
                  aria-label="Close menu"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    hamburgerRef.current?.focus();
                  }}
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-ink hover:bg-ground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Mobile Navigation Links (Exact 9 Links in Order) */}
              <nav className="flex flex-col space-y-1">
                {/* 1. Home */}
                <a
                  href="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold text-navy hover:bg-ground transition-colors"
                >
                  <span>Home</span>
                </a>
                {/* 2. Flights */}
                <a
                  href="/flights"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-ink hover:bg-ground transition-colors"
                >
                  <span>Flights</span>
                </a>
                {/* 3. Stays */}
                <a
                  href="/stays"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-ink hover:bg-ground transition-colors"
                >
                  <span>Stays</span>
                </a>
                {/* 4. Transfers */}
                <a
                  href="/transfers"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-ink hover:bg-ground transition-colors"
                >
                  <span>Transfers</span>
                </a>
                {/* 5. Packages */}
                <a
                  href="/packages"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-ink hover:bg-ground transition-colors"
                >
                  <span>Packages</span>
                </a>
                {/* 6. Destinations */}
                <a
                  href="/kerala"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-ink hover:bg-ground transition-colors"
                >
                  <span>Destinations</span>
                </a>
                {/* 7. Plan a trip */}
                <a
                  href="/plan"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-ink hover:bg-ground transition-colors"
                >
                  <span>Plan a trip</span>
                </a>
                {/* 8. Trips */}
                <a
                  href="/bookings"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-ink hover:bg-ground transition-colors"
                >
                  <span>Trips</span>
                </a>
                {/* 9. Login (guest) or My Profile (authenticated) */}
                {isAuthenticated ? (
                  <a
                    href="/account"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-semibold text-navy hover:bg-ground transition-colors"
                  >
                    <User className="w-4 h-4 text-navy" />
                    <span>My Profile</span>
                  </a>
                ) : (
                  <a
                    href="/sign-in"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-semibold text-navy hover:bg-ground transition-colors"
                  >
                    <User className="w-4 h-4 text-navy" />
                    <span>Login</span>
                  </a>
                )}
              </nav>
            </div>

            {/* Bottom Actions */}
            <div className="pt-6 border-t border-line space-y-3">
              {isAuthenticated ? (
                <button
                  type="button"
                  disabled={isSigningOut}
                  onClick={handleSignOut}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-full border border-red/30 text-red text-xs font-semibold hover:bg-ground transition-colors"
                >
                  <LogOut className="w-4 h-4 text-red" />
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
