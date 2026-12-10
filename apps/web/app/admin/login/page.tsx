"use client";

import React, { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createSupabaseBrowserClient } from "@letgetgo/db";
import { BrandHeader, Button, Input, ValidationError } from "@letgetgo/ui";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectedFrom = searchParams.get("redirectedFrom") || "/admin";
  const urlError = searchParams.get("error");
  const initialError =
    urlError === "wrong_role"
      ? "Your account does not have admin or editor access. Sign in with an admin account."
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
        const { data: adminRole, error: roleError } = await supabase.rpc("get_my_admin_role");

        if (!roleError && (adminRole === "admin" || adminRole === "editor")) {
          const safeDestination =
            redirectedFrom.startsWith("/supplier") ||
            (adminRole === "editor" && redirectedFrom.startsWith("/admin/users"))
              ? "/admin"
              : redirectedFrom;

          router.push(safeDestination);
          router.refresh();
          return;
        }

        const roleRes = await fetch("/api/auth/portal-role", { cache: "no-store" });
        const roleJson = roleRes.ok
          ? ((await roleRes.json()) as { role?: string | null })
          : { role: null };

        if (roleJson.role === "supplier") {
          const safeDestination = redirectedFrom.startsWith("/supplier")
            ? redirectedFrom
            : "/supplier";
          router.push(safeDestination);
          router.refresh();
          return;
        }

        await supabase.auth.signOut();
        setError("Your account does not have admin or editor access. Sign in with an admin account.");
        setLoading(false);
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
        className="w-full justify-center bg-navy hover:bg-navy/90 text-white"
        disabled={loading}
      >
        {loading ? "Authenticating..." : "Sign in to Admin"}
      </Button>

      <p className="text-xs text-muted text-center pt-2">
        Role-based access enforced. Authorized administrators, editors, and suppliers only.
      </p>
    </form>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen bg-ground flex flex-col justify-between">
      <BrandHeader
        title="LetGetGo Admin"
        subtitle="Internal workspace for Kerala destinations, content, transfers, and user administration."
      />

      <main className="flex-1 max-w-md mx-auto w-full px-6 py-16 flex flex-col justify-center">
        <div className="bg-white border border-line rounded-xl p-6 sm:p-8">
          <div className="mb-6">
            <span className="text-xs uppercase tracking-widest text-mid-blue font-semibold mb-2 block">
              Internal Portal
            </span>
            <h1 className="font-display text-2xl sm:text-3xl text-navy font-semibold mb-2">
              Admin Sign In
            </h1>
            <p className="font-body text-sm text-muted">
              Sign in with your Supabase email and password. Authorized admins and editors only.
            </p>
          </div>

          <Suspense fallback={<div className="py-8 text-center text-sm text-muted">Loading portal...</div>}>
            <LoginForm />
          </Suspense>
        </div>
      </main>

      <footer className="py-6 px-6 border-t border-line bg-white text-xs text-muted text-center">
        &copy; {new Date().getFullYear()} LetGetGo Kerala. Internal Admin Portal.
      </footer>
    </div>
  );
}
