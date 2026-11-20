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
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between selection:bg-navy selection:text-white w-full overflow-x-hidden font-poppins">
      <Header variant="inner" />

      <main className="w-full flex-1 flex flex-col justify-center items-center px-4 sm:px-6 py-12">
        <div className="bg-white rounded-2xl border border-line p-8 sm:p-10 shadow-xs max-w-md w-full">
          <div className="mb-6 text-center">
            <span className="text-xs uppercase tracking-wider text-muted font-semibold block mb-2">
              Quick Registration
            </span>
            <h1 className="text-2xl font-bold text-navy mb-2">
              Start your journey with LetGetGo
            </h1>
            <p className="text-xs text-ink/75 leading-relaxed">
              Create your account in seconds. Minimal details required—no endless forms.
            </p>
          </div>

          {isSuccess ? (
            <div className="bg-ground border border-line p-6 rounded-xl my-4 text-center">
              <h3 className="text-lg font-bold text-navy mb-2">Check your email</h3>
              <p className="text-xs text-ink/80 leading-relaxed mb-4">
                We sent a confirmation link to <span className="font-semibold">{email}</span>. Click the link to complete registration.
              </p>
              <Link href="/sign-in" className="text-xs text-red font-semibold hover:underline">
                Return to Sign In
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSignUp} className="space-y-4">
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
                <label className="block text-xs font-semibold text-navy mb-1.5 uppercase tracking-wider">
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
                <label className="block text-xs font-semibold text-navy mb-1.5 uppercase tracking-wider">
                  Display Name (Optional)
                </label>
                <Input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="How should we address you?"
                />
              </div>

              {errorMsg ? <ValidationError message={errorMsg} /> : null}

              <p className="text-[11px] text-muted leading-relaxed pt-1">
                By creating an account, you consent to essential travel booking notifications in compliance with the Digital Personal Data Protection (DPDP) Act.
              </p>

              <div className="pt-2">
                <PillButton
                  type="submit"
                  variant="primary"
                  size="md"
                  isLoading={isLoading}
                  className="w-full justify-center shadow-sm font-semibold"
                >
                  Create Member Account
                </PillButton>
              </div>
            </form>
          )}

          <div className="my-6 border-t border-line text-center relative">
            <span className="bg-white px-3 text-xs text-muted relative -top-2">
              Already registered?
            </span>
          </div>

          <div className="text-center">
            <Link
              href="/sign-in"
              className="text-xs font-semibold text-navy hover:underline"
            >
              Sign in with existing credentials &rarr;
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
