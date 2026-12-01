/**
 * Shared authentication and validation utilities for LetGetGo.
 * Normalizes user credentials, validates passwords, prevents open redirects,
 * and maps Supabase GoTrue errors to plain-word user messages.
 */

export const NEUTRAL_SIGNUP_NOTICE =
  "If this email is new, check your inbox. If you already have an account, sign in or reset your password.";

/**
 * Resolves the base site URL for auth redirects, email confirmation, and password reset.
 * Strictly respects NEXT_PUBLIC_SITE_URL if configured, falling back to window.location.origin
 * in browser environments, or the canonical production domain.
 */
export function getSiteUrl(): string {
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (envUrl && typeof envUrl === "string" && envUrl.trim() !== "") {
    return envUrl.trim().replace(/\/+$/, "");
  }
  if (typeof window !== "undefined" && window.location.origin) {
    return window.location.origin.replace(/\/+$/, "");
  }
  return "https://let-get-go.vercel.app";
}

/**
 * Returns the canonical URL for password reset emails so PKCE ?code=,
 * OTP ?token_hash=&type=recovery, and URL hash #access_token=... links
 * always land directly on /reset-password.
 */
export function getRecoveryRedirectUrl(siteUrl?: string): string {
  const base = (siteUrl || getSiteUrl()).trim().replace(/\/+$/, "");
  return `${base}/reset-password`;
}

export type RecoveryParams =
  | { kind: "code"; code: string }
  | { kind: "token_hash"; tokenHash: string; type: "recovery" }
  | { kind: "hash_tokens"; accessToken: string; refreshToken: string }
  | { kind: "error"; message: string }
  | { kind: "none" };

/**
 * Extracts Supabase password recovery credentials or error parameters from query string and URL hash.
 */
export function parseRecoveryParams(search: string, hash: string): RecoveryParams {
  const cleanSearch = search.startsWith("?") ? search.slice(1) : search;
  const cleanHash = hash.startsWith("#") ? hash.slice(1) : hash;

  const queryParams = new URLSearchParams(cleanSearch);
  const hashParams = new URLSearchParams(cleanHash);

  const errorDesc =
    queryParams.get("error_description") ||
    hashParams.get("error_description") ||
    queryParams.get("error") ||
    hashParams.get("error");
  if (errorDesc) {
    return { kind: "error", message: errorDesc };
  }

  const code = queryParams.get("code");
  if (code) {
    return { kind: "code", code };
  }

  const tokenHash = queryParams.get("token_hash");
  const queryType = queryParams.get("type");
  if (tokenHash && (!queryType || queryType === "recovery")) {
    return { kind: "token_hash", tokenHash, type: "recovery" };
  }

  const accessToken = hashParams.get("access_token");
  const refreshToken = hashParams.get("refresh_token") || "";
  const hashType = hashParams.get("type");
  if (accessToken && (!hashType || hashType === "recovery")) {
    return { kind: "hash_tokens", accessToken, refreshToken };
  }

  return { kind: "none" };
}

/**
 * Normalizes email address identically across sign-up, sign-in, resend confirmation, and forgot-password.
 */
export function normalizeEmail(email: string): string {
  return (email || "").trim().toLowerCase();
}

export interface PasswordValidationResult {
  isValid: boolean;
  error?: string;
}

/**
 * Validates password length (8-128 chars) and optionally checks password confirmation match.
 */
export function validatePassword(
  password: string,
  confirmPassword?: string
): PasswordValidationResult {
  if (!password || password.length < 8) {
    return {
      isValid: false,
      error: "Password must be at least 8 characters long."
    };
  }

  if (password.length > 128) {
    return {
      isValid: false,
      error: "Password must not exceed 128 characters."
    };
  }

  if (confirmPassword !== undefined && password !== confirmPassword) {
    return {
      isValid: false,
      error: "Passwords do not match. Please re-enter both passwords."
    };
  }

  return { isValid: true };
}

/**
 * Validates display name (at least 2 chars, max 60 chars).
 */
export function validateDisplayName(name: string): { isValid: boolean; error?: string } {
  const trimmed = (name || "").trim();
  if (trimmed.length < 2) {
    return {
      isValid: false,
      error: "Please enter your name (at least 2 characters)."
    };
  }
  if (trimmed.length > 60) {
    return {
      isValid: false,
      error: "Name cannot exceed 60 characters."
    };
  }
  return { isValid: true };
}

/**
 * Strictly sanitizes redirect URL to prevent open redirect vulnerabilities.
 * Ensures target begins with a single '/' and is NOT a protocol-relative '//' or backslash '/\'.
 */
export function sanitizeRedirectUrl(
  target: string | null | undefined,
  fallback = "/account"
): string {
  if (!target || typeof target !== "string") {
    return fallback;
  }

  const trimmed = target.trim();

  // Reject empty string or non-relative paths
  if (!trimmed.startsWith("/")) {
    return fallback;
  }

  // Reject protocol-relative '//' or Windows path separator '/\'
  if (trimmed.startsWith("//") || trimmed.startsWith("/\\")) {
    return fallback;
  }

  // Reject javascript: or data: URIs embedded in path
  if (/^\/[^/]*:/.test(trimmed)) {
    return fallback;
  }

  return trimmed;
}

export interface MappedAuthError {
  message: string;
  isUnconfirmed: boolean;
  isRateLimit: boolean;
  isInvalidCredentials: boolean;
}

/**
 * Maps Supabase GoTrue authentication errors into plain-word, user-friendly copy.
 */
export function mapAuthError(err: unknown): MappedAuthError {
  const rawMessage = (
    err instanceof Error ? err.message : typeof err === "string" ? err : ""
  ).toLowerCase();

  // 1. Email not confirmed
  if (
    rawMessage.includes("email not confirmed") ||
    rawMessage.includes("email_not_confirmed") ||
    rawMessage.includes("not confirmed")
  ) {
    return {
      message: "This email is not confirmed yet. Resend the confirmation email.",
      isUnconfirmed: true,
      isRateLimit: false,
      isInvalidCredentials: false
    };
  }

  // 2. Rate limit / Too many requests
  if (
    rawMessage.includes("rate limit") ||
    rawMessage.includes("over_email_send_rate_limit") ||
    rawMessage.includes("too many requests") ||
    rawMessage.includes("429")
  ) {
    return {
      message: "Too many attempts. Please wait a few minutes before trying again.",
      isUnconfirmed: false,
      isRateLimit: true,
      isInvalidCredentials: false
    };
  }

  // 3. Invalid credentials
  if (
    rawMessage.includes("invalid login credentials") ||
    rawMessage.includes("invalid_credentials") ||
    rawMessage.includes("invalid_grant") ||
    rawMessage.includes("wrong email or password") ||
    rawMessage.includes("invalid password")
  ) {
    return {
      message: "Wrong email or password. Reset your password if you forgot it.",
      isUnconfirmed: false,
      isRateLimit: false,
      isInvalidCredentials: true
    };
  }

  // 4. User already registered
  if (
    rawMessage.includes("user already registered") ||
    rawMessage.includes("already registered")
  ) {
    return {
      message: "An account with this email address already exists. Please sign in instead.",
      isUnconfirmed: false,
      isRateLimit: false,
      isInvalidCredentials: false
    };
  }

  // 5. Token expired or invalid
  if (
    rawMessage.includes("token has expired") ||
    rawMessage.includes("token is expired") ||
    rawMessage.includes("otp expired") ||
    rawMessage.includes("invalid token")
  ) {
    return {
      message: "The verification or reset link has expired. Please request a new one.",
      isUnconfirmed: false,
      isRateLimit: false,
      isInvalidCredentials: false
    };
  }

  // Fallback
  return {
    message: err instanceof Error ? err.message : "Authentication failed. Please verify your details.",
    isUnconfirmed: false,
    isRateLimit: false,
    isInvalidCredentials: false
  };
}
