import React from "react";
import { BrandHeader } from "@letgetgo/ui";

export default function AdminHomePage() {
  return (
    <main className="min-h-screen flex flex-col justify-between">
      <BrandHeader
        title="LetGetGo Operations & Supplier Portal"
        subtitle="Unified back-office for admin verification, fleet transfers, stays, and supplier partners."
      />
      <section className="px-6 py-16 max-w-4xl mx-auto flex-1 flex flex-col justify-center items-start">
        <span className="text-xs uppercase tracking-widest text-monsoon font-semibold mb-3">
          Slice 1 Admin Baseline
        </span>
        <h2 className="font-display text-3xl md:text-5xl font-normal text-ink mb-6">
          Operations & Supplier Workspace
        </h2>
        <p className="font-body text-base text-ink/80 max-w-[60ch] leading-relaxed">
          Admin verification, verified transfer tracking, supplier room inventory, and financial reconciliation.
        </p>
      </section>
      <footer className="py-6 px-6 border-t border-mist text-xs text-ink/60 text-center">
        &copy; {new Date().getFullYear()} LetGetGo Admin. All rights reserved.
      </footer>
    </main>
  );
}
