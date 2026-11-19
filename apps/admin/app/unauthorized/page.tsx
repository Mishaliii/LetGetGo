import React from "react";
import Link from "next/link";
import { BrandHeader, Button } from "@letgetgo/ui";

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen bg-paper flex flex-col justify-between">
      <BrandHeader
        title="LetGetGo Operations & Fleet"
        subtitle="Security & Role Enforcement Boundary"
      />

      <main className="flex-1 max-w-lg mx-auto w-full px-6 py-20 flex flex-col justify-center items-start">
        <span className="text-xs uppercase tracking-widest text-laterite font-semibold mb-3">
          403 Access Restricted
        </span>
        <h1 className="font-display text-3xl md:text-5xl text-ink font-normal mb-6">
          Operations Role Required
        </h1>
        <p className="font-body text-base text-ink/80 max-w-[60ch] leading-relaxed mb-8">
          Your authenticated account does not have the designated <code className="bg-mist px-1.5 py-0.5 rounded text-sm">ops_admin</code> role required to access catalogue management, booking queues, or transfer pricing.
        </p>

        <div className="flex gap-4">
          <Link href="/login">
            <Button variant="primary" className="bg-laterite hover:bg-laterite/90 text-paper">
              Sign In with Authorized Account
            </Button>
          </Link>
        </div>
      </main>

      <footer className="py-6 px-6 border-t border-mist text-xs text-ink/60 text-center">
        &copy; {new Date().getFullYear()} LetGetGo Kerala. Access violations are audited and logged.
      </footer>
    </div>
  );
}
