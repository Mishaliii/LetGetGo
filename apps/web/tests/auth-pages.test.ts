import { describe, it, expect } from "vitest";
import SignInPage from "../app/sign-in/page";
import SignUpPage from "../app/sign-up/page";
import AccountPage from "../app/account/page";
import ForgotPasswordPage from "../app/forgot-password/page";
import ResetPasswordPage from "../app/reset-password/page";
import AuthConfirmedPage from "../app/auth/confirmed/page";

describe("Auth and Account Page Component Sanity", () => {
  it("exports SignInPage as a valid React component", () => {
    expect(SignInPage).toBeDefined();
    expect(typeof SignInPage).toBe("function");
  });

  it("exports SignUpPage as a valid React component", () => {
    expect(SignUpPage).toBeDefined();
    expect(typeof SignUpPage).toBe("function");
  });

  it("exports AccountPage as a valid React component", () => {
    expect(AccountPage).toBeDefined();
    expect(typeof AccountPage).toBe("function");
  });

  it("exports ForgotPasswordPage as a valid React component", () => {
    expect(ForgotPasswordPage).toBeDefined();
    expect(typeof ForgotPasswordPage).toBe("function");
  });

  it("exports ResetPasswordPage as a valid React component", () => {
    expect(ResetPasswordPage).toBeDefined();
    expect(typeof ResetPasswordPage).toBe("function");
  });

  it("exports AuthConfirmedPage as a valid React component", () => {
    expect(AuthConfirmedPage).toBeDefined();
    expect(typeof AuthConfirmedPage).toBe("function");
  });
});
