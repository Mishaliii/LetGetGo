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

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isOtpMode, setIsOtpMode] = useState(false);
  const [otpSent, setOtpSent] = useState(false);

  const supabase = createSupabaseBrowserClient();

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setIsLoading(true);

    try {
      if (isOtpMode) {
        if (!otpSent) {
          const { error } = await supabase.auth.signInWithOtp({
            email,
            options: { emailRedirectTo: `${window.location.origin}/auth/callback` }
          });
          if (error) throw error;
          setOtpSent(true);
        } else {
          // Token OTP verification
          const { error } = await supabase.auth.verifyOtp({
            email,
            token: password,
            type: "email"
          });
          if (error) throw error;
          router.push("/account");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password
        });
        if (error) throw error;
        router.push("/account");
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Authentication failed. Please verify credentials.";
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
                Member Sign In
              </span>
              <span className="text-mist">/</span>
              <span className="font-malayalam text-xs text-ink/60">
                സ്വാഗതം
              </span>
            </div>

            <h1 className="font-display text-fluid-2xl md:text-fluid-3xl font-normal text-ink leading-tight mb-3">
              Welcome back to Kerala.
            </h1>

            <p className="font-body text-fluid-sm text-ink/75 leading-relaxed max-w-[50ch]">
              Access your verified transfers, private trip spaces, and collaborative Kerala itineraries.
            </p>
          </div>

          <form onSubmit={handleSignIn} className="space-y-5">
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
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-xs font-medium text-ink/80 uppercase tracking-wider">
                  {isOtpMode ? (otpSent ? "Verification Code" : "Magic Link Flow") : "Password"}
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setIsOtpMode(!isOtpMode);
                    setOtpSent(false);
                    setErrorMsg("");
                  }}
                  className="text-xs text-monsoon hover:underline font-body"
                >
                  {isOtpMode ? "Use password instead" : "Sign in via magic code"}
                </button>
              </div>

              {(!isOtpMode || otpSent) ? (
                <Input
                  type={isOtpMode ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isOtpMode ? "Enter 6-digit code" : "••••••••"}
                  hasError={Boolean(errorMsg)}
                />
              ) : (
                <p className="text-xs text-ink/60 font-body py-2">
                  We will send a one-time login link to your inbox. No password needed.
                </p>
              )}

              {errorMsg ? <ValidationError message={errorMsg} /> : null}
            </div>

            {/* The single primary action on this screen — Laterite #B8371F */}
            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                isLoading={isLoading}
                className="w-full"
              >
                {isOtpMode && !otpSent ? "Send Magic Sign-In Link" : "Sign In to Account"}
              </Button>
            </div>
          </form>

          <HairlineDivider label="New to LetGetGo?" />

          <div className="text-center">
            <Link
              href="/sign-up"
              className="font-body text-sm text-ink/80 hover:text-monsoon underline underline-offset-4"
            >
              Create an account with minimal details
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
