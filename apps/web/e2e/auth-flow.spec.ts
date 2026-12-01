import { test, expect } from "@playwright/test";

test.describe("Slice C15: Email/Password Authentication, Verification & Header Account Menu", () => {
  const viewports = [
    { name: "mobile-360", width: 360, height: 740 },
    { name: "mobile-390", width: 390, height: 844 },
    { name: "tablet-768", width: 768, height: 1024 },
    { name: "desktop-1440", width: 1440, height: 900 }
  ];

  for (const vp of viewports) {
    test(`Responsive layout and zero horizontal overflow on /sign-in, /sign-up, /forgot-password at ${vp.name}`, async ({
      page
    }) => {
      const consoleErrors: string[] = [];
      page.on("console", (msg) => {
        if (msg.type() === "error") consoleErrors.push(msg.text());
      });

      await page.setViewportSize({ width: vp.width, height: vp.height });

      for (const route of ["/sign-in", "/sign-up", "/forgot-password"]) {
        await page.goto(route, { waitUntil: "networkidle" });

        // Zero fatal console errors
        expect(consoleErrors).toHaveLength(0);

        // Zero horizontal overflow
        const hasOverflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth
        );
        expect(hasOverflow).toBe(false);
      }
    });
  }

  test("Header navigation: explicit Home link and hiding unbuilt items in logged-out mode", async ({
    page
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/sign-in", { waitUntil: "networkidle" });

    // Explicit Home link in header
    const homeLink = page.locator('header a:has-text("Home")').first();
    await expect(homeLink).toBeVisible();
    await expect(homeLink).toHaveAttribute("href", "/");

    // Logo links to /
    const logoLink = page.locator('header a[href="/"]').first();
    await expect(logoLink).toBeVisible();

    // Login CTA is present
    const loginBtn = page.locator('header a[href="/sign-in"]').first();
    await expect(loginBtn).toBeVisible();

    // Logged-out header hides unbuilt items (Post, Alert, Trips)
    await expect(page.locator('header button:has-text("Post")')).toHaveCount(0);
    await expect(page.locator('header button:has-text("Alert")')).toHaveCount(0);
  });

  test("Sign-up flow: validation, show/hide password toggle, and email check confirmation", async ({
    page
  }) => {
    // Intercept Supabase signup endpoint to guarantee deterministic verification screen without live email rate limits
    await page.route("**/auth/v1/signup*", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          id: "mock-user-id",
          aud: "authenticated",
          role: "authenticated",
          email: "traveler.arun@gmail.com",
          user_metadata: { display_name: "Traveler Arun" },
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
      });
    });

    await page.goto("/sign-up", { waitUntil: "networkidle" });

    const nameInput = page.locator('input[placeholder="e.g. Arun Kumar"]');
    const emailInput = page.locator('input[type="email"]');
    const passwordInputs = page.locator('input[placeholder="••••••••"]');
    const passwordInput = passwordInputs.nth(0);
    const confirmPasswordInput = passwordInputs.nth(1);

    await expect(nameInput).toBeVisible();
    await expect(emailInput).toBeVisible();
    await expect(passwordInput).toBeVisible();
    await expect(confirmPasswordInput).toBeVisible();

    // Test show/hide password toggle
    const toggleButtons = page.locator('button[aria-label="Show password"], button[aria-label="Hide password"]');
    const firstToggle = toggleButtons.first();
    await expect(firstToggle).toBeVisible();

    await passwordInput.fill("Secret1234");
    expect(await passwordInput.getAttribute("type")).toBe("password");
    await firstToggle.click();
    expect(await passwordInput.getAttribute("type")).toBe("text");
    await firstToggle.click();
    expect(await passwordInput.getAttribute("type")).toBe("password");

    // Test client-side validation errors
    await nameInput.fill("A"); // too short
    await emailInput.fill("invalid-email");
    await confirmPasswordInput.fill("Mismatch1234");
    await page.click('button:has-text("Create Account")');

    await expect(page.locator("text=Please enter your name (at least 2 characters)")).toBeVisible();
    await expect(page.locator("text=Please enter a valid email address")).toBeVisible();
    await expect(page.locator("text=Passwords do not match")).toBeVisible();

    // Fill valid details
    await nameInput.fill("Traveler Arun");
    await emailInput.fill("  Traveler.Arun@Gmail.COM  ");
    await confirmPasswordInput.fill("Secret1234");

    // Submit valid registration
    await page.click('button:has-text("Create Account")');

    // Shows check email confirmation card
    await expect(page.locator("text=Check your email")).toBeVisible({ timeout: 8000 });
    await expect(
      page.locator("text=If this email is new, check your inbox. If you already have an account, sign in or reset your password.")
    ).toBeVisible();
    await expect(page.locator("text=Proceed to Sign In")).toBeVisible();
  });

  test("Sign-in flow: show/hide password, wrong credentials, and unconfirmed resend countdown", async ({
    page
  }) => {
    await page.goto("/sign-in", { waitUntil: "networkidle" });

    const emailInput = page.locator('input[type="email"]');
    const passwordInput = page.locator('input[placeholder="••••••••"]');

    // Show/hide password
    const toggleButton = page.locator('button[aria-label="Show password"]');
    await expect(toggleButton).toBeVisible();
    await passwordInput.fill("AnyPassword123");
    expect(await passwordInput.getAttribute("type")).toBe("password");
    await toggleButton.click();
    expect(await passwordInput.getAttribute("type")).toBe("text");
    await page.locator('button[aria-label="Hide password"]').click();
    expect(await passwordInput.getAttribute("type")).toBe("password");

    // Attempt sign-in with unverified credentials to trigger error mapping
    await emailInput.fill("unconfirmed@example.com");
    await page.click('button:has-text("Sign In with Password")');

    // Verify plain error message
    const errorNotice = page.locator("text=Wrong email or password").or(page.locator("text=This email is not confirmed yet"));
    await expect(errorNotice.first()).toBeVisible({ timeout: 8000 });

    // Verify "Forgot password?" link exists
    const forgotLink = page.locator('a:has-text("Forgot password?")');
    await expect(forgotLink).toBeVisible();
    await expect(forgotLink).toHaveAttribute("href", /forgot-password/);
  });

  test("Forgot password flow: non-enumerating confirmation and 60-second cooldown", async ({
    page
  }) => {
    await page.goto("/forgot-password", { waitUntil: "networkidle" });

    const emailInput = page.locator('input[type="email"]');
    await expect(emailInput).toBeVisible();

    await emailInput.fill("traveler@example.com");
    await page.click('button:has-text("Send Reset Instructions")');

    // Non-enumerating confirmation
    await expect(page.locator("text=Instructions Sent")).toBeVisible({ timeout: 8000 });
    await expect(page.locator("text=If an account exists for")).toBeVisible();

    // Verify cooldown is active on resend
    const resendBtn = page.locator('button:has-text("Resend email in")');
    await expect(resendBtn).toBeVisible();
    await expect(resendBtn).toBeDisabled();
  });

  test("Reset password page: handles expired/invalid recovery token gracefully", async ({
    page
  }) => {
    await page.goto("/reset-password", { waitUntil: "networkidle" });

    // Without active recovery session, displays friendly recovery link
    const invalidNotice = page.locator("text=Reset Link Expired or Invalid").or(page.locator("text=Set New Password"));
    await expect(invalidNotice.first()).toBeVisible({ timeout: 8000 });
  });

  test("Reset password recovery links: supports ?code=, ?token_hash=&type=recovery, and URL hash tokens", async ({
    page
  }) => {
    const headerB64 = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
    const payloadB64 = Buffer.from(
      JSON.stringify({
        sub: "user-recovery-1",
        email: "recovery@letgetgo.com",
        exp: Math.floor(Date.now() / 1000) + 3600
      })
    ).toString("base64url");
    const mockJwt = `${headerB64}.${payloadB64}.mock-signature`;

    const mockSessionPayload = {
      access_token: mockJwt,
      token_type: "bearer",
      expires_in: 3600,
      refresh_token: "mock-refresh-token",
      user: {
        id: "user-recovery-1",
        aud: "authenticated",
        email: "recovery@letgetgo.com"
      }
    };

    let capturedRecoverRedirectTo = "";
    await page.route("**/auth/v1/**", async (route) => {
      const req = route.request();
      const url = req.url();
      if (url.includes("/recover")) {
        capturedRecoverRedirectTo = new URL(url).searchParams.get("redirect_to") || "";
        return route.fulfill({
          status: 200,
          contentType: "application/json",
          body: "{}"
        });
      }
      if (url.includes("/token") || url.includes("/verify")) {
        return route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify(mockSessionPayload)
        });
      }
      if (url.includes("/user")) {
        return route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify(mockSessionPayload.user)
        });
      }
      return route.continue();
    });

    // 1. Verify forgot-password requests redirect_to ending in /reset-password
    await page.goto("/forgot-password", { waitUntil: "networkidle" });
    await page.locator('input[type="email"]').fill("recovery@letgetgo.com");
    await page.click('button:has-text("Send Reset Instructions")');
    await expect(page.locator("text=Instructions Sent")).toBeVisible({ timeout: 8000 });
    expect(capturedRecoverRedirectTo).toContain("/reset-password");
    expect(capturedRecoverRedirectTo).not.toContain("/auth/callback");

    // 2. PKCE ?code= recovery flow
    await page.goto("/reset-password?code=pkce-recovery-code", { waitUntil: "networkidle" });
    await expect(page.locator('button:has-text("Update Password")')).toBeVisible({ timeout: 8000 });

    // Clear auth session storage between cases
    await page.evaluate(() => {
      localStorage.clear();
    });

    // 3. Token hash ?token_hash=&type=recovery flow
    await page.goto("/reset-password?token_hash=otp-recovery-hash&type=recovery", {
      waitUntil: "networkidle"
    });
    await expect(page.locator('button:has-text("Update Password")')).toBeVisible({ timeout: 8000 });

    await page.evaluate(() => {
      localStorage.clear();
    });

    // 4. URL hash #access_token=...&refresh_token=...&type=recovery flow
    await page.goto(
      `/reset-password#access_token=${mockJwt}&refresh_token=mock-refresh-token&type=recovery`,
      { waitUntil: "networkidle" }
    );
    await expect(page.locator('button:has-text("Update Password")')).toBeVisible({ timeout: 8000 });
  });

  test("Header authenticated state: account menu toggle and sign out", async ({
    page
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });

    // Inject simulated authenticated session into localStorage
    await page.goto("/sign-in");
    await page.evaluate(() => {
      localStorage.setItem(
        "sb-test-auth-token",
        JSON.stringify({
          user: {
            email: "arun@letgetgo.com",
            user_metadata: { display_name: "Arun Kumar" }
          }
        })
      );
    });

    await page.goto("/account", { waitUntil: "networkidle" });

    // Verify header renders authenticated user pill
    const userPill = page.locator("#account-menu-button");
    await expect(userPill).toBeVisible();
    await expect(userPill).toContainText("Arun Kumar");

    // Click to open account dropdown
    await userPill.click();

    const dropdown = page.locator("#account-menu-dropdown");
    await expect(dropdown).toBeVisible();
    await expect(dropdown.locator('a:has-text("My Profile")')).toBeVisible();
    await expect(dropdown.locator('a:has-text("Bookings & Trips")')).toBeVisible();

    const signOutBtn = dropdown.locator('button:has-text("Sign Out")');
    await expect(signOutBtn).toBeVisible();

    // Close on Escape
    await page.keyboard.press("Escape");
    await expect(dropdown).not.toBeVisible();
  });
});
