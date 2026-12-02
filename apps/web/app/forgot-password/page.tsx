"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Header,
  Footer,
  PillButton,
  Input,
  ValidationError
} from "@letgetgo/ui";
import { createSupabaseBrowserClient } from "@letgetgo/db";
import { normalizeEmail, mapAuthError, getRecoveryRedirectUrl } from "../../lib/auth-utils";
import { useAuthSubmitState } from "../../lib/use-auth-submit-state";
import { AuthSubmitFeedback } from "../../components/auth-submit-feedback";
import { CheckCircle2, ArrowLeft } from "lucide-react";

function ForgotPasswordContent() {
  const searchParams = useSearchParams();
  const initialEmail = searchParams?.get("email") || "";

  const [email, setEmail] = useState(initialEmail);
  const [errorMsg, setErrorMsg] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  const {
    isBusy,
    isSlow,
    liveAnnouncement,
    errorRef,
    beginSubmit,
    markSuccess,
    markError
  } = useAuthSubmitState({ slowThresholdMs: 4000 });

  const supabase = createSupabaseBrowserClient();

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (cooldown > 0) {
      timer = setTimeout(() => {
        setCooldown((prev) => prev - 1);
      }, 1000);
    }
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isBusy) return;

    setErrorMsg("");

    const normalizedEmail = normalizeEmail(email);
    if (!normalizedEmail || !normalizedEmail.includes("@")) {
      setErrorMsg("Please enter a valid email address.");
      markError("Please enter a valid email address.");
      return;
    }

    beginSubmit("Sending reset instructions");

    try {
      const redirectUrl = getRecoveryRedirectUrl();
      const { error } = await supabase.auth.resetPasswordForEmail(normalizedEmail, {
        redirectTo: redirectUrl
      });

      if (error) throw error;

      // Neutral non-enumerating confirmation
      setIsSubmitted(true);
      setCooldown(60);
      markSuccess("Reset instructions sent.");
    } catch (err: unknown) {
      const mapped = mapAuthError(err);
      if (mapped.isRateLimit) {
        setErrorMsg(mapped.message);
        markError(mapped.message);
      } else {
        // Maintain non-enumerating security for unknown errors
        setIsSubmitted(true);
        setCooldown(60);
        markSuccess("Reset instructions sent.");
      }
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-line p-8 sm:p-10 shadow-xs max-w-md w-full">
      <div className="mb-6 text-center">
        <span className="text-xs uppercase tracking-wider text-muted font-semibold block mb-2">
          Password Recovery
        </span>
        <h1 className="text-2xl font-bold text-navy mb-2">
          Reset your password
        </h1>
        <p className="text-xs text-ink/75 leading-relaxed">
          Enter your registered email address and we will send you secure instructions to reset your password.
        </p>
      </div>

      {isSubmitted ? (
        <div className="bg-ground border border-line p-6 rounded-xl my-4 text-center space-y-4">
          <div className="flex justify-center text-navy">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h2 className="text-base font-bold text-navy">Instructions Sent</h2>
          <p className="text-xs text-ink/80 leading-relaxed">
            If an account exists for <span className="font-semibold text-navy">{normalizeEmail(email)}</span>,
            we have sent password reset instructions to that inbox.
          </p>
          <p className="text-xs text-muted leading-relaxed">
            Please check your spam or junk folder if the email does not arrive within a few minutes.
          </p>

          <div className="pt-2 flex flex-col gap-2">
            <button
              type="button"
              disabled={cooldown > 0 || isBusy}
              onClick={handleSubmit}
              className="text-xs text-navy hover:underline font-semibold disabled:text-muted disabled:no-underline"
            >
              {cooldown > 0 ? `Resend email in ${cooldown}s` : "Did not receive it? Resend instructions"}
            </button>

            <Link
              href="/sign-in"
              className="inline-flex items-center justify-center gap-1.5 text-xs text-muted hover:text-navy pt-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Sign In</span>
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} aria-busy={isBusy} className="space-y-4" noValidate>
          <div>
            <label htmlFor="forgot-email" className="block text-xs font-semibold text-navy mb-1.5 uppercase tracking-wider">
              Email Address
            </label>
            <Input
              id="forgot-email"
              type="email"
              autoComplete="email"
              disabled={isBusy}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => setEmail((prev) => normalizeEmail(prev))}
              placeholder="name@example.com"
              hasError={Boolean(errorMsg)}
              aria-describedby={errorMsg ? "forgot-email-error" : undefined}
            />
            {errorMsg ? (
              <div
                id="forgot-email-error"
                ref={errorRef}
                tabIndex={-1}
                className="outline-none focus-visible:ring-2 focus-visible:ring-red rounded-md"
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
              {isBusy ? "Sending instructions..." : "Send Reset Instructions"}
            </PillButton>

            <AuthSubmitFeedback
              liveAnnouncement={liveAnnouncement}
              isSlow={isSlow}
            />
          </div>

          <div className="pt-4 text-center">
            <Link
              href="/sign-in"
              className="inline-flex items-center gap-1.5 text-xs text-navy hover:underline font-medium"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Sign In</span>
            </Link>
          </div>
        </form>
      )}
    </div>
  );
}

export default function ForgotPasswordPage() {
  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between selection:bg-navy selection:text-white w-full overflow-x-hidden font-poppins">
      <Header variant="inner" />

      <main className="w-full flex-1 flex flex-col justify-center items-center px-4 sm:px-6 py-12">
        <Suspense fallback={<div className="text-xs text-muted">Loading password recovery...</div>}>
          <ForgotPasswordContent />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
