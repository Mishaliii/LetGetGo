import React from "react";
import { BrandHeader } from "@letgetgo/ui";

export default function WebHomePage() {
  return (
    <main className="min-h-screen flex flex-col justify-between">
      <BrandHeader
        title="LetGetGo"
        subtitle="Kerala-first travel platform: AI-planned trips, verified transfers, and authentic group journeys."
      />
      <section className="px-6 py-16 max-w-4xl mx-auto flex-1 flex flex-col justify-center items-start">
        <span className="text-xs uppercase tracking-widest text-monsoon font-semibold mb-3">
          Slice 1 Monorepo Baseline
        </span>
        <h2 className="font-display text-3xl md:text-5xl font-normal text-ink mb-6">
          Room to breathe.
        </h2>
        <p className="font-body text-base text-ink/80 max-w-[60ch] leading-relaxed">
          Warm, editorial, Kerala. Like a well-designed travel magazine, not a generic SaaS dashboard.
        </p>
      </section>
      <footer className="py-6 px-6 border-t border-mist text-xs text-ink/60 text-center">
        &copy; {new Date().getFullYear()} LetGetGo. All rights reserved.
      </footer>
    </main>
  );
}
