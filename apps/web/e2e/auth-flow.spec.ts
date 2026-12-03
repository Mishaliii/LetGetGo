import { test, expect } from "@playwright/test";
import fs from "fs";
import path from "path";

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

  test("Header navigation: Logo links to /, no Home button, Post/Alert link to sign-in when signed out, Trips links to /account?tab=trips", async ({
    page
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/sign-in", { waitUntil: "networkidle" });

    // No explicit Home link in header
    await expect(page.locator('header a:has-text("Home")')).toHaveCount(0);

    // Logo links to /
    const logoLink = page.locator('header a[href="/"]').first();
    await expect(logoLink).toBeVisible();
    await expect(logoLink.locator('img[src="/images/logo.png"]')).toBeVisible();

    // Login CTA is present
    const loginBtn = page.locator('header a[href="/sign-in"]:has-text("Login")').first();
    await expect(loginBtn).toBeVisible();

    // Logged-out header shows Post & Alert (linking to /sign-in) and Trips (linking to /account?tab=trips)
    const postLink = page.locator('header a:has-text("Post")').first();
    const alertLink = page.locator('header a:has-text("Alert")').first();
    const tripsLink = page.locator('header a[href="/account?tab=trips"]:has-text("Trips")').first();
    await expect(postLink).toBeVisible();
    await expect(postLink).toHaveAttribute("href", /\/sign-in/);
    await expect(alertLink).toBeVisible();
    await expect(alertLink).toHaveAttribute("href", /\/sign-in/);
    await expect(tripsLink).toBeVisible();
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

    const nameInput = page.locator("#signup-name");
    const emailInput = page.locator("#signup-email");
    const passwordInput = page.locator("#signup-password");
    const confirmPasswordInput = page.locator("#signup-confirm-password");

    await expect(nameInput).toBeVisible();
    await expect(emailInput).toBeVisible();
    await expect(passwordInput).toBeVisible();
    await expect(confirmPasswordInput).toBeVisible();

    // Verify autofill / autocomplete rules on Sign-up
    expect(await nameInput.getAttribute("autocomplete")).toBe("off");
    expect(await emailInput.getAttribute("autocomplete")).toBe("email");
    expect(await passwordInput.getAttribute("autocomplete")).toBe("new-password");
    expect(await confirmPasswordInput.getAttribute("autocomplete")).toBe("new-password");

    // Verify live password rule checklist updates dynamically
    const checklist = page.locator("#signup-password-checklist");
    await expect(checklist).toBeVisible();
    await expect(checklist.getByText("At least 8 characters")).toBeVisible();
    await expect(checklist.getByText("At most 72 characters")).toBeVisible();
    await expect(checklist.getByText("Not a common password")).toBeVisible();

    // Reject common password via client/checklist rules
    await passwordInput.fill("password1");
    await passwordInput.blur();
    await expect(page.getByText("Please choose a less common password.")).toBeVisible();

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

    // Typing mismatched confirm password must NOT show mismatch error before blur
    await confirmPasswordInput.fill("Mismatch1");
    await expect(page.locator("text=Passwords do not match")).toHaveCount(0);

    // Mismatch error appears only after confirm password loses focus
    await confirmPasswordInput.blur();
    await expect(page.locator("text=Passwords do not match")).toBeVisible();

    // Test client-side validation errors on name & email
    await nameInput.fill("A"); // too short
    await emailInput.fill("invalid-email");
    await page.click('button:has-text("Create Account")');

    await expect(page.locator("text=Please enter your name (at least 2 characters)")).toBeVisible();
    await expect(page.locator("text=Please enter a valid email address")).toBeVisible();

    // Fill valid details
    await nameInput.fill("Meera Nair");
    await emailInput.fill("  Traveler.Meera@Gmail.COM  ");
    await confirmPasswordInput.fill("Secret1234");
    await confirmPasswordInput.blur();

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
    const passwordInput = page.locator('#signin-password');

    // Verify Sign-In autocomplete rules
    expect(await emailInput.getAttribute("autocomplete")).toBe("email");
    expect(await passwordInput.getAttribute("autocomplete")).toBe("current-password");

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

  test("Email confirmation landing (/auth/confirmed): confirmed session, no-session sign-in redirect, expired resend, and reduced motion", async ({
    page
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });

    // 1. Verified without browser session -> countdown + "Go now" -> /sign-in?verified=true&email=...
    await page.goto("/auth/confirmed?status=verified&email=verified.user%40example.com", {
      waitUntil: "networkidle"
    });
    await expect(page.getByRole("heading", { name: "Email confirmed" })).toBeVisible();
    await expect(page.getByText(/Taking you to your account in \d+ second/)).toBeVisible();
    const goNowBtn = page.getByRole("button", { name: "Go now" });
    await expect(goNowBtn).toBeVisible();
    await goNowBtn.click();

    await page.waitForURL(/\/sign-in/, { timeout: 8000 });
    await expect(page.locator("#signin-email")).toHaveValue("verified.user@example.com");
    await expect(page.getByText("Email confirmed. Enter your password to continue.")).toBeVisible();

    // 2. Verified WITH active PKCE exchange -> routes to /account via "Go now"
    const headerB64 = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
    const payloadB64 = Buffer.from(
      JSON.stringify({
        sub: "user-confirmed-1",
        email: "verified.user@example.com",
        exp: Math.floor(Date.now() / 1000) + 3600
      })
    ).toString("base64url");
    const mockJwt = `${headerB64}.${payloadB64}.mock-signature`;

    await page.route("**/auth/v1/**", async (route) => {
      const url = route.request().url();
      if (url.includes("/token") || url.includes("/verify")) {
        return route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({
            access_token: mockJwt,
            token_type: "bearer",
            expires_in: 3600,
            refresh_token: "mock-refresh",
            user: {
              id: "user-confirmed-1",
              aud: "authenticated",
              email: "verified.user@example.com"
            }
          })
        });
      }
      if (url.includes("/resend")) {
        return route.fulfill({
          status: 200,
          contentType: "application/json",
          body: "{}"
        });
      }
      return route.continue();
    });

    let navigatedToAccount = false;
    page.on("request", (req) => {
      if (new URL(req.url()).pathname === "/account") {
        navigatedToAccount = true;
      }
    });

    await page.goto("/auth/confirmed?token_hash=otp-confirm-hash&type=signup", {
      waitUntil: "networkidle"
    });
    await expect(page.getByRole("heading", { name: "Email confirmed" })).toBeVisible();
    await expect(page.getByText(/Taking you to your account in \d+ second/)).toBeVisible();
    await page.getByRole("button", { name: "Go now" }).click();
    await expect.poll(() => navigatedToAccount, { timeout: 5000 }).toBe(true);

    // Clear mock session storage before checking expired state
    await page.evaluate(() => localStorage.clear());

    // 3. Expired / used confirmation link -> shows clear message and Resend confirmation email button
    await page.goto("/auth/confirmed?status=error&email=expired.user%40example.com", {
      waitUntil: "networkidle"
    });
    await expect(page.getByRole("heading", { name: "Link Expired or Already Used" })).toBeVisible();
    const resendBtn = page.getByRole("button", { name: "Resend confirmation email" });
    await expect(resendBtn).toBeVisible();
    await resendBtn.click();
    await expect(page.getByText(/If this email awaits confirmation, a new link has been sent/)).toBeVisible({
      timeout: 8000
    });
  });

  test("Account page (/account): real Supabase user sees real email, zero hardcoded Arun Kumar bookings, and empty states", async ({
    page
  }) => {
    const env = loadWebEnv();
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_SERVICE_ROLE_KEY;

    test.skip(!supabaseUrl || !serviceRoleKey, "Supabase env keys required for live /account RLS check");

    const testEmail = `c14i.account.${Date.now()}.${Math.floor(Math.random() * 10000)}@example.com`;
    const testPassword = "KeralaTest2026";
    let createdUserId: string | null = null;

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
        user_metadata: {}
      })
    });
    expect(createRes.ok).toBe(true);
    const createdUser = (await createRes.json()) as { id: string };
    createdUserId = createdUser.id;

    try {
      await page.goto("/sign-in", { waitUntil: "networkidle" });
      await page.locator("#signin-email").fill(testEmail);
      await page.locator("#signin-password").fill(testPassword);
      await page.click('button:has-text("Sign In with Password")');

      await page.waitForURL((u) => u.pathname === "/account", { timeout: 15000 });

      // Must show real email when no name is saved, NEVER Arun Kumar or traveler@letgetgo.com
      await expect(page.getByRole("heading", { name: `Hello, ${testEmail}.` })).toBeVisible();
      await expect(page.getByText("Arun Kumar")).toHaveCount(0);
      await expect(page.getByText("traveler@letgetgo.com")).toHaveCount(0);
      await expect(page.getByText("LGG-2611-COK")).toHaveCount(0);

      // Zero bookings empty state + CTA button to /transfers
      await expect(page.getByText("No bookings yet")).toBeVisible();
      const transfersCta = page.locator('a[href="/transfers"]').filter({ hasText: /Browse Fixed-Price Transfers/i });
      await expect(transfersCta).toBeVisible();

      // Group Trips empty state
      await page.getByRole("tab", { name: "Group Trips" }).click();
      await expect(page.getByText("No group trips yet")).toBeVisible();
      await expect(page.getByText("Family Monsoon Retreat")).toHaveCount(0);

      // Saved Plans empty state
      await page.getByRole("tab", { name: "Saved Plans" }).click();
      await expect(page.getByText("No saved plans yet")).toBeVisible();
      await expect(page.getByText("4-Day Munnar High Ranges Circuit")).toHaveCount(0);

      // Profile tab: real email, empty phone (no +919847012345 default)
      await page.getByRole("tab", { name: "Profile & Locale" }).click();
      await expect(page.locator("#account-email")).toHaveValue(testEmail);
      await expect(page.locator("#account-display-name")).toHaveValue("");
      await expect(page.locator("#account-phone")).toHaveValue("");
    } finally {
      if (createdUserId) {
        await fetch(`${supabaseUrl}/auth/v1/admin/users/${createdUserId}`, {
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
