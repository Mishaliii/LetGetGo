import { describe, it, expect } from "vitest";
import { NextRequest } from "next/server";
import {
  normalizeEmail,
  validatePassword,
  validateDisplayName,
  sanitizeRedirectUrl,
  mapAuthError,
  getSiteUrl,
  getRecoveryRedirectUrl,
  parseRecoveryParams,
  passwordSchema,
  getPasswordChecklist,
  NEUTRAL_SIGNUP_NOTICE
} from "../lib/auth-utils";
import { POST as validatePasswordPost } from "../app/api/auth/validate-password/route";

describe("auth-utils: normalization and validation", () => {
  it("normalizes email addresses identically", () => {
    expect(normalizeEmail("  Traveler@LetGetGo.Com ")).toBe("traveler@letgetgo.com");
    expect(normalizeEmail("USER@EXAMPLE.COM")).toBe("user@example.com");
    expect(normalizeEmail("")).toBe("");
  });

  it("validates password length (8-72), letter, number, no edge spaces, not common, and confirmation match", () => {
    // Too short (< 8)
    const tooShort = validatePassword("Abc1234");
    expect(tooShort.isValid).toBe(false);
    expect(tooShort.error).toContain("at least 8 characters");

    // Too long (> 72)
    const tooLong = validatePassword(`A1${"x".repeat(71)}`);
    expect(tooLong.isValid).toBe(false);
    expect(tooLong.error).toContain("not exceed 72 characters");

    // No number
    const noNumber = validatePassword("Abcdefgh");
    expect(noNumber.isValid).toBe(false);
    expect(noNumber.error).toContain("number");

    // No letter
    const noLetter = validatePassword("2468135790");
    expect(noLetter.isValid).toBe(false);
    expect(noLetter.error).toContain("letter");

    // Leading / trailing spaces
    const leadingSpace = validatePassword(" Secret1234");
    expect(leadingSpace.isValid).toBe(false);
    expect(leadingSpace.error).toContain("spaces");

    const trailingSpace = validatePassword("Secret1234 ");
    expect(trailingSpace.isValid).toBe(false);
    expect(trailingSpace.error).toContain("spaces");

    // Common passwords
    for (const weak of ["123456789", "password1", "qwerty123", "Password1"]) {
      const common = validatePassword(weak);
      expect(common.isValid).toBe(false);
      expect(common.error).toContain("common password");
    }

    // Valid passwords (up to 72 chars)
    expect(validatePassword("validPass123").isValid).toBe(true);
    expect(validatePassword(`A1${"x".repeat(70)}`).isValid).toBe(true);
    expect(passwordSchema.safeParse("KeralaTrip2026").success).toBe(true);

    // Checklist evaluates each rule individually
    const partialChecklist = getPasswordChecklist("abcdefg");
    expect(partialChecklist.find((r) => r.id === "minLength")?.met).toBe(false);
    expect(partialChecklist.find((r) => r.id === "hasLetter")?.met).toBe(true);
    expect(partialChecklist.find((r) => r.id === "hasNumber")?.met).toBe(false);

    // Confirmation mismatch
    const mismatch = validatePassword("validPass123", "differentPass1");
    expect(mismatch.isValid).toBe(false);
    expect(mismatch.error).toContain("do not match");

    // Confirmation match
    const match = validatePassword("validPass123", "validPass123");
    expect(match.isValid).toBe(true);
    expect(match.error).toBeUndefined();
  });

  it("enforces identical Zod password rules in server POST /api/auth/validate-password", async () => {
    const weakReq = new NextRequest("http://localhost:3000/api/auth/validate-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: "password1" })
    });
    const weakRes = await validatePasswordPost(weakReq);
    expect(weakRes.status).toBe(400);
    const weakJson = await weakRes.json();
    expect(weakJson.valid).toBe(false);

    const strongReq = new NextRequest("http://localhost:3000/api/auth/validate-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: "KeralaTrip2026" })
    });
    const strongRes = await validatePasswordPost(strongReq);
    expect(strongRes.status).toBe(200);
    const strongJson = await strongRes.json();
    expect(strongJson.valid).toBe(true);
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
