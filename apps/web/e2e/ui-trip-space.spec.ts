import { test, expect } from "@playwright/test";

test.describe("Slice C9: Shared Group Trip Space (/trip/new & /trip/[id])", () => {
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

  test("P1: /trip/new accepts query handoff from planner, enforces DPDP consent, and navigates to trip space", async ({ page }) => {
    await page.goto("/trip/new?title=Kerala%20Grand%20Group%20Tour&duration=5&gateway=COK");

    // Title & heading
    await expect(page).toHaveTitle(/Create Shared Trip Space \| LetGetGo/i);
    await expect(page.getByRole("heading", { name: /Create a Shared Group Trip Space/i })).toBeVisible();

    // Verify planner import badge
    await expect(page.getByText(/Imported from AI Planner/i)).toBeVisible();

    // Verify prefilled title and duration
    const titleInput = page.locator('input[placeholder*="Trip Name"], input[value*="Kerala Grand Group Tour"]');
    await expect(titleInput).toBeVisible();

    // Verify guest mode callout & dev data source indicator
    await expect(page.getByText(/Exploring as Guest/i)).toBeVisible();
    await expect(page.getByText(/Connected: Remote Supabase dev DB|Demo mode/i)).toBeVisible();

    // Verify DPDP consent checkbox starts unchecked
    const dpdpCheckbox = page.locator('input[type="checkbox"]');
    await expect(dpdpCheckbox).toBeVisible();
    await expect(dpdpCheckbox).not.toBeChecked();

    // Check DPDP consent and submit
    await dpdpCheckbox.check();
    await page.getByRole("button", { name: /Launch Group Trip Space/i }).click();

    // Navigation succeeds to /trip/[id]
    await page.waitForURL(/\/trip\/.+/i, { timeout: 10000 });
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    expect(consoleErrors).toHaveLength(0);
  });

  test("P2: /trip/[id] collaborative hub renders itinerary, notes, polls, expenses, and attached booking", async ({ page }) => {
    await page.goto("/trip/demo-kerala-corridor-trip");

    // Header & meta
    await expect(page.getByRole("heading", { level: 1, name: /Central Kerala Highlights/i })).toBeVisible();
    await expect(page.getByText(/5 Days/i).first()).toBeVisible();
    await expect(page.getByText(/Travelers/i).first()).toBeVisible();
    await expect(page.getByText(/Editor estimate/i).first()).toBeVisible();

    // Verify attached transfer booking pill
    const bookingPill = page.locator('a[href*="/bookings/"]').first();
    await expect(bookingPill).toBeVisible();
    await expect(bookingPill).toContainText(/Booking:/i);

    // Filter by Day 2
    await page.getByRole("button", { name: "Day 2" }).click();
    await expect(page.getByText(/Ghat Road Drive to Munnar/i)).toBeVisible();

    // Reset to All Days
    await page.getByRole("button", { name: "All Days" }).click();

    // Switch to Group Notes tab
    await page.getByRole("button", { name: /Group Notes/i }).click();
    await expect(page.getByText(/Packing & Clothing Tips/i)).toBeVisible();
    await expect(page.getByText(/Culinary Must-Try Wishlist/i)).toBeVisible();

    // Switch to Voting Polls tab
    await page.getByRole("button", { name: /Voting Polls/i }).click();
    await expect(page.getByText(/Which Alappuzha boating experience should we book\?/i)).toBeVisible();
    await expect(page.getByText(/Narrow canal country canoe cruise/i)).toBeVisible();

    // Switch to Shared Expenses tab
    await page.getByRole("button", { name: /Shared Expenses/i }).click();
    await expect(page.getByText(/Shared Group Expense Tracker/i)).toBeVisible();
    await expect(page.getByText(/Zero Card Storage/i)).toBeVisible();
    await expect(page.getByText(/Logged Advance Bookings/i)).toBeVisible();

    // Switch to Members tab
    await page.getByRole("button", { name: /Members/i }).click();
    await expect(page.getByText(/Trip Organizer \(Owner\)/i)).toBeVisible();
    await expect(page.getByText(/Priya S\./i)).toBeVisible();

    expect(consoleErrors).toHaveLength(0);
  });

  test("P3: Responsive layout & zero horizontal overflow across 360, 390, 768, and 1440px", async ({ page }) => {
    const viewports = [
      { width: 360, height: 740 },
      { width: 390, height: 844 },
      { width: 768, height: 1024 },
      { width: 1440, height: 900 }
    ];

    for (const vp of viewports) {
      await page.setViewportSize(vp);
      await page.goto("/trip/demo-kerala-corridor-trip");
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

      const hasHorizontalScroll = await page.evaluate(() => {
        return document.documentElement.scrollWidth > document.documentElement.clientWidth;
      });

      expect(hasHorizontalScroll, `Horizontal overflow at ${vp.width}px`).toBe(false);

      // Verify mobile WhatsApp button visible on small viewports
      if (vp.width < 640) {
        await expect(page.getByRole("link", { name: /Coordinate on WhatsApp/i })).toBeVisible();
      }
    }

    expect(consoleErrors).toHaveLength(0);
  });
});
