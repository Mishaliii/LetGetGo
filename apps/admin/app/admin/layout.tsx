import React from "react";
import Link from "next/link";
import { requireOpsAdmin } from "../../lib/auth";

export default async function AdminLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const admin = await requireOpsAdmin();

  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col">
      {/* Functional Dense Top Bar */}
      <header className="border-b border-mist bg-paper/95 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/admin" className="flex items-center gap-2 group">
              <span className="font-display text-xl text-ink font-semibold tracking-tight">
                LetGetGo
              </span>
              <span className="text-[10px] uppercase tracking-widest font-semibold px-2 py-0.5 bg-monsoon text-paper rounded">
                Ops
              </span>
            </Link>

            <nav className="flex items-center gap-1 sm:gap-2 text-sm font-medium">
              <Link
                href="/admin"
                className="px-3 py-1.5 rounded hover:bg-mist/50 transition-colors text-ink/80 hover:text-ink"
              >
                Queue & Operations
              </Link>
              <Link
                href="/admin/catalogue"
                className="px-3 py-1.5 rounded hover:bg-mist/50 transition-colors text-ink/80 hover:text-ink"
              >
                Catalogue Management
              </Link>
              <Link
                href="/admin/transfers"
                className="px-3 py-1.5 rounded hover:bg-mist/50 transition-colors text-ink/80 hover:text-ink"
              >
                Routes & Prices
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <span className="text-ink/60 hidden sm:inline">
              {admin.email} <span className="text-monsoon font-semibold">({admin.role})</span>
            </span>
            <form action="/login" method="GET">
              <button
                type="submit"
                className="px-3 py-1 border border-mist hover:border-ink/40 rounded transition-colors text-ink/80"
              >
                Sign Out
              </button>
            </form>
          </div>
        </div>
      </header>

      {/* Main Dense Operational Content */}
      <div className="flex-1 max-w-7xl mx-auto w-full px-6 py-8">
        {children}
      </div>

      <footer className="border-t border-mist py-4 px-6 text-xs text-ink/50 text-center">
        LetGetGo Kerala &bull; Operations & Supplier Back-Office &bull; Strict RLS & Data Protection Enforced
      </footer>
    </div>
  );
}
