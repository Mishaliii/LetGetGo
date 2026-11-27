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
import {
  normalizeEmail,
  validatePassword,
  validateDisplayName,
  mapAuthError
} from "../../lib/auth-utils";
import { Eye, EyeOff } from "lucide-react";

export default function SignUpPage() {
  const router = useRouter();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
  }>({});
  const [errorMsg, setErrorMsg] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const supabase = createSupabaseBrowserClient();

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setFieldErrors({});

    const normalizedEmail = normalizeEmail(email);

    // Validate inputs together so all invalid fields show their error
    const newErrors: { name?: string; email?: string; password?: string } = {};
    const nameCheck = validateDisplayName(displayName);
    if (!nameCheck.isValid) {
      newErrors.name = nameCheck.error;
    }

    if (!normalizedEmail || !normalizedEmail.includes("@")) {
      newErrors.email = "Please enter a valid email address.";
    }

    const passCheck = validatePassword(password, confirmPassword);
    if (!passCheck.isValid) {
      newErrors.password = passCheck.error;
    }

    if (Object.keys(newErrors).length > 0) {
      setFieldErrors(newErrors);
      return;
    }

    setIsLoading(true);

    try {
      const redirectUrl = `${window.location.origin}/auth/callback`;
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

      if (error) throw error;

      // If Supabase has email confirmation disabled, a session is returned immediately
      if (data.session) {
        router.push("/account");
      } else {
        // Confirmation email sent
        setIsSuccess(true);
      }
    } catch (err: unknown) {
      const mapped = mapAuthError(err);
      setErrorMsg(mapped.message);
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
              <p className="text-xs text-ink/80 leading-relaxed">
                We sent a confirmation link to <span className="font-semibold text-navy">{normalizeEmail(email)}</span>.
                Please check your inbox and click the verification link to activate your account.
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
            <form onSubmit={handleSignUp} className="space-y-4" noValidate>
              <div>
                <label className="block text-xs font-semibold text-navy mb-1.5 uppercase tracking-wider">
                  Full Name
                </label>
                <Input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="e.g. Arun Kumar"
                  hasError={Boolean(fieldErrors.name)}
                />
                {fieldErrors.name ? <ValidationError message={fieldErrors.name} /> : null}
              </div>

              <div>
                <label className="block text-xs font-semibold text-navy mb-1.5 uppercase tracking-wider">
                  Email Address
                </label>
                <Input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onBlur={() => setEmail((prev) => normalizeEmail(prev))}
                  placeholder="name@example.com"
                  hasError={Boolean(fieldErrors.email)}
                />
                {fieldErrors.email ? <ValidationError message={fieldErrors.email} /> : null}
              </div>

              <div>
                <label className="block text-xs font-semibold text-navy mb-1.5 uppercase tracking-wider">
                  Password (8+ characters)
                </label>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    maxLength={128}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    hasError={Boolean(fieldErrors.password)}
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy rounded-sm p-1"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-navy mb-1.5 uppercase tracking-wider">
                  Confirm Password
                </label>
                <div className="relative">
                  <Input
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    minLength={8}
                    maxLength={128}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    hasError={Boolean(fieldErrors.password)}
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy rounded-sm p-1"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {fieldErrors.password ? <ValidationError message={fieldErrors.password} /> : null}
              </div>

              {errorMsg ? <ValidationError message={errorMsg} /> : null}

              <p className="text-[11px] text-muted leading-relaxed pt-1">
                By creating an account, you consent to essential travel notifications in compliance with the Digital Personal Data Protection (DPDP) Act.
              </p>

              <div className="pt-2">
                <PillButton
                  type="submit"
                  variant="primary"
                  size="md"
                  isLoading={isLoading}
                  className="w-full justify-center shadow-xs font-semibold"
                >
                  Create Account
                </PillButton>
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
