"use client";

import React, { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createSupabaseBrowserClient } from "@letgetgo/db";
import { BrandHeader, Button, Input, ValidationError } from "@letgetgo/ui";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectedFrom = searchParams.get("redirectedFrom") || "/admin";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
        // Verify role
        const { data: roleRow, error: roleError } = await supabase
          .from("user_roles")
          .select("role")
          .eq("user_id", data.user.id)
          .in("role", ["ops_admin", "admin", "super_admin"])
          .maybeSingle();

        if (roleError || !roleRow) {
          setError("Access restricted. This account does not possess ops_admin or administrative privileges.");
          await supabase.auth.signOut();
          setLoading(false);
          return;
        }

        router.push(redirectedFrom);
        router.refresh();
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An unexpected authentication error occurred.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleLogin} className="space-y-6">
      {error && <ValidationError message={error} />}

      <div>
        <label className="block text-xs uppercase tracking-wider text-ink/80 font-medium mb-1.5" htmlFor="admin-email">
          Operational Email
        </label>
        <Input
          id="admin-email"
          type="email"
          required
          placeholder="ops@letgetgo.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={loading}
        />
      </div>

      <div>
        <label className="block text-xs uppercase tracking-wider text-ink/80 font-medium mb-1.5" htmlFor="admin-password">
          Password
        </label>
        <Input
          id="admin-password"
          type="password"
          required
          placeholder="••••••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={loading}
        />
      </div>

      <Button
        type="submit"
        variant="primary"
        className="w-full justify-center bg-laterite hover:bg-laterite/90 text-paper"
        disabled={loading}
      >
        {loading ? "Authenticating..." : "Enter Operations Workspace"}
      </Button>

      <p className="text-xs text-ink/60 text-center pt-2">
        Strict role verification enforced. Private trip expenses and personal customer chats are inaccessible.
      </p>
    </form>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen bg-paper flex flex-col justify-between">
      <BrandHeader
        title="LetGetGo Operations & Fleet"
        subtitle="Restricted operational back-office for catalogue curation, fleet dispatch, and trip operations."
      />

      <main className="flex-1 max-w-md mx-auto w-full px-6 py-16 flex flex-col justify-center">
        <div className="mb-8">
          <span className="text-xs uppercase tracking-widest text-monsoon font-semibold mb-2 block">
            Authorized Personnel
          </span>
          <h1 className="font-display text-3xl md:text-4xl text-ink font-normal mb-3">
            Operations Sign In
          </h1>
          <p className="font-body text-sm text-ink/70">
            Sign in with your verified operational or administrator credentials to manage Kerala catalogues, bookings, and fleet pricing.
          </p>
        </div>

        <Suspense fallback={<div className="py-8 text-center text-sm text-ink/60">Loading operational portal...</div>}>
          <LoginForm />
        </Suspense>
      </main>

      <footer className="py-6 px-6 border-t border-mist text-xs text-ink/60 text-center">
        &copy; {new Date().getFullYear()} LetGetGo Kerala. Internal Operations Security Policy.
      </footer>
    </div>
  );
}
