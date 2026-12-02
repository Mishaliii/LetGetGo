import { test, expect } from "@playwright/test";
import fs from "fs";
import path from "path";

const SCREENSHOT_DIR = path.resolve(
  "C:/Users/muham/.gemini/antigravity/brain/cab4c9d5-6068-46eb-a1e2-cd38ef0eb1e8/screenshots"
);

function loadWebEnv(): Record<string, string> {
  const result: Record<string, string> = {};
  const candidates = [
    path.resolve(process.cwd(), ".env.local"),
    path.resolve(process.cwd(), "../../.env.local")
  ];
  for (const p of candidates) {
    if (!fs.existsSync(p)) continue;
    for (const rawLine of fs.readFileSync(p, "utf8").split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith("#") || !line.includes("=")) continue;
      const idx = line.indexOf("=");
      const k = line.slice(0, idx).trim();
      const v = line.slice(idx + 1).trim().replace(/^['"]|['"]$/g, "");
      if (!result[k]) result[k] = v;
    }
  }
  return result;
}

test.describe("Slice C14j: Sign-in Feedback & Single-Screen Account Layout", () => {
  test("Sign-in shows busy state, aria-busy, aria-live, 4s slow message under throttling, error focus recovery, and locked redirect text", async ({
    page
  }) => {
    await page.setViewportSize({ width: 1440, height: 800 });
    await page.goto("/sign-in", { waitUntil: "networkidle" });

    // 1. Capture "after" /sign-in screenshots at 1440, 768, 360
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "c14j-after-signin-1440px.png"), fullPage: true });
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "c14j-after-signin-768px.png"), fullPage: true });
    await page.setViewportSize({ width: 360, height: 800 });
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "c14j-after-signin-360px.png"), fullPage: true });
    await page.setViewportSize({ width: 1440, height: 800 });

    // 2. Intercept Supabase sign-in to simulate a slow 4.5s invalid-credentials response
    await page.route("**/auth/v1/token*", async (route) => {
      await new Promise((r) => setTimeout(r, 4500));
      await route.fulfill({
        status: 400,
        contentType: "application/json",
        body: JSON.stringify({
          error: "invalid_grant",
          error_code: "invalid_credentials",
          error_description: "Invalid login credentials"
        })
      });
    });

    const emailInput = page.locator("#signin-email");
    const passwordInput = page.locator("#signin-password");
    const form = page.locator("main form");

    await emailInput.fill("slow-user@example.com");
    await passwordInput.fill("WrongPass123!");

    await page.getByRole("button", { name: "Sign In with Password" }).click();

    // Immediately verify disabled inputs, aria-busy, button text "Signing in...", aria-live
    await expect(form).toHaveAttribute("aria-busy", "true");
    await expect(emailInput).toBeDisabled();
    await expect(passwordInput).toBeDisabled();
    const busyBtn = page.getByRole("button", { name: "Signing in..." });
    await expect(busyBtn).toBeDisabled();
    await expect(page.locator('[role="status"][aria-live="polite"]').first()).toContainText("Signing in");

    // Verify prefers-reduced-motion hides animated spinner and leaves static text
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(busyBtn.locator("svg")).toBeHidden();
    await expect(busyBtn).toContainText("Signing in...");
    await page.emulateMedia({ reducedMotion: "no-preference" });

    // Wait >4s for slow-connection helper text under button
    await expect(page.getByTestId("auth-slow-notice")).toHaveText(
      "Still working. This can take a few seconds on a slow connection.",
      { timeout: 6000 }
    );

    // On failure: form re-enabled, email preserved, error focused
    await expect(emailInput).toBeEnabled({ timeout: 5000 });
    await expect(emailInput).toHaveValue("slow-user@example.com");
    const errorBox = page.locator("#signin-form-error");
    await expect(errorBox).toBeVisible();
    await expect(errorBox).toBeFocused();
  });

  test("Sign-in keeps button disabled with 'Signed in. Opening your account...' during transition and /account has zero page scroll on 1440x800 and 768x1024", async ({
    page
  }) => {
    const env = loadWebEnv();
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_SERVICE_ROLE_KEY;
    test.skip(!supabaseUrl || !serviceRoleKey, "Supabase credentials required for live /account test");

    const testEmail = `c14j.account.${Date.now()}@example.com`;
    const testPassword = "KeralaTest2026!";
    let userId: string | null = null;

    const createRes = await fetch(`${supabaseUrl}/auth/v1/admin/users`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${serviceRoleKey}`,
        apikey: serviceRoleKey!,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email: testEmail,
        password: testPassword,
        email_confirm: true,
        user_metadata: { display_name: "Ananya Nair" }
      })
    });
    expect(createRes.ok).toBe(true);
    const createdUser = (await createRes.json()) as { id: string };
    userId = createdUser.id;

    try {
      await page.setViewportSize({ width: 1440, height: 800 });
      await page.goto("/sign-in", { waitUntil: "networkidle" });

      await page.locator("#signin-email").fill(testEmail);
      await page.locator("#signin-password").fill(testPassword);

      // Slow /account RSC fetch slightly so we can observe the locked redirecting button state cleanly
      await page.route("**/account*", async (route) => {
        await new Promise((r) => setTimeout(r, 600));
        await route.continue();
      });

      const signInBtn = page.getByRole("button", { name: "Sign In with Password" });
      await signInBtn.click();

      const redirectingBtn = page.getByRole("button", { name: "Signed in. Opening your account..." });
      await expect(redirectingBtn).toBeVisible({ timeout: 10000 });
      await expect(redirectingBtn).toBeDisabled();

      await page.waitForURL((u) => u.pathname === "/account", { timeout: 15000 });
      await expect(page.getByRole("heading", { name: "Hello, Ananya Nair." })).toBeVisible();

      // Verify zero page scroll at 1440 x 800
      await page.setViewportSize({ width: 1440, height: 800 });
      const metrics1440 = await page.evaluate(() => ({
        scrollHeight: document.documentElement.scrollHeight,
        innerHeight: window.innerHeight,
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth
      }));
      expect(metrics1440.scrollHeight).toBeLessThanOrEqual(metrics1440.innerHeight);
      expect(metrics1440.scrollWidth).toBeLessThanOrEqual(metrics1440.innerWidth);
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, "c14j-after-account-1440px.png"), fullPage: true });

      // Verify zero page scroll at 768 x 1024
      await page.setViewportSize({ width: 768, height: 1024 });
      const metrics768 = await page.evaluate(() => ({
        scrollHeight: document.documentElement.scrollHeight,
        innerHeight: window.innerHeight,
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth
      }));
      expect(metrics768.scrollHeight).toBeLessThanOrEqual(metrics768.innerHeight);
      expect(metrics768.scrollWidth).toBeLessThanOrEqual(metrics768.innerWidth);
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, "c14j-after-account-768px.png"), fullPage: true });

      // Verify 360px shows greeting and horizontal tabs in first screen without horizontal overflow
      await page.setViewportSize({ width: 360, height: 800 });
      const firstScreen360 = await page.evaluate(() => {
        const heading = document.querySelector("h1");
        const tablist = document.querySelector('[role="tablist"]');
        const hRect = heading?.getBoundingClientRect();
        const tRect = tablist?.getBoundingClientRect();
        return {
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
          headingBottom: hRect?.bottom ?? 9999,
          tabsBottom: tRect?.bottom ?? 9999
        };
      });
      expect(firstScreen360.scrollWidth).toBeLessThanOrEqual(firstScreen360.innerWidth);
      expect(firstScreen360.headingBottom).toBeLessThanOrEqual(800);
      expect(firstScreen360.tabsBottom).toBeLessThanOrEqual(800);
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, "c14j-after-account-360px.png"), fullPage: true });
    } finally {
      if (userId) {
        await fetch(`${supabaseUrl}/auth/v1/admin/users/${userId}`, {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${serviceRoleKey}`,
            apikey: serviceRoleKey!
          }
        });
      }
    }
  });
});
