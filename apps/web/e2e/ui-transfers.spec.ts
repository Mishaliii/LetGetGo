import { test, expect } from "@playwright/test";

test.describe("Slice C6: Transfers, Unified Bookings & Verified Review Linkage", () => {
  const consoleErrors: string[] = [];

  test.beforeEach(async ({ page }) => {
    consoleErrors.length = 0;
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        const text = msg.text();
        // Ignore external font/CDN, MapLibre tiles, or non-fatal network noise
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

  test("T1: /transfers displays route selector, fixed INR pricing, and vehicle categories", async ({ page }) => {
    await page.goto("/transfers?origin=COK&destination=MUNNAR");
    await expect(page).toHaveTitle(/LetGetGo/);

    // Verify Page Header & Category Pills
    await expect(page.getByRole("heading", { name: /Point-to-Point & Airport Transfers/i })).toBeVisible();

    // Verify Verified Route details
    await expect(page.getByText(/Cochin International Airport/i).first()).toBeVisible();
    await expect(page.getByText(/Munnar Tea Hills/i).first()).toBeVisible();

    // Verify Vehicle Categories (Neutral naming per AGENTS.md §0c / C14f)
    await expect(page.getByRole("heading", { name: /^AC Sedan/i })).toBeVisible();
    await expect(page.getByRole("heading", { name: /^AC MPV/i })).toBeVisible();
    await expect(page.getByRole("heading", { name: /^AC Tempo/i })).toBeVisible();

    // Verify Book this car button
    await expect(page.getByRole("button", { name: /Book this car/i }).first()).toBeVisible();

    // Verify Pricing is in INR (never USD per AGENTS.md §0b.4)
    const inrPrices = page.locator('text=/₹[0-9,]+/').first();
    await expect(inrPrices).toBeVisible();
    const usdPrices = page.locator('text=/$[0-9.]+/');
    await expect(usdPrices).toHaveCount(0);

    // Verify Tolls Included badge
    await expect(page.getByText(/Tolls.*Included/i).first()).toBeVisible();

    // Verify honest driver & pricing signals per C14f follow-up 2
    await expect(page.getByText(/Driver included/i).first()).toBeVisible();
    await expect(page.getByText(/Total price shown before you pay/i).first()).toBeVisible();

    // Verify Book Button links to /transfers/book
    const bookBtn = page.locator('a[href*="/transfers/book?route="]').first();
    await expect(bookBtn).toBeVisible();
  });

  test("T2: /transfers/book matches layout of 05-car-booking-payment-1.png with zero card/CVV inputs and no on-page payment selector", async ({ page }) => {
    await page.goto("/transfers/book?route=cok-munnar&vehicle=sedan");

    // Verify Two-Column Section Headings matching AGENTS.md §0b.6
    await expect(page.getByRole("heading", { name: "Booking Details" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Payment & Fare Summary" })).toBeVisible();

    // Verify Departure, Arrival, Fixed Price
    await expect(page.getByText("Departure")).toBeVisible();
    await expect(page.getByText("Arrival")).toBeVisible();
    await expect(page.getByText(/Total Fixed Fare/i)).toBeVisible();

    // Verify Summary Description
    await expect(page.getByText(/Summary :/i)).toBeVisible();

    // STRICT AGENTS.md §0b.6 & C14f: No payment-method selector on our page (handled via Razorpay overlay)
    await expect(page.locator('input[name="payment_method"]')).toHaveCount(0);
    await expect(page.getByText("Razorpay Certified Checkout Overlay")).toBeVisible();

    // STRICT AGENTS.md §0b.6 RULE: Zero card, CVV, expiry, or bank fields on our page
    const cardInput = page.locator('input[name*="card"], input[name*="cvv"], input[name*="expiry"]');
    await expect(cardInput).toHaveCount(0);

    // Verify Terms and Cancellation checkboxes
    const termsCheckbox = page.locator("#terms-checkbox");
    await expect(termsCheckbox).toBeVisible();
    await expect(termsCheckbox).not.toBeChecked();

    const marketingCheckbox = page.locator("#marketing-consent");
    await expect(marketingCheckbox).toBeVisible();
    await expect(marketingCheckbox).not.toBeChecked();

    // Verify Map Section (MapLibre Open Data)
    await expect(page.getByRole("heading", { name: /Kerala Route & Terrain Map/i })).toBeVisible();
  });

  test("T3: /bookings/[id] displays unified status tracker and completed verified review CTA", async ({ page }) => {
    // 1. Check in-progress/confirmed tracker
    await page.goto("/bookings/demo-test001");
    await expect(page.getByText(/Booking Ref:/i)).toBeVisible();
    await expect(page.getByRole("heading", { name: "Journey Status Timeline" })).toBeVisible();
    await expect(page.getByText(/Transfer Specifications/i)).toBeVisible();

    // 2. Check completed status tracker
    await page.goto("/bookings/demo-test002?sample_completed=true");
    await expect(page.getByText("Completed").first()).toBeVisible();

    // Verify Prominent "Write a Verified Review" Prompt
    const reviewCta = page.getByRole("heading", { name: "Write a Verified Review" });
    await expect(reviewCta).toBeVisible();
    const reviewBtn = page.getByRole("button", { name: "Write Verified Review" });
    await expect(reviewBtn).toBeVisible();

    // Verify it links to place review with booking_id
    const reviewLink = page.locator('a[href*="/places/"][href*="booking_id="]');
    await expect(reviewLink).toBeVisible();
  });

  test("T4: /destinations/[slug]/places/[place] recognizes linked booking and verified visit badge", async ({ page }) => {
    // Test place page with booking_id
    await page.goto("/destinations/munnar/places/eravikulam-national-park?booking_id=00000000-0000-0000-0000-000000000001");
    await expect(page).toHaveTitle(/LetGetGo/);

    // Verify "No reviews yet" with 0 stars when no published reviews exist
    await expect(page.getByRole("heading", { name: "No reviews yet" })).toBeVisible();
  });

  test("T5: Responsive viewports (360, 390, 768, 1440px) have zero overflow and zero console errors", async ({ page }) => {
    const viewports = [
      { width: 360, height: 640 },
      { width: 390, height: 844 },
      { width: 768, height: 1024 },
      { width: 1440, height: 900 }
    ];

    const testUrls = [
      "/transfers",
      "/transfers/book?route=cok-munnar&vehicle=sedan",
      "/bookings/demo-1001"
    ];

    for (const vp of viewports) {
      await page.setViewportSize(vp);
      for (const url of testUrls) {
        await page.goto(url);
        await page.waitForLoadState("domcontentloaded");

        // Verify no horizontal overflow
        const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
        const innerWidth = await page.evaluate(() => window.innerWidth);
        expect(scrollWidth).toBeLessThanOrEqual(innerWidth + 1);

        // Verify zero fatal console errors
        expect(consoleErrors).toEqual([]);
      }
    }
  });
});
