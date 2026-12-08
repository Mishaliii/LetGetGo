import { test, expect } from "@playwright/test";

test.describe("Slice C8: Streaming AI Kerala Itinerary Planner (/plan)", () => {
  const consoleErrors: string[] = [];

  test.beforeEach(async ({ page }) => {
    consoleErrors.length = 0;
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        const text = msg.text();
        if (
          text.includes("404") ||
          text.includes("Failed to load resource") ||
          text.includes("favicon") ||
          text.includes("maplibre") ||
          text.includes("openfreemap")
        ) {
          return;
        }
        consoleErrors.push(text);
      }
    });
  });

  test("P1: /plan renders hero, preference controls, disclosure badge, and initial schedule", async ({ page }) => {
    await page.goto("/plan");
    await expect(page).toHaveTitle(/Trip with AI Planner \| LetGetGo Kerala/i);

    // Verify Hero and AI Planner badge
    await expect(page.getByRole("heading", { name: /Design Your Personalized Kerala Itinerary/i })).toBeVisible();
    await expect(page.getByText(/AI Itinerary Planner — Kerala/i)).toBeVisible();

    // Verify Mandatory AI Disclosure Notice
    await expect(
      page.getByText(/AI-generated itinerary draft — verify opening hours and live availability before booking/i)
    ).toBeVisible();

    // Verify Preference Controls
    await expect(page.getByRole("heading", { name: /Trip Preferences/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /Create Trip with AI/i })).toBeVisible();

    // Verify Day Schedule
    await expect(page.getByText(/Day-by-Day Schedule/i)).toBeVisible();
    await expect(page.getByText(/Day 1:/i).first()).toBeVisible();

    // Verify Pilot place links
    const placeLink = page.locator('a[href*="/destinations/"]').first();
    await expect(placeLink).toBeVisible();

    // Verify sample transfer rates copy, Sample labels (no Editor estimate on sample plan), and budget warning
    await expect(page.getByText(/sample transfer rates/i).first()).toBeVisible();
    await expect(page.getByText(/verified transfer rates/i)).toHaveCount(0);
    await expect(page.getByText("Sample").first()).toBeVisible();
    await expect(page.getByText(/Editor estimate/i)).toHaveCount(0);

    await page.getByLabel("Target budget in INR").fill("5000");
    await expect(page.getByText(/This plan is above your budget/i)).toBeVisible();

    // Verify No fatal console errors
    expect(consoleErrors).toHaveLength(0);
  });

  test("P2: Quick Starters update form and itinerary schedule", async ({ page }) => {
    await page.goto("/plan");

    // Click "3-Day Hills" quick starter
    const starterBtn = page.getByRole("button", { name: /3-Day Hills/i });
    await expect(starterBtn).toBeVisible();
    await starterBtn.click();

    // Submit form
    await page.getByRole("button", { name: /Create Trip with AI/i }).click();

    // Verify 3 Days rendered
    await expect(page.getByText(/Day 3:/i).first()).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(/Day 4:/i)).toHaveCount(0);

    expect(consoleErrors).toHaveLength(0);
  });

  test("P3: Responsive layout & zero horizontal overflow across breakpoints", async ({ page }) => {
    const viewports = [
      { width: 360, height: 740 },
      { width: 390, height: 844 },
      { width: 768, height: 1024 },
      { width: 1440, height: 900 }
    ];

    for (const vp of viewports) {
      await page.setViewportSize(vp);
      await page.goto("/plan");
      await expect(page.getByRole("heading", { name: /Design Your Personalized Kerala Itinerary/i })).toBeVisible();

      const hasHorizontalScroll = await page.evaluate(() => {
        return document.documentElement.scrollWidth > document.documentElement.clientWidth;
      });

      expect(hasHorizontalScroll, `Horizontal overflow detected at ${vp.width}px`).toBe(false);
    }

    expect(consoleErrors).toHaveLength(0);
  });
});
