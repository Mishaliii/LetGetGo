import React from "react";
import { Header, Logo } from "@letgetgo/ui";

export default function AccountLoading() {
  return (
    <div
      className="min-h-screen md:h-screen bg-ground text-ink flex flex-col md:overflow-hidden font-poppins"
      aria-busy="true"
      aria-label="Loading your account"
    >
      <Header variant="inner" />

      <main className="w-full flex-1 min-h-0 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 flex flex-col md:grid md:grid-cols-12 gap-4 sm:gap-6">
        {/* Left Profile Card Skeleton */}
        <aside className="md:col-span-4 lg:col-span-4 bg-white rounded-2xl border border-line p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-full bg-line/70 animate-pulse motion-reduce:animate-none shrink-0" />
              <div className="space-y-2 flex-1 min-w-0">
                <div className="h-3 w-20 rounded bg-line/60 animate-pulse motion-reduce:animate-none" />
                <div className="h-5 w-36 rounded bg-line/80 animate-pulse motion-reduce:animate-none" />
              </div>
            </div>
            <div className="h-3.5 w-48 rounded bg-line/50 animate-pulse motion-reduce:animate-none" />
          </div>

          <div className="pt-3 border-t border-line flex items-center justify-between gap-3">
            <div className="h-3 w-24 rounded bg-line/50 animate-pulse motion-reduce:animate-none" />
            <div className="h-8 w-24 rounded-full bg-line/70 animate-pulse motion-reduce:animate-none" />
          </div>
        </aside>

        {/* Right Tabs + Panel Skeleton */}
        <section className="md:col-span-8 lg:col-span-8 bg-white rounded-2xl border border-line p-4 sm:p-6 flex flex-col min-h-0 flex-1 gap-4">
          <div className="flex items-center gap-2 border-b border-line pb-3">
            {[1, 2, 3, 4].map((idx) => (
              <div
                key={idx}
                className="h-8 w-24 rounded-full bg-line/60 animate-pulse motion-reduce:animate-none shrink-0"
              />
            ))}
          </div>

          <div className="space-y-3 flex-1 overflow-hidden">
            {[1, 2, 3].map((row) => (
              <div
                key={row}
                className="h-16 rounded-xl border border-line bg-ground/60 animate-pulse motion-reduce:animate-none"
              />
            ))}
          </div>
        </section>
      </main>

      <footer className="bg-ground border-t border-line px-4 sm:px-6 py-2.5 text-xs text-muted shrink-0">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <Logo size="xs" href="/" />
          <span>&copy; {new Date().getFullYear()} LetGetGo Kerala</span>
        </div>
      </footer>
    </div>
  );
}
