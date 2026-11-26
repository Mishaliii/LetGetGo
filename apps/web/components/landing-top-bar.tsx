import React from "react";
import Link from "next/link";

export function LandingTopBar() {
  return (
    <div className="w-full bg-white border-b border-line">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between text-xs text-ink/80">
        {/* Left: "Create Trip with AI" gradient pill */}
        <Link
          href="/plan"
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-white font-medium shadow-2xs hover:opacity-95 transition-opacity text-[11px] tracking-wide"
          style={{ background: "var(--gradient-brand)" }}
        >
          <span>Create Trip with AI</span>
        </Link>

        {/* Right: Currency & Profile */}
        <div className="flex items-center gap-4 sm:gap-6 font-medium text-[11px] sm:text-xs">
          <span className="text-slate-600 hover:text-navy cursor-default">EN</span>
          <span className="text-slate-600 hover:text-navy cursor-default font-mono">INR</span>
          <Link
            href="/account"
            className="text-navy hover:text-red transition-colors font-semibold"
          >
            My Profile
          </Link>
        </div>
      </div>
    </div>
  );
}
