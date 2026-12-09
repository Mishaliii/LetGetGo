import { test, expect } from "@playwright/test";

test.describe("Design System & UI Foundation Showcase", () => {
  test("loads /design with zero console errors and validates mobile drawer keyboard navigation", async ({
    page,
    viewport
  }) => {
    const consoleErrors: string[] = [];

    page.on("console", (msg) => {
      if (msg.type() === "error") {
        const text = msg.text();
        if (!text.includes("favicon.ico")) {
          consoleErrors.push(text);
        }
      }
    });

    page.on("pageerror", (err) => {
      consoleErrors.push(err.message);
    });

    // 1. Load /design
    const response = await page.goto("/design");
    expect(response?.status()).toBe(200);

    // Verify main components exist
    await expect(page.locator("text=LetGetGo Design System Foundation")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Fare Summary", exact: true })).toBeVisible();

    // Verify placeholders (no fake prices)
    const placeholderFares = page.locator("text=₹ ----");
    await expect(placeholderFares.first()).toBeVisible();

    // 2. Mobile drawer open and close with keyboard (if viewport < 768px where md:hidden hamburger renders)
    const isMobile = (viewport?.width || 1440) < 768;

    if (isMobile) {
      const hamburger = page.locator('button[aria-label="Open menu"]').first();
      await expect(hamburger).toBeVisible();

      // Open drawer using click
      await hamburger.click();
      const drawer = page.locator("#mobile-nav-drawer");
      await expect(drawer).toBeVisible();

      // Close drawer with keyboard Escape key
      await page.keyboard.press("Escape");
      await expect(drawer).toBeHidden();
    }

    // 3. Assert zero console errors
    expect(consoleErrors).toEqual([]);
  });

  test("loads / with realigned hero, Kerala search bar, section decks, and zero console errors", async ({ page }) => {
    const consoleErrors: string[] = [];

    page.on("console", (msg) => {
      if (msg.type() === "error") {
        const text = msg.text();
        if (!text.includes("favicon.ico")) {
          consoleErrors.push(text);
        }
      }
    });

    page.on("pageerror", (err) => {
      consoleErrors.push(err.message);
    });

    const response = await page.goto("/");
    expect(response?.status()).toBe(200);

    await expect(page.getByTestId("nearby-recent-panel")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Explore Our Packages from Thrillworth.com" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Explore Our Flight Trips" })).toBeVisible();

    expect(consoleErrors).toEqual([]);
  });

  test("loads /destinations with legacy inner header, category pills, and directory", async ({ page }) => {
    const consoleErrors: string[] = [];

    page.on("console", (msg) => {
      if (msg.type() === "error") {
        const text = msg.text();
        if (!text.includes("favicon.ico")) {
          consoleErrors.push(text);
        }
      }
    });

    page.on("pageerror", (err) => {
      consoleErrors.push(err.message);
    });

    const response = await page.goto("/destinations");
    expect(response?.status()).toBe(200);

    await expect(page.locator("text=Explore Kerala by Destination")).toBeVisible();
    await expect(page.locator("text=Kerala Destinations")).toBeVisible();

    expect(consoleErrors).toEqual([]);
  });

  test("loads /sign-in and validates auth redirect for /account with zero console errors", async ({ page }) => {
    const consoleErrors: string[] = [];

    page.on("console", (msg) => {
      if (msg.type() === "error") {
        const text = msg.text();
        if (!text.includes("favicon.ico")) {
          consoleErrors.push(text);
        }
      }
    });

    page.on("pageerror", (err) => {
      consoleErrors.push(err.message);
    });

    // Check sign in page
    const signInRes = await page.goto("/sign-in");
    expect(signInRes?.status()).toBe(200);
    await expect(page.locator("text=Welcome back to LetGetGo")).toBeVisible();

    // Check /account redirects unauthenticated user to /sign-in
    await page.goto("/account");
    await page.waitForURL((url) => url.pathname.includes("/sign-in"));
    await expect(page.locator("text=Welcome back to LetGetGo")).toBeVisible();

    expect(consoleErrors).toEqual([]);
  });
});
