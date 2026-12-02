"use client";

import React, { useState, useEffect, useRef } from "react";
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
import {
  validatePassword,
  mapAuthError,
  parseRecoveryParams
} from "../../lib/auth-utils";
import { useAuthSubmitState } from "../../lib/use-auth-submit-state";
import { AuthSubmitFeedback } from "../../components/auth-submit-feedback";
import { Eye, EyeOff, AlertCircle, CheckCircle2 } from "lucide-react";
import { PasswordChecklist } from "../../components/password-checklist";

export default function ResetPasswordPage() {
  const router = useRouter();
  const supabase = createSupabaseBrowserClient();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [hasValidSession, setHasValidSession] = useState<boolean | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{ password?: string; confirmPassword?: string }>({});
  const [confirmTouched, setConfirmTouched] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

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

  const triggerPrefetch = () => {
    if (!prefetchedRef.current) {
      prefetchedRef.current = true;
      router.prefetch("/account");
    }
  };

  useEffect(() => {
    let cancelled = false;
    let unsubscribe: (() => void) | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;

    async function checkRecoverySession() {
      const parsed =
        typeof window !== "undefined"
          ? parseRecoveryParams(window.location.search, window.location.hash)
          : ({ kind: "none" } as const);

      if (parsed.kind === "error") {
        if (!cancelled) {
          setErrorMsg(mapAuthError(new Error(parsed.message)).message);
          setHasValidSession(false);
        }
        return;
      }

      if (parsed.kind === "code") {
        const { data, error } = await supabase.auth.exchangeCodeForSession(parsed.code);
        if (!error && data.session) {
          if (typeof window !== "undefined") {
            window.history.replaceState({}, "", "/reset-password");
          }
          if (!cancelled) setHasValidSession(true);
          return;
        }
        if (error && !cancelled) {
          setErrorMsg(mapAuthError(error).message);
        }
      } else if (parsed.kind === "token_hash") {
        const { data, error } = await supabase.auth.verifyOtp({
          token_hash: parsed.tokenHash,
          type: parsed.type
        });
        if (!error && data.session) {
          if (typeof window !== "undefined") {
            window.history.replaceState({}, "", "/reset-password");
          }
          if (!cancelled) setHasValidSession(true);
          return;
        }
        if (error && !cancelled) {
          setErrorMsg(mapAuthError(error).message);
        }
      } else if (parsed.kind === "hash_tokens" && parsed.refreshToken) {
        const { data, error } = await supabase.auth.setSession({
          access_token: parsed.accessToken,
          refresh_token: parsed.refreshToken
        });
        if (!error && data.session) {
          if (typeof window !== "undefined") {
            window.history.replaceState({}, "", "/reset-password");
          }
          if (!cancelled) setHasValidSession(true);
          return;
        }
        if (error && !cancelled) {
          setErrorMsg(mapAuthError(error).message);
        }
      }

      const {
        data: { session }
      } = await supabase.auth.getSession();

      if (session) {
        if (!cancelled) setHasValidSession(true);
        return;
      }

      const {
        data: { subscription }
      } = supabase.auth.onAuthStateChange((event, nextSession) => {
        if (event === "PASSWORD_RECOVERY" || nextSession) {
          if (typeof window !== "undefined") {
            window.history.replaceState({}, "", "/reset-password");
          }
          if (!cancelled) setHasValidSession(true);
        }
      });
      unsubscribe = () => subscription.unsubscribe();

      timer = setTimeout(async () => {
        const { data } = await supabase.auth.getSession();
        if (!cancelled && !data.session) {
          setHasValidSession(false);
        }
      }, 1200);
    }

    checkRecoverySession();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
      unsubscribe?.();
    };
  }, [supabase]);

  const firstErrorTarget = fieldErrors.password
    ? "password"
    : confirmTouched && fieldErrors.confirmPassword
      ? "confirmPassword"
      : errorMsg
        ? "form"
        : null;

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isBusy) return;

    setErrorMsg("");
    setFieldErrors({});

    const passCheck = validatePassword(password);
    if (!passCheck.isValid) {
      setFieldErrors({ password: passCheck.error });
      markError(passCheck.error);
      return;
    }

    if (password !== confirmPassword) {
      setConfirmTouched(true);
      const msg = "Passwords do not match. Please re-enter both passwords.";
      setFieldErrors({ confirmPassword: msg });
      markError(msg);
      return;
    }

    triggerPrefetch();
    beginSubmit("Updating password");

    try {
      const serverCheck = await fetch("/api/auth/validate-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password })
      });
      if (!serverCheck.ok) {
        const body = (await serverCheck.json().catch(() => ({}))) as { error?: string };
        const msg = body.error || "Password does not meet security rules.";
        setFieldErrors({ password: msg });
        markError(msg);
        return;
      }

      const { error } = await supabase.auth.updateUser({
        password
      });

      if (error) throw error;

      beginRedirect("Signed in. Opening your account.");
      setIsSuccess(true);
      router.push("/account");
      router.refresh();
    } catch (err: unknown) {
      const mapped = mapAuthError(err);
      setErrorMsg(mapped.message);
      markError(mapped.message);
    }
  };

  const buttonLabel = isRedirecting
    ? "Signed in. Opening your account..."
    : isBusy
      ? "Updating password..."
      : "Update Password";

  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between selection:bg-navy selection:text-white w-full overflow-x-hidden font-poppins">
      <Header variant="inner" />

      <main className="w-full flex-1 flex flex-col justify-center items-center px-4 sm:px-6 py-12">
        <div className="bg-white rounded-2xl border border-line p-8 sm:p-10 shadow-xs max-w-md w-full">
          <div className="mb-6 text-center">
            <span className="text-xs uppercase tracking-wider text-muted font-semibold block mb-2">
              Security
            </span>
            <h1 className="text-2xl font-bold text-navy mb-2">
              Set New Password
            </h1>
            <p className="text-xs text-ink/75 leading-relaxed">
              Choose a strong password with at least 8 characters to secure your LetGetGo account.
            </p>
          </div>

          {hasValidSession === null ? (
            <div className="py-8 text-center text-xs text-muted">
              Verifying your secure password reset session...
            </div>
          ) : hasValidSession === false ? (
            <div className="bg-ground border border-red/30 p-6 rounded-xl my-4 text-center space-y-4">
              <div className="flex justify-center text-red">
                <AlertCircle className="w-8 h-8" />
              </div>
              <h2 className="text-base font-bold text-navy">Reset Link Expired or Invalid</h2>
              <p className="text-xs text-ink/80 leading-relaxed">
                {errorMsg ||
                  "This password reset link is invalid or has expired. For your security, password reset links can only be used once within a limited window."}
              </p>
              <div className="pt-2">
                <Link href="/forgot-password">
                  <PillButton variant="primary" size="md" className="w-full justify-center">
                    Request a New Reset Link
                  </PillButton>
                </Link>
              </div>
            </div>
          ) : isSuccess ? (
            <div className="bg-ground border border-line p-6 rounded-xl my-4 text-center space-y-4">
              <div className="flex justify-center text-navy">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h2 className="text-base font-bold text-navy">Password Updated Successfully</h2>
              <p className="text-xs text-ink/80 leading-relaxed">
                Your password has been changed. Opening your account...
              </p>
              <div className="pt-2">
                <Link href="/account">
                  <PillButton variant="primary" size="md" className="w-full justify-center">
                    Continue to Account
                  </PillButton>
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleReset} aria-busy={isBusy} className="space-y-4" noValidate>
              <div>
                <label htmlFor="reset-new-password" className="block text-xs font-semibold text-navy mb-1.5 uppercase tracking-wider">
                  New Password (8+ characters)
                </label>
                <div className="relative">
                  <Input
                    id="reset-new-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    disabled={isBusy}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      triggerPrefetch();
                      if (fieldErrors.password) {
                        setFieldErrors((prev) => {
                          const updated = { ...prev };
                          delete updated.password;
                          return updated;
                        });
                      }
                    }}
                    onBlur={() => {
                      const check = validatePassword(password);
                      if (!check.isValid) {
                        setFieldErrors((prev) => ({ ...prev, password: check.error }));
                      }
                    }}
                    placeholder="••••••••"
                    hasError={Boolean(fieldErrors.password)}
                    aria-describedby={
                      fieldErrors.password
                        ? "reset-password-checklist reset-password-error"
                        : "reset-password-checklist"
                    }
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
                <PasswordChecklist id="reset-password-checklist" password={password} />
                {fieldErrors.password ? (
                  <div
                    id="reset-password-error"
                    ref={firstErrorTarget === "password" ? errorRef : undefined}
                    tabIndex={-1}
                    className="outline-none focus-visible:ring-2 focus-visible:ring-red rounded-md"
                  >
                    <ValidationError message={fieldErrors.password} />
                  </div>
                ) : null}
              </div>

              <div>
                <label htmlFor="reset-confirm-password" className="block text-xs font-semibold text-navy mb-1.5 uppercase tracking-wider">
                  Confirm New Password
                </label>
                <div className="relative">
                  <Input
                    id="reset-confirm-password"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    disabled={isBusy}
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      triggerPrefetch();
                      if (fieldErrors.confirmPassword) {
                        setFieldErrors((prev) => {
                          const updated = { ...prev };
                          delete updated.confirmPassword;
                          return updated;
                        });
                      }
                    }}
                    onBlur={() => {
                      setConfirmTouched(true);
                      if (confirmPassword && password !== confirmPassword) {
                        setFieldErrors((prev) => ({
                          ...prev,
                          confirmPassword: "Passwords do not match. Please re-enter both passwords."
                        }));
                      } else {
                        setFieldErrors((prev) => {
                          const updated = { ...prev };
                          delete updated.confirmPassword;
                          return updated;
                        });
                      }
                    }}
                    placeholder="••••••••"
                    hasError={Boolean(confirmTouched && fieldErrors.confirmPassword)}
                    aria-describedby={confirmTouched && fieldErrors.confirmPassword ? "reset-confirm-error" : undefined}
                    className="pr-10"
                  />
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-navy disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy rounded-sm p-1"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {confirmTouched && fieldErrors.confirmPassword ? (
                  <div
                    id="reset-confirm-error"
                    ref={firstErrorTarget === "confirmPassword" ? errorRef : undefined}
                    tabIndex={-1}
                    className="outline-none focus-visible:ring-2 focus-visible:ring-red rounded-md"
                  >
                    <ValidationError message={fieldErrors.confirmPassword} />
                  </div>
                ) : null}
              </div>

              {errorMsg ? (
                <div
                  id="reset-form-error"
                  ref={firstErrorTarget === "form" ? errorRef : undefined}
                  tabIndex={-1}
                  className="outline-none focus-visible:ring-2 focus-visible:ring-red rounded-md"
                >
                  <ValidationError message={errorMsg} />
                </div>
              ) : null}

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
            </form>
          )}

          <div className="mt-6 text-center">
            <Link
              href="/sign-in"
              className="text-xs font-semibold text-navy hover:underline"
            >
              Back to Sign In
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
