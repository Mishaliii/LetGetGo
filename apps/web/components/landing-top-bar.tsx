"use client";

import React, { useState, useEffect, useRef, useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Menu, X, User, LogOut } from "lucide-react";

interface UserProfile {
  email: string;
  name: string;
}

function getAuthSnapshot(): string | null {
  if (typeof window === "undefined") return null;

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
            return JSON.stringify({
              email: authUser.email,
              name: authUser.user_metadata?.display_name || authUser.email.split("@")[0]
            });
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
            return JSON.stringify({
              email: authUser.email,
              name: authUser.user_metadata?.display_name || authUser.email.split("@")[0]
            });
          }
        }
      }
    }
  } catch {
    // Fallback if parsing fails
  }

  return null;
}

function subscribeToAuth(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

export function LandingTopBar() {
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const authSnapshot = useSyncExternalStore(subscribeToAuth, getAuthSnapshot, () => null);
  const userProfile: UserProfile | null = authSnapshot ? JSON.parse(authSnapshot) : null;
  const isAuthenticated = Boolean(userProfile?.email);
  const displayName = userProfile?.name || "My Profile";
  const userInitials = (userProfile?.name?.slice(0, 2) || "ME").toUpperCase();

  const hamburgerRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  // Body scroll lock
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileMenuOpen]);

  // Keyboard accessibility: Escape to close, Tab to trap focus
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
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
  }, [mobileMenuOpen]);

  const handleSignOut = () => {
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

        setMobileMenuOpen(false);
        router.push("/sign-in");
      }
    } catch {
      router.push("/sign-in");
    }
  };

  return (
    <div className="w-full bg-white border-b border-line">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between text-xs text-ink/80">
        {/* Left: Mobile Hamburger (<md) & "Create Trip with AI" Gradient Pill */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            ref={hamburgerRef}
            type="button"
            aria-label="Open menu"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMobileMenuOpen(true)}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-md text-navy hover:bg-ground md:hidden transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy cursor-pointer"
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>

          <Link
            href="/plan"
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-white font-medium shadow-2xs hover:opacity-95 transition-opacity text-[11px] tracking-wide"
            style={{ background: "var(--gradient-brand)" }}
          >
            <span>Create Trip with AI</span>
          </Link>
        </div>

        {/* Right: Currency & Profile / Login */}
        <div className="flex items-center gap-4 sm:gap-6 font-medium text-[11px] sm:text-xs">
          <span className="text-muted hover:text-navy cursor-default hidden sm:inline">EN</span>
          <span className="text-muted hover:text-navy cursor-default font-mono hidden sm:inline">INR</span>
          {isAuthenticated ? (
            <Link
              href="/account"
              className="text-navy hover:text-red transition-colors font-semibold flex items-center gap-1.5"
            >
              <div className="w-5 h-5 rounded-full bg-navy text-white text-[10px] flex items-center justify-center font-bold">
                {userInitials}
              </div>
              <span className="hidden sm:inline">{displayName}</span>
            </Link>
          ) : (
            <Link
              href="/sign-in"
              className="text-navy hover:text-red transition-colors font-semibold flex items-center gap-1"
            >
              <User className="w-3.5 h-3.5 text-navy" />
              <span>Login</span>
            </Link>
          )}
        </div>
      </div>

      {/* Accessible Mobile Navigation Drawer */}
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
            onClick={() => {
              setMobileMenuOpen(false);
              hamburgerRef.current?.focus();
            }}
            aria-hidden="true"
          />

          {/* Drawer Menu Panel */}
          <div className="relative w-4/5 max-w-sm bg-white h-full shadow-2xl p-6 flex flex-col justify-between z-10 overflow-y-auto">
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-line pb-4">
                <Link
                  href="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="relative w-32 h-10 flex items-center"
                >
                  <Image
                    src="/images/logo.png"
                    alt="LetGetGo Logo"
                    width={128}
                    height={40}
                    className="max-h-full max-w-full object-contain"
                  />
                </Link>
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
                <Link
                  href="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold text-navy hover:bg-ground transition-colors"
                >
                  <span>Home</span>
                </Link>
                {/* 2. Flights */}
                <Link
                  href="/flights"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-ink hover:bg-ground transition-colors"
                >
                  <span>Flights</span>
                </Link>
                {/* 3. Stays */}
                <Link
                  href="/stays"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-ink hover:bg-ground transition-colors"
                >
                  <span>Stays</span>
                </Link>
                {/* 4. Transfers */}
                <Link
                  href="/transfers"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-ink hover:bg-ground transition-colors"
                >
                  <span>Transfers</span>
                </Link>
                {/* 5. Packages */}
                <Link
                  href="/packages"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-ink hover:bg-ground transition-colors"
                >
                  <span>Packages</span>
                </Link>
                {/* 6. Destinations */}
                <Link
                  href="/kerala"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-ink hover:bg-ground transition-colors"
                >
                  <span>Destinations</span>
                </Link>
                {/* 7. Plan a trip */}
                <Link
                  href="/plan"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-ink hover:bg-ground transition-colors"
                >
                  <span>Plan a trip</span>
                </Link>
                {/* 8. Trips */}
                <Link
                  href="/bookings"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-ink hover:bg-ground transition-colors"
                >
                  <span>Trips</span>
                </Link>
                {/* 9. Login (guest) or My Profile (authenticated) */}
                {isAuthenticated ? (
                  <Link
                    href="/account"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-semibold text-navy hover:bg-ground transition-colors"
                  >
                    <User className="w-4 h-4 text-navy" />
                    <span>My Profile</span>
                  </Link>
                ) : (
                  <Link
                    href="/sign-in"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-semibold text-navy hover:bg-ground transition-colors"
                  >
                    <User className="w-4 h-4 text-navy" />
                    <span>Login</span>
                  </Link>
                )}
              </nav>
            </div>

            {/* Bottom Actions */}
            <div className="pt-6 border-t border-line space-y-3">
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-full border border-red/30 text-red text-xs font-semibold hover:bg-ground transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4 text-red" />
                  <span>Sign Out</span>
                </button>
              ) : null}
              <div className="flex justify-center items-center space-x-4 text-xs text-muted pt-1">
                <span>INR</span>
                <span>•</span>
                <span>EN</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
