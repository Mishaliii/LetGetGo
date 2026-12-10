"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Logo,
  Header,
  Footer,
  PillButton,
  Input,
  ValidationError
} from "@letgetgo/ui";
import { createSupabaseBrowserClient } from "@letgetgo/db";
import {
  normalizeEmail,
  sanitizeRedirectUrl,
  mapAuthError,
  getSiteUrl
} from "../../lib/auth-utils";
import { useAuthSubmitState } from "../../lib/use-auth-submit-state";
import { AuthSubmitFeedback } from "../../components/auth-submit-feedback";
import { Eye, EyeOff, AlertCircle, CheckCircle2 } from "lucide-react";

function SignInContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const nextUrl = sanitizeRedirectUrl(
    searchParams?.get("next") ?? searchParams?.get("redirectedFrom")
  );
  const signedOut = searchParams?.get("signedOut") === "1";
  const initialEmail = signedOut ? "" : searchParams?.get("email") || "";
  const verifiedParam = searchParams?.get("verified");
  const errorParam = searchParams?.get("error");

  const initialError =
    errorParam === "auth_exchange_failed"
      ? "Email verification could not be completed. The link may have expired or is invalid."
      : "";

  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState(initialError);
  const [isUnconfirmed, setIsUnconfirmed] = useState(false);

  const {
    isBusy,
    isRedirecting,
    isSlow,
    liveAnnouncement,
    errorRef,
    beginSubmit,
    beginRedirect,
    markError
  } = useAuthSubmitState({ slowThresholdMs: 4000 });

  const prefetchedRef = useRef(false);

  // Resend confirmation state & 60s cooldown timer
  const [isResending, setIsResending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resendSuccess, setResendSuccess] = useState(false);

  const supabase = createSupabaseBrowserClient();

  const triggerPrefetch = () => {
    if (!prefetchedRef.current) {
      prefetchedRef.current = true;
      router.prefetch(nextUrl);
    }
  };

  useEffect(() => {
    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        setEmail("");
        setPassword("");
      }
    });
    return () => subscription.unsubscribe();
  }, [supabase]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (resendCooldown > 0) {
      timer = setTimeout(() => {
        setResendCooldown((prev) => prev - 1);
      }, 1000);
    }
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isBusy) return;

    setErrorMsg("");
    setIsUnconfirmed(false);
    setResendSuccess(false);

    const normalizedEmail = normalizeEmail(email);

    if (!normalizedEmail) {
      setErrorMsg("Please enter your email address.");
      markError("Please enter your email address.");
      return;
    }

    if (!password) {
      setErrorMsg("Please enter your password.");
      markError("Please enter your password.");
      return;
    }

    triggerPrefetch();
    beginSubmit("Signing in");

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password
      });

      if (error) throw error;

      if (data.session) {
        beginRedirect("Signed in. Opening your account.");
        router.push(nextUrl);
        router.refresh();
        return;
      }

      setErrorMsg("Sign-in could not establish a session. Please try again.");
      markError("Sign-in failed.");
    } catch (err: unknown) {
      console.error("[Auth Sign-In Error]:", err);
      const mapped = mapAuthError(err);
      setErrorMsg(mapped.message);
      if (mapped.isUnconfirmed) {
        setIsUnconfirmed(true);
      }
      markError(mapped.message);
    }
  };

  const handleResendConfirmation = async () => {
    if (resendCooldown > 0 || isResending) return;
    const normalizedEmail = normalizeEmail(email);
    if (!normalizedEmail) {
      setErrorMsg("Please enter your email address to resend confirmation.");
      markError("Please enter your email address to resend confirmation.");
      return;
    }

    setIsResending(true);
    setErrorMsg("");
    setResendSuccess(false);

    try {
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: normalizedEmail,
        options: {
          emailRedirectTo: `${getSiteUrl()}/auth/callback`
        }
      });

      if (error) throw error;

      setResendSuccess(true);
      setResendCooldown(60);
    } catch (err: unknown) {
      const mapped = mapAuthError(err);
      setErrorMsg(mapped.message);
      markError(mapped.message);
    } finally {
      setIsResending(false);
    }
  };

  const buttonLabel = isRedirecting
    ? "Signed in. Opening your account..."
    : isBusy
      ? "Signing in..."
      : "Sign In with Password";

  return (
    <div className="bg-white rounded-2xl border border-line p-8 sm:p-10 shadow-xs max-w-md w-full">
      <div className="mb-6 text-center">
        <Link href="/" className="inline-flex justify-center mb-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy rounded-sm">
          <Logo size="sm" />
        </Link>
        <span className="text-xs uppercase tracking-wider text-muted font-semibold block mb-2">
          Member Sign In
        </span>
        <h1 className="text-2xl font-bold text-navy mb-2">
          Welcome back to LetGetGo
        </h1>
        <p className="text-xs text-ink/75 leading-relaxed">
          Access your confirmed Kerala transfers, private trip spaces, and itinerary quotes.
        </p>
      </div>

      {verifiedParam === "true" && (
        <div className="bg-ground border border-line p-3.5 rounded-xl mb-4 flex items-center gap-2.5 text-xs text-navy">
          <CheckCircle2 className="w-4 h-4 text-navy shrink-0" />
          <span>Email confirmed. Enter your password to continue.</span>
        </div>
      )}

      {isUnconfirmed && (
        <div
          ref={errorRef}
          tabIndex={-1}
          role="alert"
          className="bg-ground border border-red/30 p-4 rounded-xl mb-4 space-y-3 outline-none focus-visible:ring-2 focus-visible:ring-navy"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-red shrink-0 mt-0.5" />
            <div className="text-xs text-ink/90 leading-relaxed">
              <span className="font-semibold text-navy block mb-0.5">Email not confirmed</span>
              This email is not confirmed yet. Resend the confirmation email.
            </div>
          </div>
          <div className="pt-1">
            <PillButton
              type="button"
              variant="outline"
              size="sm"
              disabled={resendCooldown > 0 || isResending || isBusy}
              isLoading={isResending}
              onClick={handleResendConfirmation}
              className="w-full justify-center text-xs"
            >
              {resendCooldown > 0
                ? `Resend in ${resendCooldown}s`
                : "Resend confirmation email"}
            </PillButton>
          </div>
          {resendSuccess && (
            <p className="text-[11px] text-navy font-medium text-center">
              Confirmation link resent. Please check your inbox.
            </p>
          )}
        </div>
      )}

      <form onSubmit={handleSignIn} aria-busy={isBusy} className="space-y-4" noValidate>
        <div>
          <label htmlFor="signin-email" className="block text-xs font-semibold text-navy mb-1.5 uppercase tracking-wider">
            Email Address
          </label>
          <Input
            id="signin-email"
            type="email"
            autoComplete="email"
            disabled={isBusy}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              triggerPrefetch();
            }}
            onBlur={() => setEmail((prev) => normalizeEmail(prev))}
            placeholder="name@example.com"
            hasError={Boolean(errorMsg && !isUnconfirmed)}
            aria-describedby={errorMsg && !isUnconfirmed ? "signin-form-error" : undefined}
          />
        </div>

        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label htmlFor="signin-password" className="block text-xs font-semibold text-navy uppercase tracking-wider">
              Password
            </label>
            <Link
              href={`/forgot-password${email ? `?email=${encodeURIComponent(normalizeEmail(email))}` : ""}`}
              className="text-xs text-navy hover:underline font-medium"
            >
              Forgot password?
            </Link>
          </div>

          <div className="relative">
            <Input
              id="signin-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              disabled={isBusy}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                triggerPrefetch();
              }}
              placeholder="••••••••"
              hasError={Boolean(errorMsg && !isUnconfirmed)}
              aria-describedby={errorMsg && !isUnconfirmed ? "signin-form-error" : undefined}
              className="pr-10"
            />
            <button
              type="button"
              disabled={isBusy}
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-navy disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy rounded-sm p-1"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          {errorMsg && !isUnconfirmed ? (
            <div
              id="signin-form-error"
              ref={errorRef}
              tabIndex={-1}
              className="mt-2 outline-none focus-visible:ring-2 focus-visible:ring-red rounded-md"
            >
              <ValidationError message={errorMsg} />
            </div>
          ) : null}
        </div>

        <div className="pt-2">
          <PillButton
            type="submit"
            variant="primary"
            size="md"
            disabled={isBusy}
            isLoading={isBusy}
            className="w-full justify-center shadow-xs font-semibold"
          >
            {buttonLabel}
          </PillButton>

          <AuthSubmitFeedback
            liveAnnouncement={liveAnnouncement}
            isSlow={isSlow}
          />
        </div>

        {/* TODO(C16): Google OAuth sign-in option will be placed here once enabled in C16 */}
      </form>

      <div className="my-6 border-t border-line text-center relative">
        <span className="bg-white px-3 text-xs text-muted relative -top-2">
          New to LetGetGo?
        </span>
      </div>

      <div className="text-center space-y-3">
        <Link
          href="/sign-up"
          className="text-xs font-semibold text-navy hover:underline block"
        >
          Create an account with minimal details &rarr;
        </Link>

        <div className="pt-3 border-t border-line flex flex-wrap items-center justify-center gap-2">
          <Link
            href="/admin/login"
            className="inline-flex items-center px-3 py-1.5 rounded-full border border-line bg-ground text-[11px] font-medium text-navy hover:bg-white transition-colors"
          >
            Login as Admin
          </Link>
          <Link
            href="/supplier/login"
            className="inline-flex items-center px-3 py-1.5 rounded-full border border-line bg-ground text-[11px] font-medium text-navy hover:bg-white transition-colors"
          >
            Login as Supplier
          </Link>
          <Link
            href="/supplier/apply"
            className="inline-flex items-center px-3 py-1.5 rounded-full border border-navy/20 bg-white text-[11px] font-semibold text-navy hover:bg-ground transition-colors"
          >
            Become a supplier
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function SignInPage() {
  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between selection:bg-navy selection:text-white w-full overflow-x-hidden font-poppins">
      <Header variant="inner" />

      <main className="w-full flex-1 flex flex-col justify-center items-center px-4 sm:px-6 py-12">
        <Suspense fallback={<div className="text-xs text-muted">Loading sign in...</div>}>
          <SignInContent />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
