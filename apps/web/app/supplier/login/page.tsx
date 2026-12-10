"use client";

import React, { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createSupabaseBrowserClient } from "@letgetgo/db";
import { BrandHeader, Button, Input, ValidationError } from "@letgetgo/ui";

function SupplierLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectedFrom = searchParams.get("redirectedFrom") || "/supplier";
  const urlError = searchParams.get("error");
  const initialError =
    urlError === "pending"
      ? "Your request is pending."
      : urlError === "wrong_role"
        ? "Only active supplier accounts may sign in to the Supplier Portal."
        : null;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialError);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const supabase = createSupabaseBrowserClient();
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (signInError) {
        setError(signInError.message);
        setLoading(false);
        return;
      }

      if (data.user) {
        const roleRes = await fetch("/api/auth/portal-role", { cache: "no-store" });
        const roleJson = roleRes.ok
          ? ((await roleRes.json()) as { role?: string | null; pendingApplication?: boolean })
          : { role: null, pendingApplication: false };

        if (roleJson.role === "supplier") {
          const safeDestination = redirectedFrom.startsWith("/supplier")
            ? redirectedFrom
            : "/supplier";
          router.push(safeDestination);
          router.refresh();
          return;
        }

        await supabase.auth.signOut();
        setError(
          roleJson.pendingApplication
            ? "Your request is pending."
            : "Only active supplier accounts may sign in to the Supplier Portal."
        );
        setLoading(false);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An unexpected authentication error occurred.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleLogin} className="space-y-5">
      {error && <ValidationError message={error} />}

      <div>
        <label className="block text-xs uppercase tracking-wider text-ink/80 font-medium mb-1.5" htmlFor="supplier-email">
          Supplier Email
        </label>
        <Input
          id="supplier-email"
          type="email"
          required
          autoComplete="email"
          placeholder="partner@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={loading}
        />
      </div>

      <div>
        <label className="block text-xs uppercase tracking-wider text-ink/80 font-medium mb-1.5" htmlFor="supplier-password">
          Password
        </label>
        <Input
          id="supplier-password"
          type="password"
          required
          autoComplete="current-password"
          placeholder="••••••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={loading}
        />
      </div>

      <Button
        type="submit"
        variant="primary"
        className="w-full justify-center bg-navy hover:bg-navy/90 text-white"
        disabled={loading}
      >
        {loading ? "Authenticating..." : "Sign in to Supplier Portal"}
      </Button>
    </form>
  );
}

export default function SupplierLoginPage() {
  return (
    <div className="min-h-screen bg-ground flex flex-col justify-between">
      <BrandHeader
        title="LetGetGo Supplier"
        subtitle="Partner workspace for Kerala stays, tours, locations, and inventory."
      />

      <main className="flex-1 max-w-md mx-auto w-full px-6 py-16 flex flex-col justify-center">
        <div className="bg-white border border-line p-6 sm:p-8">
          <div className="mb-6">
            <span className="text-xs uppercase tracking-widest text-mid-blue font-semibold mb-2 block">
              Partner Portal
            </span>
            <h1 className="font-display text-2xl sm:text-3xl text-navy font-semibold mb-2">
              Supplier Sign In
            </h1>
            <p className="font-body text-sm text-muted">
              Sign in with your assigned supplier credentials. Separate from internal admin accounts.
            </p>
          </div>

          <Suspense fallback={<div className="py-8 text-center text-sm text-muted">Loading portal...</div>}>
            <SupplierLoginForm />
          </Suspense>
        </div>
      </main>

      <footer className="py-6 px-6 border-t border-line bg-white text-xs text-muted text-center">
        &copy; {new Date().getFullYear()} LetGetGo Kerala. Supplier Portal.
      </footer>
    </div>
  );
}
