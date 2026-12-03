"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
  validatePassword,
  validateDisplayName,
  mapAuthError,
  getSiteUrl,
  NEUTRAL_SIGNUP_NOTICE
} from "../../lib/auth-utils";
import { useAuthSubmitState } from "../../lib/use-auth-submit-state";
import { AuthSubmitFeedback } from "../../components/auth-submit-feedback";
import { Eye, EyeOff } from "lucide-react";
import { PasswordChecklist } from "../../components/password-checklist";

export default function SignUpPage() {
  const router = useRouter();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [confirmPasswordTouched, setConfirmPasswordTouched] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
  }>({});
  const [errorMsg, setErrorMsg] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  const {
    isBusy,
    isRedirecting,
    isSlow,
    liveAnnouncement,
    errorRef,
    beginSubmit,
    beginRedirect,
    markSuccess,
    markError
  } = useAuthSubmitState({ slowThresholdMs: 4000 });

  const prefetchedRef = useRef(false);
  const supabase = createSupabaseBrowserClient();

  const triggerPrefetch = () => {
    if (!prefetchedRef.current) {
      prefetchedRef.current = true;
      router.prefetch("/account");
    }
  };

  const firstErrorTarget = fieldErrors.name
    ? "name"
    : fieldErrors.email
      ? "email"
      : fieldErrors.password
        ? "password"
        : confirmPasswordTouched && fieldErrors.confirmPassword
          ? "confirmPassword"
          : errorMsg
            ? "form"
            : null;

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isBusy) return;

    setErrorMsg("");
    setFieldErrors({});

    const normalizedEmail = normalizeEmail(email);

    const newErrors: { name?: string; email?: string; password?: string; confirmPassword?: string } = {};
    const nameCheck = validateDisplayName(displayName);
    if (!nameCheck.isValid) {
      newErrors.name = nameCheck.error;
    }

    if (!normalizedEmail || !normalizedEmail.includes("@")) {
      newErrors.email = "Please enter a valid email address.";
    }

    const passCheck = validatePassword(password);
    if (!passCheck.isValid) {
      newErrors.password = passCheck.error;
    } else if (password !== confirmPassword) {
      setConfirmPasswordTouched(true);
      newErrors.confirmPassword = "Passwords do not match. Please re-enter both passwords.";
    }

    if (Object.keys(newErrors).length > 0) {
      setFieldErrors(newErrors);
      markError("Please fix the highlighted sign-up errors.");
      return;
    }

    triggerPrefetch();
    beginSubmit("Creating account");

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

      const redirectUrl = `${getSiteUrl()}/auth/callback`;
      const { data, error } = await supabase.auth.signUp({
        email: normalizedEmail,
        password,
        options: {
          data: {
            display_name: displayName.trim()
          },
          emailRedirectTo: redirectUrl
        }
      });

      if (error) {
        const msg = error.message.toLowerCase();
        if (msg.includes("already registered") || msg.includes("already in use")) {
          setIsSuccess(true);
          markSuccess("Check your email for confirmation instructions.");
          return;
        }
        throw error;
      }

      if (data.session) {
        beginRedirect("Signed in. Opening your account.");
        router.push("/account");
        router.refresh();
        return;
      } else {
        setIsSuccess(true);
        markSuccess("Account created. Check your email.");
      }
    } catch (err: unknown) {
      const mapped = mapAuthError(err);
      if (mapped.message.toLowerCase().includes("already exists")) {
        setIsSuccess(true);
        markSuccess("Check your email for confirmation instructions.");
      } else {
        setErrorMsg(mapped.message);
        markError(mapped.message);
      }
    }
  };

  const buttonLabel = isRedirecting
    ? "Signed in. Opening your account..."
    : isBusy
      ? "Creating account..."
      : "Create Account";

  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between selection:bg-navy selection:text-white w-full overflow-x-hidden font-poppins">
      <Header variant="inner" />

      <main className="w-full flex-1 flex flex-col justify-center items-center px-4 sm:px-6 py-12">
        <div className="bg-white rounded-2xl border border-line p-8 sm:p-10 shadow-xs max-w-md w-full">
          <div className="mb-6 text-center">
            <Link href="/" className="inline-flex justify-center mb-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy rounded-sm">
              <Logo size="sm" />
            </Link>
            <span className="text-xs uppercase tracking-wider text-muted font-semibold block mb-2">
              Create Account
            </span>
            <h1 className="text-2xl font-bold text-navy mb-2">
              Start your journey with LetGetGo
            </h1>
            <p className="text-xs text-ink/75 leading-relaxed">
              Plan Kerala itineraries, book verified fixed-price transfers, and collaborate with your group.
            </p>
          </div>

          {isSuccess ? (
            <div className="bg-ground border border-line p-6 rounded-xl my-4 text-center space-y-4">
              <h2 className="text-lg font-bold text-navy">Check your email</h2>
              <p className="text-xs text-ink/80 leading-relaxed font-medium">
                {NEUTRAL_SIGNUP_NOTICE}
              </p>
              <p className="text-xs text-muted leading-relaxed">
                After confirming, you can sign in directly with your email and password.
              </p>
              <div className="pt-2">
                <Link href={`/sign-in?email=${encodeURIComponent(normalizeEmail(email))}`}>
                  <PillButton variant="primary" size="md" className="w-full justify-center">
                    Proceed to Sign In
                  </PillButton>
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSignUp} aria-busy={isBusy} className="space-y-4" noValidate>
              <div>
                <label htmlFor="signup-name" className="block text-xs font-semibold text-navy mb-1.5 uppercase tracking-wider">
                  Full Name
                </label>
                <Input
                  id="signup-name"
                  type="text"
                  autoComplete="off"
                  disabled={isBusy}
                  value={displayName}
                  onChange={(e) => {
                    setDisplayName(e.target.value);
                    triggerPrefetch();
                    if (fieldErrors.name) {
                      setFieldErrors((prev) => {
                        const updated = { ...prev };
                        delete updated.name;
                        return updated;
                      });
                    }
                  }}
                  onBlur={() => {
                    const check = validateDisplayName(displayName);
                    if (!check.isValid) {
                      setFieldErrors((prev) => ({ ...prev, name: check.error }));
                    }
                  }}
                  placeholder="Full name"
                  hasError={Boolean(fieldErrors.name)}
                  aria-describedby={fieldErrors.name ? "signup-name-error" : undefined}
                />
                {fieldErrors.name ? (
                  <div
                    id="signup-name-error"
                    ref={firstErrorTarget === "name" ? errorRef : undefined}
                    tabIndex={-1}
                    className="outline-none focus-visible:ring-2 focus-visible:ring-red rounded-md"
                  >
                    <ValidationError message={fieldErrors.name} />
                  </div>
                ) : null}
              </div>

              <div>
                <label htmlFor="signup-email" className="block text-xs font-semibold text-navy mb-1.5 uppercase tracking-wider">
                  Email Address
                </label>
                <Input
                  id="signup-email"
                  type="email"
                  autoComplete="email"
                  disabled={isBusy}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    triggerPrefetch();
                    if (fieldErrors.email) {
                      setFieldErrors((prev) => {
                        const updated = { ...prev };
                        delete updated.email;
                        return updated;
                      });
                    }
                  }}
                  onBlur={() => {
                    const norm = normalizeEmail(email);
                    setEmail(norm);
                    if (!norm || !norm.includes("@")) {
                      setFieldErrors((prev) => ({ ...prev, email: "Please enter a valid email address." }));
                    }
                  }}
                  placeholder="name@example.com"
                  hasError={Boolean(fieldErrors.email)}
                  aria-describedby={fieldErrors.email ? "signup-email-error" : undefined}
                />
                {fieldErrors.email ? (
                  <div
                    id="signup-email-error"
                    ref={firstErrorTarget === "email" ? errorRef : undefined}
                    tabIndex={-1}
                    className="outline-none focus-visible:ring-2 focus-visible:ring-red rounded-md"
                  >
                    <ValidationError message={fieldErrors.email} />
                  </div>
                ) : null}
              </div>

              <div>
                <label htmlFor="signup-password" className="block text-xs font-semibold text-navy mb-1.5 uppercase tracking-wider">
                  Password (8+ characters)
                </label>
                <div className="relative">
                  <Input
                    id="signup-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    disabled={isBusy}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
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
                        ? "signup-password-checklist signup-password-error"
                        : "signup-password-checklist"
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
                <PasswordChecklist id="signup-password-checklist" password={password} />
                {fieldErrors.password ? (
                  <div
                    id="signup-password-error"
                    ref={firstErrorTarget === "password" ? errorRef : undefined}
                    tabIndex={-1}
                    className="outline-none focus-visible:ring-2 focus-visible:ring-red rounded-md"
                  >
                    <ValidationError message={fieldErrors.password} />
                  </div>
                ) : null}
              </div>

              <div>
                <label htmlFor="signup-confirm-password" className="block text-xs font-semibold text-navy mb-1.5 uppercase tracking-wider">
                  Confirm Password
                </label>
                <div className="relative">
                  <Input
                    id="signup-confirm-password"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    disabled={isBusy}
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (fieldErrors.confirmPassword) {
                        setFieldErrors((prev) => {
                          const updated = { ...prev };
                          delete updated.confirmPassword;
                          return updated;
                        });
                      }
                    }}
                    onBlur={() => {
                      setConfirmPasswordTouched(true);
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
                    hasError={Boolean(confirmPasswordTouched && fieldErrors.confirmPassword)}
                    aria-describedby={confirmPasswordTouched && fieldErrors.confirmPassword ? "signup-confirm-error" : undefined}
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
                {confirmPasswordTouched && fieldErrors.confirmPassword ? (
                  <div
                    id="signup-confirm-error"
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
                  id="signup-form-error"
                  ref={firstErrorTarget === "form" ? errorRef : undefined}
                  tabIndex={-1}
                  className="outline-none focus-visible:ring-2 focus-visible:ring-red rounded-md"
                >
                  <ValidationError message={errorMsg} />
                </div>
              ) : null}

              <p className="text-[11px] text-muted leading-relaxed pt-1">
                By creating an account, you consent to essential travel notifications in compliance with the Digital Personal Data Protection (DPDP) Act.
              </p>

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

              {/* TODO(C16): Google OAuth sign-up option will be placed here once enabled in C16 */}
            </form>
          )}

          <div className="my-6 border-t border-line text-center relative">
            <span className="bg-white px-3 text-xs text-muted relative -top-2">
              Already have an account?
            </span>
          </div>

          <div className="text-center">
            <Link
              href="/sign-in"
              className="text-xs font-semibold text-navy hover:underline"
            >
              Sign in with existing email &rarr;
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
