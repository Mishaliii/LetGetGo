import { test, expect } from "@playwright/test";

test.describe("Slice C5: Stays Journey in Demo Mode", () => {
  test("S1: /stays search landing renders with brand search band and demo banner", async ({ page, isMobile }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await page.goto("/stays");
    await page.waitForLoadState("domcontentloaded");

    // Demo banner presence (AGENTS.md §3b)
    await expect(page.getByText("Demo data:")).toBeVisible();
    await expect(page.getByText(/not real stay fares or room availability/i)).toBeVisible();

    // Category pills has active Stays pill
    await expect(
      page.getByRole("navigation", { name: "Travel Categories" }).getByRole("link", { name: "Stays", exact: true })
    ).toBeVisible();

    // Stays search band inputs
    await expect(page.getByLabel("Enter a hotel name or Destination")).toBeVisible();
    await expect(page.getByLabel("Check-in Date")).toBeVisible();
    await expect(page.getByLabel("Check-out Date")).toBeVisible();
    await expect(page.getByLabel("Number of Guests")).toBeVisible();
    await expect(page.getByRole("button", { name: "Search", exact: true })).toBeVisible();

    // Results cards & filter bar + Map toggle on mobile
    await expect(page.locator('section[aria-label="Stays filters"]')).toBeVisible();
    if (isMobile) {
      await expect(page.getByRole("button", { name: "Map", exact: true })).toBeVisible();
    }

    const cards = page.locator('[data-testid="stay-card"]');
    await expect(cards.first()).toBeVisible();
    expect(await cards.count()).toBeGreaterThanOrEqual(1);

    expect(consoleErrors).toEqual([]);
  });

  test("S2: Destination search and filter toolbar update URL state", async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await page.goto("/stays");
    await page.waitForLoadState("domcontentloaded");

    // Enter Munnar in destination input and search
    await page.getByLabel("Enter a hotel name or Destination").fill("Munnar");
    await page.getByRole("button", { name: "Search", exact: true }).click();

    await page.waitForURL((url) => url.searchParams.get("destination") === "Munnar");
    expect(page.url()).toContain("destination=Munnar");

    // Result card for Munnar visible
    const munnarCard = page.locator('[data-testid="stay-card"]').filter({ hasText: "Sample Tea Mist Bungalow" });
    await expect(munnarCard).toBeVisible();

    // Click on Resort pill filter to trigger URL update via replaceState
    const filterBar = page.locator('section[aria-label="Stays filters"]');
    await filterBar.getByRole("button", { name: "Resort", exact: true }).click();
    await page.waitForFunction(() => window.location.search.includes("propertyType=Resort"));
    expect(page.url()).toContain("propertyType=Resort");

    expect(consoleErrors).toEqual([]);
  });

  test("S3: /stays/[hotel] property detail page renders tabs, rooms, plain cancellation terms, and price summary", async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await page.goto("/stays/sample-tea-mist-bungalow");
    await page.waitForLoadState("domcontentloaded");

    // Demo banner
    await expect(page.getByText("Demo data:")).toBeVisible();

    // Heading & property type
    await expect(page.getByRole("heading", { name: "Sample Tea Mist Bungalow" })).toBeVisible();
    await expect(page.getByText("Heritage Bungalow")).toBeVisible();

    // Photo gallery link
    await expect(page.getByRole("link", { name: /View All Photos/i })).toBeVisible();

    // Tab navigation: click Rooms & Rates
    await page.getByRole("button", { name: "Rooms & Rates" }).click();
    await expect(page.getByRole("heading", { name: /Available Room Types/i })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Planter's Classic Room" })).toBeVisible();

    // Click Policies & Terms tab
    await page.getByRole("button", { name: "Policies & Terms" }).click();
    await expect(page.getByRole("heading", { name: "Stay & Cancellation Policies" })).toBeVisible();
    await expect(
      page.getByRole("paragraph").filter({ hasText: /Free cancellation up to 48 hours before check-in/i })
    ).toBeVisible();

    // Sticky summary panel
    await expect(page.getByText("Price Summary")).toBeVisible();
    await expect(page.getByRole("link", { name: "Book This Room" })).toBeVisible();

    expect(consoleErrors).toEqual([]);
  });

  test("S4: /stays/[hotel]/photos renders categorized photos and lightbox modal", async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await page.goto("/stays/sample-tea-mist-bungalow/photos");
    await page.waitForLoadState("domcontentloaded");

    await expect(page.getByRole("heading", { name: /Sample Tea Mist Bungalow • Photo Gallery/i })).toBeVisible();
    await expect(page.getByRole("button", { name: "Exterior" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Rooms" })).toBeVisible();

    // Click on first photo to open lightbox
    const firstPhoto = page.locator(".group.relative").first();
    await firstPhoto.click();

    const dialog = page.locator('[role="dialog"]');
    await expect(dialog).toBeVisible();
    await expect(page.getByLabel("Close photo lightbox")).toBeVisible();

    // Close lightbox
    await page.getByLabel("Close photo lightbox").click();
    await expect(dialog).not.toBeVisible();

    expect(consoleErrors).toEqual([]);
  });

  test("S5: /stays/[hotel]/book validates Zod fields, enforces cancellation terms, and routes to demo confirmation", async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await page.goto("/stays/sample-tea-mist-bungalow/book");
    await page.waitForLoadState("domcontentloaded");

    await expect(page.getByRole("heading", { name: /Review Stay Details & Guest Information/i })).toBeVisible();
    await expect(page.getByText("Payment Method (Demo Mode)")).toBeVisible();
    await expect(page.getByText(/No Card Required/i)).toBeVisible();

    // Confirm form fields start empty when unauthenticated (no sample defaults)
    await expect(page.locator("#stay-guest-name")).toHaveValue("");
    await expect(page.locator("#stay-guest-email")).toHaveValue("");
    await expect(page.locator("#stay-guest-phone")).toHaveValue("");

    // Attempt to submit empty form
    await page.getByRole("button", { name: "Confirm Demo Booking" }).click();

    // Inline Zod error messages
    await expect(page.getByText(/Primary guest name must be at least 2 characters/i)).toBeVisible();
    await expect(page.getByText(/Please enter a valid email address/i)).toBeVisible();
    await expect(page.getByText(/Enter a valid E\.164 phone number/i)).toBeVisible();
    await expect(page.getByText(/You must accept the plain cancellation & refund terms/i)).toBeVisible();

    // Fill valid data
    await page.locator("#stay-guest-name").fill("Priya Varma");
    await page.locator("#stay-guest-email").fill("priya.varma@example.com");
    await page.locator("#stay-guest-phone").fill("+919846012345");
    await page.locator('input[type="checkbox"]').first().check();

    // Submit valid booking
    await page.getByRole("button", { name: "Confirm Demo Booking" }).click();

    // Lands on demo confirmation page
    await page.waitForURL((url) => url.pathname.includes("/stays/confirmation"));
    await expect(page.getByRole("heading", { name: "Stay Simulation Complete!" })).toBeVisible();
    await expect(page.getByText("DEMO-STAY-")).toBeVisible();
    await expect(page.getByText("Priya Varma")).toBeVisible();
    await expect(page.getByText(/Demo Booking Notice/i)).toBeVisible();

    expect(consoleErrors).toEqual([]);
  });

  const VIEWPORTS = [
    { name: "360px", width: 360, height: 740 },
    { name: "390px", width: 390, height: 844 },
    { name: "768px", width: 768, height: 1024 },
    { name: "1440px", width: 1440, height: 900 }
  ];

  for (const vp of VIEWPORTS) {
    test(`S6: Responsive viewport verification at ${vp.name} with zero horizontal overflow and zero console errors`, async ({ page }) => {
      const consoleErrors: string[] = [];
      page.on("console", (msg) => {
        if (msg.type() === "error") consoleErrors.push(msg.text());
      });

      await page.setViewportSize({ width: vp.width, height: vp.height });

      for (const route of ["/stays", "/stays/sample-tea-mist-bungalow"]) {
        await page.goto(route);
        await page.waitForLoadState("domcontentloaded");

        const overflow = await page.evaluate(() => {
          return document.documentElement.scrollWidth > document.documentElement.clientWidth;
        });

        expect(overflow, `Horizontal overflow detected at ${vp.name} on ${route}`).toBe(false);
      }

      expect(consoleErrors).toEqual([]);
    });
  }
});
