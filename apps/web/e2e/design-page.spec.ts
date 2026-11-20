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
        // Ignore benign browser favicon lookup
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

    // 2. Mobile drawer open and close with keyboard (if mobile viewport)
    const isMobile = (viewport?.width || 1440) <= 768;

    if (isMobile) {
      const hamburger = page.locator('button[aria-label="Open navigation menu"]').first();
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
});
