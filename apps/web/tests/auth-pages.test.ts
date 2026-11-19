import { describe, it, expect } from "vitest";
import SignInPage from "../app/sign-in/page";
import SignUpPage from "../app/sign-up/page";
import AccountPage from "../app/account/page";

describe("Page 8 & 9: Auth and Account Component Sanity", () => {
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
});
