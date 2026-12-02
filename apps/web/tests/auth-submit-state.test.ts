import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import { getUserInitials } from "../lib/use-auth-submit-state";

describe("Slice C14j: Auth Submit State Helpers & PillButton Reduced Motion", () => {
  it("computes initials accurately from full names and email addresses", () => {
    expect(getUserInitials("Ananya Nair")).toBe("AN");
    expect(getUserInitials("arun.kumar@example.com")).toBe("AK");
    expect(getUserInitials("meera@example.com")).toBe("ME");
    expect(getUserInitials("")).toBe("U");
  });

  it("wires aria-busy, aria-live, 4s slow feedback, and redirect lock on auth pages", () => {
    for (const relPath of [
      "app/sign-in/page.tsx",
      "app/sign-up/page.tsx",
      "app/forgot-password/page.tsx",
      "app/reset-password/page.tsx"
    ]) {
      const source = fs.readFileSync(path.resolve(process.cwd(), relPath), "utf8");
      expect(source).toContain("aria-busy={isBusy}");
      expect(source).toContain("AuthSubmitFeedback");
      expect(source).toContain("disabled={isBusy}");
      expect(source).toContain("slowThresholdMs: 4000");
    }

    const signInSrc = fs.readFileSync(path.resolve(process.cwd(), "app/sign-in/page.tsx"), "utf8");
    expect(signInSrc).toContain("Signing in...");
    expect(signInSrc).toContain("Signed in. Opening your account...");
    expect(signInSrc).toContain("router.prefetch");
  });

  it("hides animated spinner under prefers-reduced-motion in PillButton", () => {
    const pillButtonSrc = fs.readFileSync(
      path.resolve(process.cwd(), "../../packages/ui/src/components/pill-button.tsx"),
      "utf8"
    );
    expect(pillButtonSrc).toContain("motion-reduce:hidden");
  });
});
