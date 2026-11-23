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
  User
} from "lucide-react";

export interface HeaderProps {
  variant?: "home" | "inner";
  activePath?: string;
  currency?: string;
  language?: string;
  hideSearch?: boolean;
  onSearchSubmit?: (query: string) => void;
  onPostClick?: () => void;
  onAlertClick?: () => void;
  onTripsClick?: () => void;
  onLoginClick?: () => void;
  className?: string;
}

export function Header({
  variant = "inner",
  currency = "INR",
  language = "EN",
  hideSearch = false,
  onSearchSubmit,
  onPostClick,
  onAlertClick,
  onTripsClick,
  onLoginClick,
  className = ""
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const hamburgerRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  // Keyboard navigation & accessibility for mobile drawer (Escape to close, focus return)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && mobileMenuOpen) {
        setMobileMenuOpen(false);
        hamburgerRef.current?.focus();
      }
    };
    if (mobileMenuOpen) {
      window.addEventListener("keydown", handleKeyDown);
      drawerRef.current?.focus();
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileMenuOpen]);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      onSearchSubmit?.(searchQuery.trim());
    }
  };

  // Variant: Home (No bar, big centred logo and search area, and top-right text row "USD | EN | My Profile")
  if (variant === "home") {
    return (
      <header className={`w-full bg-white text-ink ${className}`}>
        {/* Top-Right Text Row */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 pb-2 flex justify-end">
          <div className="flex items-center space-x-3 text-xs font-medium text-ink/80 divide-x divide-line">
            <button type="button" className="hover:text-navy transition-colors">
              {currency}
            </button>
            <button type="button" className="pl-3 hover:text-navy transition-colors">
              {language}
            </button>
            <a
              href="/account"
              className="pl-3 flex items-center gap-1 hover:text-navy transition-colors"
            >
              <User className="w-3.5 h-3.5 text-navy" />
              <span>My Profile</span>
            </a>
          </div>
        </div>

        {/* Big Centered Logo and Search Area */}
        <div className="max-w-3xl mx-auto px-4 py-8 sm:py-12 flex flex-col items-center text-center space-y-6">
          <div className="relative w-48 h-16 sm:w-60 sm:h-20 flex items-center justify-center">
            {/* Logo placeholder marked with TODO(content) */}
            <img
              src="/images/logo.png"
              alt="LetGetGo Logo"
              width={240}
              height={80}
              className="max-h-full max-w-full object-contain"
            />
          </div>

          {!hideSearch && (
            <form onSubmit={handleSearch} className="w-full max-w-xl relative">
              <div className="relative flex items-center rounded-full border-2 border-line bg-white shadow-sm hover:border-navy focus-within:border-navy transition-colors">
                <span className="pl-5 text-muted pointer-events-none">
                  <Search className="w-5 h-5 text-navy" aria-hidden="true" />
                </span>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Where to?"
                  className="w-full py-3.5 pl-3 pr-28 rounded-full text-sm sm:text-base text-ink placeholder:text-muted/70 focus:outline-none"
                />
                <div className="absolute right-2">
                  <PillButton
                    type="submit"
                    variant="gradient"
                    size="sm"
                    className="px-5 py-2"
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

  // Variant: Inner (Logo, small search pill, Post, Alert, Trips and gradient Login pill)
  return (
    <header className={`w-full bg-white border-b border-line sticky top-0 z-40 ${className}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-4">
          {/* Left: Mobile Burger + Logo + Search Pill */}
          <div className="flex items-center gap-3 sm:gap-6 flex-1">
            <button
              ref={hamburgerRef}
              type="button"
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
              onClick={() => setMobileMenuOpen(true)}
              className="p-2 rounded-md text-navy hover:bg-ground md:hidden transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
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

            {/* Small Search Pill */}
            <form onSubmit={handleSearch} className="hidden sm:flex items-center flex-1 max-w-xs">
              <div className="w-full relative flex items-center rounded-full border border-line bg-ground/50 hover:bg-white hover:border-navy focus-within:border-navy focus-within:bg-white transition-colors">
                <Search className="w-4 h-4 ml-3 text-muted pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Where to?"
                  className="w-full py-1.5 pl-2 pr-3 bg-transparent text-xs sm:text-sm text-ink placeholder:text-muted/60 focus:outline-none"
                />
              </div>
            </form>
          </div>

          {/* Right Desktop Actions: Post, Alert, Trips, Login */}
          <div className="hidden md:flex items-center space-x-2 sm:space-x-3 shrink-0">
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

            <button
              type="button"
              onClick={onTripsClick}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium text-ink hover:text-navy hover:bg-ground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
            >
              <Heart className="w-4 h-4 text-navy" />
              <span>Trips</span>
            </button>

            <a href="/sign-in" onClick={onLoginClick}>
              <PillButton variant="gradient" size="sm" className="px-5 py-2">
                Login
              </PillButton>
            </a>
          </div>

          {/* Mobile Right Action */}
          <div className="md:hidden flex items-center">
            <a href="/sign-in">
              <PillButton variant="gradient" size="sm" className="px-4 py-1.5 text-xs">
                Login
              </PillButton>
            </a>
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
          <div className="relative w-4/5 max-w-sm bg-white h-full shadow-2xl p-6 flex flex-col justify-between z-10">
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-line pb-4">
                <div className="relative w-32 h-10 flex items-center">
                  <img
                    src="/images/logo.png"
                    alt="LetGetGo Logo"
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
                <button
                  type="button"
                  aria-label="Close navigation menu"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 rounded-full text-ink hover:bg-ground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Mobile Search */}
              <form onSubmit={handleSearch} className="relative">
                <Search className="absolute left-3 top-3 w-4 h-4 text-muted" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Where to?"
                  className="w-full py-2.5 pl-9 pr-3 rounded-full border border-line text-sm text-ink focus:outline-none focus:border-navy"
                />
              </form>

              {/* Mobile Navigation Links */}
              <nav className="flex flex-col space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onPostClick?.();
                  }}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-ink hover:bg-ground transition-colors text-left"
                >
                  <Plus className="w-5 h-5 text-navy" />
                  <span>Post</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onAlertClick?.();
                  }}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-ink hover:bg-ground transition-colors text-left"
                >
                  <Bell className="w-5 h-5 text-navy" />
                  <span>Alert</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onTripsClick?.();
                  }}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-ink hover:bg-ground transition-colors text-left"
                >
                  <Heart className="w-5 h-5 text-navy" />
                  <span>Trips</span>
                </button>

                <a
                  href="/account"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-ink hover:bg-ground transition-colors"
                >
                  <User className="w-5 h-5 text-navy" />
                  <span>My Profile</span>
                </a>
              </nav>
            </div>

            {/* Bottom Login / Switcher */}
            <div className="pt-6 border-t border-line space-y-3">
              <a
                href="/sign-in"
                onClick={() => setMobileMenuOpen(false)}
                className="block"
              >
                <PillButton variant="gradient" size="md" className="w-full justify-center">
                  Login
                </PillButton>
              </a>
              <div className="flex justify-center items-center space-x-4 text-xs text-muted pt-2">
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
