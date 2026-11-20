"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Header,
  Footer,
  PillButton,
  Input,
  ValidationError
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
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between selection:bg-navy selection:text-white w-full overflow-x-hidden font-poppins">
      <Header variant="inner" />

      <main className="w-full flex-1 flex flex-col justify-center items-center px-4 sm:px-6 py-12">
        <div className="bg-white rounded-2xl border border-line p-8 sm:p-10 shadow-xs max-w-md w-full">
          <div className="mb-6 text-center">
            <span className="text-xs uppercase tracking-wider text-muted font-semibold block mb-2">
              Member Sign In
            </span>
            <h1 className="text-2xl font-bold text-navy mb-2">
              Welcome back to LetGetGo
            </h1>
            <p className="text-xs text-ink/75 leading-relaxed">
              Access your verified transfers, private trip spaces, and collaborative Kerala itineraries.
            </p>
          </div>

          <form onSubmit={handleSignIn} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-navy mb-1.5 uppercase tracking-wider">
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
                <label className="block text-xs font-semibold text-navy uppercase tracking-wider">
                  {isOtpMode ? (otpSent ? "Verification Code" : "Magic Link Flow") : "Password"}
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setIsOtpMode(!isOtpMode);
                    setOtpSent(false);
                    setErrorMsg("");
                  }}
                  className="text-xs text-navy hover:underline font-medium"
                >
                  {isOtpMode ? "Use password" : "Magic code"}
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
                <p className="text-xs text-muted py-2">
                  We will send a one-time login link to your inbox. No password needed.
                </p>
              )}

              {errorMsg ? <ValidationError message={errorMsg} /> : null}
            </div>

            <div className="pt-2">
              <PillButton
                type="submit"
                variant="primary"
                size="md"
                isLoading={isLoading}
                className="w-full justify-center shadow-sm font-semibold"
              >
                {isOtpMode && !otpSent ? "Send Magic Sign-In Link" : "Sign In to Account"}
              </PillButton>
            </div>
          </form>

          <div className="my-6 border-t border-line text-center relative">
            <span className="bg-white px-3 text-xs text-muted relative -top-2">
              New to LetGetGo?
            </span>
          </div>

          <div className="text-center">
            <Link
              href="/sign-up"
              className="text-xs font-semibold text-navy hover:underline"
            >
              Create an account with minimal details &rarr;
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
