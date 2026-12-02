"use client";

import React, { useState, useEffect, useCallback, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Header,
  Footer,
  PillButton,
  Input,
  ValidationError
} from "@letgetgo/ui";
import { createSupabaseBrowserClient } from "@letgetgo/db";
import { getSiteUrl, normalizeEmail, mapAuthError, sanitizeRedirectUrl } from "../../../lib/auth-utils";
import { CheckCircle2, AlertCircle, ArrowRight } from "lucide-react";

type ConfirmState = "verifying" | "confirmed" | "error";

function AuthConfirmedContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createSupabaseBrowserClient();

  const initialStatus = searchParams?.get("status");
  const initialEmail = normalizeEmail(searchParams?.get("email") || "");
  const initialReason = searchParams?.get("reason") || "";
  const nextTarget = sanitizeRedirectUrl(searchParams?.get("next"), "/account");

  const [state, setState] = useState<ConfirmState>(
    initialStatus === "error" ? "error" : "verifying"
  );
  const [hasSession, setHasSession] = useState<boolean>(false);
  const [resolvedEmail, setResolvedEmail] = useState<string>(initialEmail);
  const [errorReason, setErrorReason] = useState<string>(
    initialReason || "This confirmation link has expired or has already been used."
  );
  const [countdownSeconds, setCountdownSeconds] = useState<number>(3);

  // Resend state on error screen
  const [resendEmail, setResendEmail] = useState<string>(initialEmail);
  const [isResending, setIsResending] = useState<boolean>(false);
  const [resendCooldown, setResendCooldown] = useState<number>(0);
  const [resendMessage, setResendMessage] = useState<string>("");
  const [resendError, setResendError] = useState<string>("");

  const getDestinationUrl = useCallback(
    (activeSession: boolean, email: string) => {
      if (activeSession) {
        return nextTarget;
      }
      const query = new URLSearchParams({ verified: "true" });
      if (email) {
        query.set("email", email);
      }
      return `/sign-in?${query.toString()}`;
    },
    [nextTarget]
  );

  useEffect(() => {
    let cancelled = false;

    async function verifyOrCheckSession() {
      const search = typeof window !== "undefined" ? window.location.search : "";
      const hash = typeof window !== "undefined" ? window.location.hash : "";
      const queryParams = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
      const hashParams = new URLSearchParams(hash.startsWith("#") ? hash.slice(1) : hash);

      const urlError =
        queryParams.get("error_description") ||
        hashParams.get("error_description") ||
        queryParams.get("error") ||
        hashParams.get("error");

      if (urlError || initialStatus === "error") {
        if (!cancelled) {
          setErrorReason(
            urlError || initialReason || "This confirmation link has expired or has already been used."
          );
          setState("error");
        }
        return;
      }

      const code = queryParams.get("code");
      const tokenHash = queryParams.get("token_hash");
      const otpType = (queryParams.get("type") || "signup") as "signup" | "email";
      const accessToken = hashParams.get("access_token");
      const refreshToken = hashParams.get("refresh_token") || "";

      if (code) {
        const { data, error } = await supabase.auth.exchangeCodeForSession(code);
        if (error) {
          if (!cancelled) {
            setErrorReason(mapAuthError(error).message);
            setState("error");
          }
          return;
        }
        if (typeof window !== "undefined") {
          window.history.replaceState({}, "", "/auth/confirmed?status=verified");
        }
        if (!cancelled) {
          setResolvedEmail(normalizeEmail(data.user?.email || initialEmail));
          setHasSession(Boolean(data.session));
          setState("confirmed");
        }
        return;
      }

      if (tokenHash) {
        const { data, error } = await supabase.auth.verifyOtp({
          token_hash: tokenHash,
          type: otpType
        });
        if (error) {
          if (!cancelled) {
            setErrorReason(mapAuthError(error).message);
            setState("error");
          }
          return;
        }
        if (typeof window !== "undefined") {
          window.history.replaceState({}, "", "/auth/confirmed?status=verified");
        }
        if (!cancelled) {
          setResolvedEmail(normalizeEmail(data.user?.email || initialEmail));
          setHasSession(Boolean(data.session));
          setState("confirmed");
        }
        return;
      }

      if (accessToken && refreshToken) {
        const { data, error } = await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken
        });
        if (error) {
          if (!cancelled) {
            setErrorReason(mapAuthError(error).message);
            setState("error");
          }
          return;
        }
        if (typeof window !== "undefined") {
          window.history.replaceState({}, "", "/auth/confirmed?status=verified");
        }
        if (!cancelled) {
          setResolvedEmail(normalizeEmail(data.user?.email || initialEmail));
          setHasSession(Boolean(data.session));
          setState("confirmed");
        }
        return;
      }

      const {
        data: { session }
      } = await supabase.auth.getSession();

      if (initialStatus === "verified" || session) {
        if (!cancelled) {
          const email = normalizeEmail(session?.user?.email || initialEmail);
          setResolvedEmail(email);
          setHasSession(Boolean(session));
          setState("confirmed");
        }
        return;
      }

      if (!cancelled) {
        setState("error");
      }
    }

    verifyOrCheckSession();

    return () => {
      cancelled = true;
    };
  }, [initialEmail, initialReason, initialStatus, supabase]);

  useEffect(() => {
    if (state !== "confirmed") return;

    if (countdownSeconds <= 0) {
      router.push(getDestinationUrl(hasSession, resolvedEmail));
      return;
    }

    const timer = setTimeout(() => {
      setCountdownSeconds((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearTimeout(timer);
  }, [countdownSeconds, getDestinationUrl, hasSession, resolvedEmail, router, state]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  const handleGoNow = () => {
    router.push(getDestinationUrl(hasSession, resolvedEmail));
  };

  const handleResendConfirmation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (resendCooldown > 0 || isResending) return;

    const normalized = normalizeEmail(resendEmail);
    setResendError("");
    setResendMessage("");

    if (!normalized || !normalized.includes("@")) {
      setResendError("Please enter a valid email address.");
      return;
    }

    setIsResending(true);
    try {
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: normalized,
        options: {
          emailRedirectTo: `${getSiteUrl()}/auth/callback`
        }
      });
      if (error) throw error;
      setResendMessage("If this email awaits confirmation, a new link has been sent. Please check your inbox.");
      setResendCooldown(60);
    } catch (err: unknown) {
      setResendError(mapAuthError(err).message);
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-line p-8 sm:p-10 shadow-xs max-w-md w-full">
      {state === "verifying" ? (
        <div className="py-8 text-center space-y-3">
          <span className="text-xs uppercase tracking-wider text-muted font-semibold block">
            Verification
          </span>
          <h1 className="text-2xl font-bold text-navy">Checking your link</h1>
          <p className="text-xs text-ink/75">
            Verifying your email confirmation details...
          </p>
        </div>
      ) : state === "confirmed" ? (
        <div className="text-center space-y-5">
          <div className="flex justify-center">
            <div className="w-12 h-12 rounded-full bg-ground border border-line flex items-center justify-center text-navy transition-transform duration-300 motion-reduce:transition-none">
              <CheckCircle2 className="w-6 h-6" />
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-xs uppercase tracking-wider text-muted font-semibold block">
              Account Verified
            </span>
            <h1 className="text-2xl font-bold text-navy">Email confirmed</h1>
            <p className="text-xs text-ink/80 leading-relaxed" aria-live="polite">
              Taking you to your account in {countdownSeconds}{" "}
              {countdownSeconds === 1 ? "second" : "seconds"}
            </p>
            {!hasSession ? (
              <p className="text-xs text-muted leading-relaxed">
                No active browser session found. We will ask you to enter your password on sign-in.
              </p>
            ) : null}
          </div>

          <div className="pt-1">
            <PillButton
              type="button"
              variant="primary"
              size="md"
              onClick={handleGoNow}
              className="w-full justify-center shadow-xs font-semibold"
            >
              <span className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap">
                <span>Go now</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </span>
            </PillButton>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="text-center space-y-2">
            <div className="flex justify-center text-red">
              <AlertCircle className="w-8 h-8" />
            </div>
            <span className="text-xs uppercase tracking-wider text-muted font-semibold block">
              Verification Issue
            </span>
            <h1 className="text-2xl font-bold text-navy">Link Expired or Already Used</h1>
            <p className="text-xs text-ink/80 leading-relaxed">{errorReason}</p>
          </div>

          <form onSubmit={handleResendConfirmation} className="space-y-3" noValidate>
            <div>
              <label
                htmlFor="confirmed-resend-email"
                className="block text-xs font-semibold text-navy mb-1.5 uppercase tracking-wider"
              >
                Email Address
              </label>
              <Input
                id="confirmed-resend-email"
                type="email"
                autoComplete="email"
                value={resendEmail}
                onChange={(e) => setResendEmail(e.target.value)}
                onBlur={() => setResendEmail((prev) => normalizeEmail(prev))}
                placeholder="name@example.com"
                hasError={Boolean(resendError)}
              />
            </div>

            {resendError ? <ValidationError message={resendError} /> : null}
            {resendMessage ? (
              <p className="text-xs text-navy font-medium text-center">{resendMessage}</p>
            ) : null}

            <PillButton
              type="submit"
              variant="primary"
              size="md"
              disabled={resendCooldown > 0 || isResending}
              isLoading={isResending}
              className="w-full justify-center shadow-xs font-semibold"
            >
              {resendCooldown > 0
                ? `Resend in ${resendCooldown}s`
                : "Resend confirmation email"}
            </PillButton>
          </form>

          <div className="text-center pt-1">
            <Link href="/sign-in" className="text-xs font-semibold text-navy hover:underline">
              Back to Sign In
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AuthConfirmedPage() {
  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between selection:bg-navy selection:text-white w-full overflow-x-hidden font-poppins">
      <Header variant="inner" />

      <main className="w-full flex-1 flex flex-col justify-center items-center px-4 sm:px-6 py-12">
        <Suspense fallback={<div className="text-xs text-muted">Verifying email...</div>}>
          <AuthConfirmedContent />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
