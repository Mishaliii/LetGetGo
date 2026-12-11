"use client";

import React, { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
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
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialError);

  const [forgotMode, setForgotMode] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotNotice, setForgotNotice] = useState<string | null>(null);

  useEffect(() => {
    const id = setTimeout(() => {
      setEmail("");
      setPassword("");
    }, 0);
    return () => clearTimeout(id);
  }, []);

  async function handleLogin() {
    setError(null);
    if (!email.trim() || !password) {
      setError("Enter both supplier email and password.");
      return;
    }
    setLoading(true);

    try {
      const supabase = createSupabaseBrowserClient();
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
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

  async function handleForgotPassword() {
    setForgotNotice(null);
    const targetEmail = forgotEmail.trim();
    if (!targetEmail) {
      setForgotNotice("If the email exists, a link was sent.");
      return;
    }
    setForgotLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.resetPasswordForEmail(targetEmail, {
        redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`
      });
    } catch {
      // Always show neutral message
    } finally {
      setForgotLoading(false);
      setForgotNotice("If the email exists, a link was sent.");
    }
  }

  if (forgotMode) {
    return (
      <div role="group" aria-label="Reset supplier password" className="space-y-5">
        {forgotNotice && (
          <div role="status" className="border border-line bg-ground p-3.5 text-xs text-navy">
            {forgotNotice}
          </div>
        )}

        <div>
          <label
            className="block text-xs uppercase tracking-wider text-ink/80 font-medium mb-1.5"
            htmlFor="supplier-reset-email"
          >
            Supplier Email
          </label>
          <Input
            id="supplier-reset-email"
            name="supplier-reset-op-id"
            type="email"
            autoComplete="off"
            placeholder="partner@example.com"
            value={forgotEmail}
            onChange={(e) => setForgotEmail(e.target.value)}
            disabled={forgotLoading}
          />
        </div>

        <Button
          type="button"
          variant="primary"
          className="w-full justify-center bg-navy hover:bg-navy/90 text-white"
          disabled={forgotLoading}
          onClick={handleForgotPassword}
        >
          {forgotLoading ? "Sending reset link..." : "Send password reset link"}
        </Button>

        <button
          type="button"
          onClick={() => {
            setForgotMode(false);
            setForgotNotice(null);
          }}
          className="w-full text-center text-xs text-navy font-medium hover:underline"
        >
          Back to Supplier Sign In
        </button>
      </div>
    );
  }

  return (
    <div
      role="group"
      aria-label="Supplier credentials"
      className="space-y-5"
      onKeyDown={(e) => {
        if (e.key === "Enter" && !loading) {
          e.preventDefault();
          void handleLogin();
        }
      }}
    >
      {error && <ValidationError message={error} />}

      <div>
        <label className="block text-xs uppercase tracking-wider text-ink/80 font-medium mb-1.5" htmlFor="supplier-email">
          Supplier Email
        </label>
        <Input
          id="supplier-email"
          name="supplier-op-id"
          type="email"
          autoComplete="off"
          placeholder="partner@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={loading}
        />
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="block text-xs uppercase tracking-wider text-ink/80 font-medium" htmlFor="supplier-password">
            Password
          </label>
          <button
            type="button"
            onClick={() => {
              setForgotEmail(email);
              setForgotMode(true);
            }}
            className="text-xs text-navy hover:underline font-medium"
          >
            Forgot password?
          </button>
        </div>
        <div className="relative">
          <Input
            id="supplier-password"
            name="supplier-secret-key"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="••••••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
            className="pr-10"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-ink p-1"
          >
            {showPassword ? (
              <EyeOff className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Eye className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <Button
        type="button"
        variant="primary"
        className="w-full justify-center bg-navy hover:bg-navy/90 text-white"
        disabled={loading}
        onClick={handleLogin}
      >
        {loading ? "Authenticating..." : "Sign in to Supplier Portal"}
      </Button>

      <div className="pt-3 border-t border-line flex flex-wrap items-center justify-between gap-2 text-xs">
        <Link href="/" className="text-muted hover:text-navy hover:underline">
          Back to website
        </Link>
        <Link href="/sign-in" className="text-muted hover:text-navy hover:underline">
          Sign in as a traveller
        </Link>
        <Link href="/admin/login" className="text-navy font-medium hover:underline">
          Admin login
        </Link>
      </div>
    </div>
  );
}

export default function SupplierLoginPage() {
  return (
    <div className="min-h-screen bg-ground flex flex-col justify-between">
      <BrandHeader
        title="LetGetGo Supplier"
        subtitle="Partner workspace for Kerala stays, tours, locations, and inventory."
      />

      <main className="flex-1 max-w-lg mx-auto w-full px-6 py-16 flex flex-col justify-center">
        <div className="bg-white border border-line p-8 sm:p-10 shadow-xs">
          <div className="mb-8 flex items-start justify-between gap-3">
            <div>
              <span className="text-xs uppercase tracking-wider text-navy font-semibold block mb-1">
                Partner Portal
              </span>
              <h1 className="font-display text-2xl font-bold text-navy">
                Supplier Sign In
              </h1>
              <p className="text-xs text-muted mt-1">
                Sign in with your assigned supplier credentials.
              </p>
            </div>
            <Link
              href="/supplier/apply"
              className="shrink-0 inline-flex items-center px-3 py-1.5 border border-navy bg-white text-xs font-semibold text-navy hover:bg-ground"
            >
              Sign up as a supplier
            </Link>
          </div>

          <Suspense fallback={<div className="text-sm text-muted py-4">Loading supplier portal...</div>}>
            <SupplierLoginForm />
          </Suspense>
        </div>
      </main>

      <footer className="py-6 text-center text-xs text-muted border-t border-line bg-white">
        &copy; {new Date().getFullYear()} LetGetGo Kerala. Supplier Portal.
      </footer>
    </div>
  );
}
