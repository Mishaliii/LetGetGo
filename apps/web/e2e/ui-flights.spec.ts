import { test, expect } from "@playwright/test";

test.describe("Slice C4: Flights Journey in Demo Mode", () => {
  test("F1: /flights search landing renders with brand search band and demo banner", async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await page.goto("/flights");
    await page.waitForLoadState("domcontentloaded");

    // Demo banner presence
    await expect(page.getByText("Demo data:")).toBeVisible();
    await expect(page.getByText("not real flight fares or seat availability")).toBeVisible();

    // Category pills has active Flights pill
    await expect(
      page.locator('nav[aria-label="Travel Categories"]').getByRole("link", { name: "Flights", exact: true })
    ).toBeVisible();

    // Flight search band elements
    await expect(page.getByText("One Way")).toBeVisible();
    await expect(page.getByText("Round Trip")).toBeVisible();
    await expect(page.getByLabel("From (Origin)")).toBeVisible();
    await expect(page.getByLabel("To (Destination)")).toBeVisible();
    await expect(page.getByRole("button", { name: "Search Flights" })).toBeVisible();

    // Gateway cards
    await expect(page.getByText("Kerala Airport Gateways")).toBeVisible();
    await expect(page.getByText("Cochin International Airport")).toBeVisible();

    expect(consoleErrors).toEqual([]);
  });

  test("F2: submitting search on /flights navigates to /flights/results with URL query state", async ({ page }) => {
    await page.goto("/flights", { waitUntil: "networkidle" });

    await page.getByRole("button", { name: "Search Flights" }).click();
    await page.waitForURL(/\/flights\/results/);

    expect(page.url()).toContain("from=DEL");
    expect(page.url()).toContain("to=COK");

    // Results header
    await expect(page.getByRole("heading", { name: /DEL.*COK/i })).toBeVisible();

    // Flight offer cards present (use exact text to avoid hidden sidebar option "Sample Air (SA)")
    const offerCards = page.getByText("Sample Air", { exact: true });
    await expect(offerCards.first()).toBeVisible();

    // Date fare strip present with "Sample" labels
    await expect(page.getByText("Fares:")).toBeVisible();
    const sampleBadges = page.getByText("Sample");
    expect(await sampleBadges.count()).toBeGreaterThan(0);
  });

  test("F3: /flights/results filter sidebar and sort bar update URL state and result list", async ({ page }) => {
    await page.goto("/flights/results?from=DEL&to=COK&date=2026-12-05&pax=1&trip=oneway");
    await page.waitForLoadState("domcontentloaded");

    // Test sorting by fastest
    const fastestBtn = page.getByRole("button", { name: "Fastest" });
    if (await fastestBtn.isVisible()) {
      await fastestBtn.click();
      await page.waitForURL(/sort=fastest/);
      expect(page.url()).toContain("sort=fastest");
    }

    // Test filter by direct flights only (desktop)
    const directFilterLabel = page.getByText("Direct Flights Only");
    if (await directFilterLabel.isVisible()) {
      await directFilterLabel.click();
      await page.waitForURL(/stops=0/);
      expect(page.url()).toContain("stops=0");
    }
  });

  test("F4: /flights/[offer] displays tabs, fare breakdown, seller disclosure, and expiry counter", async ({ page }) => {
    // Navigate directly to a deterministic demo offer
    const offerId = "demo-sa-del-cok-sa-101-2026-12-05";
    await page.goto(`/flights/${offerId}`);
    await page.waitForLoadState("domcontentloaded");

    // Header and carrier
    await expect(page.getByRole("heading", { name: "Sample Air" })).toBeVisible();
    await expect(page.getByText("SA-101").first()).toBeVisible();

    // Tabs
    await expect(page.getByRole("button", { name: "Flight Information" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Fare Details" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Baggage" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Cancellation Policy" })).toBeVisible();

    // Switch to Baggage tab
    await page.getByRole("button", { name: "Baggage" }).click();
    await expect(page.getByRole("heading", { name: "Cabin Baggage" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Check-in Baggage" })).toBeVisible();

    // Switch to Cancellation tab
    await page.getByRole("button", { name: "Cancellation Policy" }).click();
    await expect(page.getByText("Refundable Fare Conditions")).toBeVisible();

    // Seller disclosure
    await expect(page.getByText("Seller Disclosure:")).toBeVisible();

    // Book button
    await expect(page.getByRole("link", { name: /Proceed to Booking/i })).toBeVisible();
  });

  test("F5: /flights/[offer]/book validates form, enforces terms, and completes demo booking", async ({ page }) => {
    const offerId = "demo-sa-del-cok-sa-101-2026-12-05";
    await page.goto(`/flights/${offerId}/book`);
    await page.waitForLoadState("domcontentloaded");

    // Card data restriction check (AGENTS.md §0b.6) & no prefilled contact/phone defaults
    await expect(page.locator("input[name='cardNumber']")).toHaveCount(0);
    await expect(page.locator("input[name='cvv']")).toHaveCount(0);
    await expect(page.getByText("Zero Card Data Collection")).toBeVisible();
    await expect(page.locator("input[name='contactName']")).toHaveValue("");
    await expect(page.locator("input[name='email']")).toHaveValue("");
    await expect(page.locator("input[name='phone']")).toHaveValue("");

    // Try submitting empty form to trigger validation errors
    const submitBtn = page.getByRole("button", { name: "Complete Demo Booking" });
    await submitBtn.click();

    // Validation errors appear
    await expect(page.getByText("Contact name must be at least 2 characters")).toBeVisible();

    // Fill valid data
    await page.fill("input[name='contactName']", "Vikram Nair");
    await page.fill("input[name='email']", "vikram@example.com");
    await page.fill("input[name='phone']", "+919400123456");
    await page.fill("input[name='passengerFirstName']", "Vikram");
    await page.fill("input[name='passengerLastName']", "Nair");
    await page.fill("input[name='dateOfBirth']", "1992-05-14");

    // Accept terms checkbox
    await page.check("input[name='acceptTerms']");

    // Submit valid booking
    await submitBtn.click();
    await page.waitForURL(/\/flights\/confirmation/);

    // Confirmation page reached
    await expect(page.getByText("Booking Confirmed (Simulation)")).toBeVisible();
    await expect(page.getByText("Mandatory Demo Mode Disclosure")).toBeVisible();
    await expect(page.getByText("Next Step: Verified Ground Transfer")).toBeVisible();
  });

  test("F6: Responsive viewport checks at 360px, 390px, 768px, and 1440px with zero errors", async ({ page }) => {
    const viewports = [
      { width: 360, height: 740 },
      { width: 390, height: 844 },
      { width: 768, height: 1024 },
      { width: 1440, height: 900 }
    ];

    for (const vp of viewports) {
      await page.setViewportSize(vp);

      const consoleErrors: string[] = [];
      page.on("console", (msg) => {
        if (msg.type() === "error") consoleErrors.push(msg.text());
      });

      // Check /flights
      await page.goto("/flights");
      await page.waitForLoadState("domcontentloaded");
      expect(consoleErrors).toEqual([]);

      // Check /flights/results
      await page.goto("/flights/results?from=DEL&to=COK");
      await page.waitForLoadState("domcontentloaded");
      expect(consoleErrors).toEqual([]);

      // Check horizontal overflow
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
      expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 1);
    }
  });
});
