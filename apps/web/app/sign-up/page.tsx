"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Navigation,
  Footer,
  Button,
  Input,
  ValidationError,
  HairlineDivider
} from "@letgetgo/ui";
import { createSupabaseBrowserClient } from "@letgetgo/db";

export default function SignUpPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const supabase = createSupabaseBrowserClient();

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setIsLoading(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            display_name: displayName.trim() || null
          },
          emailRedirectTo: `${window.location.origin}/auth/callback`
        }
      });

      if (error) throw error;

      if (data.session) {
        router.push("/account");
      } else {
        setIsSuccess(true);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to create account. Please verify details.";
      setErrorMsg(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col justify-between selection:bg-mist selection:text-ink w-full overflow-x-hidden">
      <Navigation brandName="LetGetGo" />

      <main className="w-full flex-1 flex flex-col justify-center px-4 sm:px-6 md:px-12 py-[var(--section-padding-mobile)] md:py-[var(--section-padding-desktop)]">
        <div className="max-w-xl mx-auto w-full">
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-[11px] sm:text-xs uppercase tracking-wider text-monsoon font-semibold">
                Quick Registration
              </span>
              <span className="text-mist">/</span>
              <span className="font-malayalam text-xs text-ink/60">
                തുടങ്ങാം
              </span>
            </div>

            <h1 className="font-display text-fluid-2xl md:text-fluid-3xl font-normal text-ink leading-tight mb-3">
              Start your journey with LetGetGo.
            </h1>

            <p className="font-body text-fluid-sm text-ink/75 leading-relaxed max-w-[50ch]">
              Create your account in seconds. Minimal details required—no endless forms or unnecessary questions.
            </p>
          </div>

          {isSuccess ? (
            <div className="bg-mist/30 border border-mist p-6 rounded-sm my-6 text-center">
              <h3 className="font-display text-xl text-monsoon mb-2">Check your email</h3>
              <p className="font-body text-sm text-ink/80 leading-relaxed mb-4">
                We sent a confirmation link to <span className="font-semibold">{email}</span>. Click the link to complete registration.
              </p>
              <Link href="/sign-in" className="text-xs text-monsoon font-semibold hover:underline">
                Return to Sign In
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSignUp} className="space-y-5">
              <div>
                <label className="block text-xs font-medium text-ink/80 mb-1.5 uppercase tracking-wider">
                  Email Address
                </label>
                <Input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  hasError={Boolean(errorMsg)}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-ink/80 mb-1.5 uppercase tracking-wider">
                  Password (8+ characters)
                </label>
                <Input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  hasError={Boolean(errorMsg)}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-ink/80 mb-1.5 uppercase tracking-wider">
                  Display Name (Optional)
                </label>
                <Input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="How should your travel group address you?"
                />
              </div>

              {errorMsg ? <ValidationError message={errorMsg} /> : null}

              <p className="text-[11px] text-ink/60 font-body leading-relaxed pt-1">
                By creating an account, you consent to essential travel booking notifications in compliance with the Digital Personal Data Protection (DPDP) Act.
              </p>

              {/* The single primary action on this screen — Laterite #B8371F */}
              <div className="pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  isLoading={isLoading}
                  className="w-full"
                >
                  Create Member Account
                </Button>
              </div>
            </form>
          )}

          <HairlineDivider label="Already registered?" />

          <div className="text-center">
            <Link
              href="/sign-in"
              className="font-body text-sm text-ink/80 hover:text-monsoon underline underline-offset-4"
            >
              Sign in with existing credentials
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
