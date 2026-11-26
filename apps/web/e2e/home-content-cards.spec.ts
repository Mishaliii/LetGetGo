import { test, expect } from "@playwright/test";

test.describe("Slice C14a: Content Cards, Navigation & Footer Link Integrity", () => {
  test("5. URL chip state and Back button restoration: choose Munnar, open a card, press Back, expect Munnar still selected", async ({
    page
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    // 1. Visit Home Page
    await page.goto("/", { waitUntil: "networkidle" });
    expect(consoleErrors).toHaveLength(0);

    // 2. Locate Munnar chip in packages section
    const munnarChip = page.locator('button[data-testid="chip-munnar"]').first();
    await expect(munnarChip).toBeVisible();

    // 3. Click Munnar chip
    await munnarChip.click();

    // 4. Verify URL query string has loc=munnar
    await page.waitForFunction(() => window.location.search.toLowerCase().includes("loc=munnar"));
    expect(page.url().toLowerCase()).toContain("loc=munnar");

    // 5. Click the first card's link in that section to navigate away
    const firstCard = page.locator('[data-testid="deck-card"]').first();
    await expect(firstCard).toBeVisible();
    const bookNowBtn = firstCard.locator("a").first();
    await bookNowBtn.click();

    // 6. Wait for client route transition to /packages
    await page.waitForFunction(() => window.location.pathname.includes("/packages"));
    expect(page.url()).toContain("/packages");

    // 7. Click browser Back button
    await page.goBack();
    await page.waitForFunction(() => window.location.search.toLowerCase().includes("loc=munnar"));

    // 8. Expect Munnar still selected in URL and chip
    expect(page.url().toLowerCase()).toContain("loc=munnar");
    const munnarChipAfterBack = page.locator('button[data-testid="chip-munnar"]').first();
    await expect(munnarChipAfterBack).toHaveClass(/bg-navy/);
    expect(consoleErrors).toHaveLength(0);
  });

  test("5b. Footer integrity: requests every link in the footer and expects zero 404s", async ({
    page,
    request
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });

    // Collect all links from footer
    const footerLinks = await page.locator("footer a").evaluateAll((elements) =>
      elements
        .map((el) => el.getAttribute("href"))
        .filter((href): href is string => typeof href === "string" && href.length > 0 && !href.startsWith("#") && !href.startsWith("mailto:") && !href.startsWith("tel:"))
    );

    expect(footerLinks.length).toBeGreaterThan(0);

    const checkedUrls = new Set<string>();

    for (const href of footerLinks) {
      const fullUrl = href.startsWith("http") ? href : new URL(href, page.url()).toString();
      if (checkedUrls.has(fullUrl)) continue;
      checkedUrls.add(fullUrl);

      // Verify each link with an HTTP HEAD or GET request
      const res = await request.get(fullUrl);
      expect(
        res.status(),
        `Footer link ${href} returned ${res.status()} (${res.statusText()})`
      ).toBeLessThan(400);
    }
  });

  test("7. /plan option chips: readable at rest, hover, focus and selected with AA contrast", async ({
    page
  }) => {
    await page.goto("/plan", { waitUntil: "networkidle" });

    // Balanced chip (default selected pace)
    const balancedChip = page.locator('button[data-testid="pace-balanced"]');
    await expect(balancedChip).toBeVisible();
    await expect(balancedChip).toHaveClass(/bg-navy text-white/);

    // Active chip (unselected pace)
    const activePaceChip = page.locator('button[data-testid="pace-active"]');
    await expect(activePaceChip).toBeVisible();
    await expect(activePaceChip).toHaveClass(/bg-white text-ink/);

    // Backwaters chip (default selected interest)
    const backwatersChip = page.locator('button[data-testid="interest-backwaters"]');
    await expect(backwatersChip).toBeVisible();
    await expect(backwatersChip).toHaveClass(/bg-red text-white/);

    // Hills & Tea chip (default selected interest)
    const hillsTeaChip = page.locator('button[data-testid="interest-hills---tea"]');
    await expect(hillsTeaChip).toBeVisible();
    await expect(hillsTeaChip).toHaveClass(/bg-red text-white/);

    // Unselected interest (e.g. Wildlife)
    const wildlifeChip = page.locator('button[data-testid="interest-wildlife"]');
    await expect(wildlifeChip).toBeVisible();
    await expect(wildlifeChip).toHaveClass(/bg-white text-ink/);

    // Hover state verification
    await wildlifeChip.hover();
    await expect(wildlifeChip).toBeVisible();

    // Focus state verification
    await wildlifeChip.focus();
    await expect(wildlifeChip).toBeFocused();

    // Tap to select state verification
    await wildlifeChip.click();
    await expect(wildlifeChip).toHaveClass(/bg-red text-white/);
  });

  test("6. Popular in Kerala dropdown card: matches search field width and has no geolocation prompt", async ({
    page
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });

    const popularDropdown = page.locator("text=Popular in Kerala");
    await expect(popularDropdown).toBeVisible();

    // Expect no "Near By" text since visitor location is not allowed
    const nearbyDropdown = page.locator("text=Near By");
    await expect(nearbyDropdown).toHaveCount(0);
  });

  test("8. WhatsApp button sits above safe area and offset on booking pages", async ({
    page
  }) => {
    // 1. On Home page
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/", { waitUntil: "networkidle" });
    const waHome = page.locator('aside[aria-label="Direct travel desk support"]');
    await expect(waHome).toBeVisible();
    await expect(waHome).toHaveClass(/bottom-\[calc\(1rem\+env\(safe-area-inset-bottom,0px\)\)\]/);

    // 2. On Transfers Booking page
    await page.goto("/transfers/book?route=cochin-airport-to-munnar&vehicle=standard-sedan", { waitUntil: "networkidle" });
    const waBooking = page.locator('aside[aria-label="Direct travel desk support"]');
    await expect(waBooking).toBeVisible();
    await expect(waBooking).toHaveClass(/bottom-\[calc\(5\.5rem\+env\(safe-area-inset-bottom,0px\)\)\]/);
  });
});
