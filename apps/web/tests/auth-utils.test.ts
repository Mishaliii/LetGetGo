import { describe, it, expect } from "vitest";
import {
  normalizeEmail,
  validatePassword,
  validateDisplayName,
  sanitizeRedirectUrl,
  mapAuthError,
  getSiteUrl,
  getRecoveryRedirectUrl,
  parseRecoveryParams,
  NEUTRAL_SIGNUP_NOTICE
} from "../lib/auth-utils";

describe("auth-utils: normalization and validation", () => {
  it("normalizes email addresses identically", () => {
    expect(normalizeEmail("  Traveler@LetGetGo.Com ")).toBe("traveler@letgetgo.com");
    expect(normalizeEmail("USER@EXAMPLE.COM")).toBe("user@example.com");
    expect(normalizeEmail("")).toBe("");
  });

  it("validates password length (8-128) and confirmation match", () => {
    expect(validatePassword("short").isValid).toBe(false);
    expect(validatePassword("short").error).toContain("at least 8 characters");

    expect(validatePassword("validPass123").isValid).toBe(true);

    // Confirmation mismatch
    const mismatch = validatePassword("validPass123", "differentPass");
    expect(mismatch.isValid).toBe(false);
    expect(mismatch.error).toContain("do not match");

    // Confirmation match
    const match = validatePassword("validPass123", "validPass123");
    expect(match.isValid).toBe(true);
    expect(match.error).toBeUndefined();
  });

  it("validates display name", () => {
    expect(validateDisplayName("").isValid).toBe(false);
    expect(validateDisplayName("A").isValid).toBe(false);
    expect(validateDisplayName("Arun Kumar").isValid).toBe(true);
  });

  it("strictly sanitizes redirect URLs to prevent open redirects", () => {
    expect(sanitizeRedirectUrl("/stays")).toBe("/stays");
    expect(sanitizeRedirectUrl("/transfers/book?id=123")).toBe("/transfers/book?id=123");

    // Open redirects blocked
    expect(sanitizeRedirectUrl("https://evil.com")).toBe("/account");
    expect(sanitizeRedirectUrl("//evil.com")).toBe("/account");
    expect(sanitizeRedirectUrl("/\\evil.com")).toBe("/account");
    expect(sanitizeRedirectUrl("javascript:alert(1)")).toBe("/account");
    expect(sanitizeRedirectUrl(null)).toBe("/account");
  });

  it("maps Supabase GoTrue errors into plain words", () => {
    // 1. email_not_confirmed error code & message
    const unconfirmedCode = mapAuthError(new Error("email_not_confirmed"));
    expect(unconfirmedCode.isUnconfirmed).toBe(true);
    expect(unconfirmedCode.message).toBe("This email is not confirmed yet. Resend the confirmation email.");

    const unconfirmedText = mapAuthError(new Error("Email not confirmed"));
    expect(unconfirmedText.isUnconfirmed).toBe(true);
    expect(unconfirmedText.message).toBe("This email is not confirmed yet. Resend the confirmation email.");

    // 2. invalid_credentials error code & message
    const invalidCredsCode = mapAuthError(new Error("invalid_credentials"));
    expect(invalidCredsCode.isInvalidCredentials).toBe(true);
    expect(invalidCredsCode.message).toBe("Wrong email or password. Reset your password if you forgot it.");

    const invalidCredsText = mapAuthError(new Error("Invalid login credentials"));
    expect(invalidCredsText.isInvalidCredentials).toBe(true);
    expect(invalidCredsText.message).toBe("Wrong email or password. Reset your password if you forgot it.");

    // 3. Rate limiting
    const rateLimit = mapAuthError(new Error("over_email_send_rate_limit: 429"));
    expect(rateLimit.isRateLimit).toBe(true);
    expect(rateLimit.message).toContain("Too many attempts");
  });

  it("resolves getSiteUrl using NEXT_PUBLIC_SITE_URL or canonical default", () => {
    const origEnv = process.env.NEXT_PUBLIC_SITE_URL;
    process.env.NEXT_PUBLIC_SITE_URL = "https://custom-domain.com/";
    expect(getSiteUrl()).toBe("https://custom-domain.com");

    delete process.env.NEXT_PUBLIC_SITE_URL;
    expect(getSiteUrl()).toBe("https://let-get-go.vercel.app");

    process.env.NEXT_PUBLIC_SITE_URL = origEnv;
  });

  it("defines NEUTRAL_SIGNUP_NOTICE to prevent account enumeration", () => {
    expect(NEUTRAL_SIGNUP_NOTICE).toBe(
      "If this email is new, check your inbox. If you already have an account, sign in or reset your password."
    );
  });

  it("builds recovery redirect URL directly to /reset-password using NEXT_PUBLIC_SITE_URL", () => {
    const origEnv = process.env.NEXT_PUBLIC_SITE_URL;
    process.env.NEXT_PUBLIC_SITE_URL = "https://letgetgo.com/";
    expect(getRecoveryRedirectUrl()).toBe("https://letgetgo.com/reset-password");
    expect(getRecoveryRedirectUrl("https://staging.letgetgo.com/")).toBe(
      "https://staging.letgetgo.com/reset-password"
    );
    process.env.NEXT_PUBLIC_SITE_URL = origEnv;
  });

  it("parses PKCE ?code=, ?token_hash=&type=recovery, URL hash tokens, and recovery errors", () => {
    expect(parseRecoveryParams("?code=abc-123", "")).toEqual({
      kind: "code",
      code: "abc-123"
    });

    expect(parseRecoveryParams("?token_hash=th-xyz&type=recovery", "")).toEqual({
      kind: "token_hash",
      tokenHash: "th-xyz",
      type: "recovery"
    });

    expect(
      parseRecoveryParams(
        "",
        "#access_token=jwt-access&refresh_token=jwt-refresh&type=recovery"
      )
    ).toEqual({
      kind: "hash_tokens",
      accessToken: "jwt-access",
      refreshToken: "jwt-refresh"
    });

    expect(
      parseRecoveryParams("", "#error=access_denied&error_description=Email+link+is+invalid")
    ).toEqual({
      kind: "error",
      message: "Email link is invalid"
    });

    expect(parseRecoveryParams("", "")).toEqual({ kind: "none" });
  });
});
