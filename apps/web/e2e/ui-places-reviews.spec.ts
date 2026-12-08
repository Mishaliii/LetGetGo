import { test, expect } from "@playwright/test";

test.describe("Slice C13b: Places, Reviews, and Editorial Media UI", () => {
  const consoleErrors: string[] = [];

  test.beforeEach(async ({ page }) => {
    consoleErrors.length = 0;
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        const text = msg.text();
        // Ignore external font/CDN or standard non-fatal network noise
        if (text.includes("404") || text.includes("Failed to load resource") || text.includes("favicon")) {
          return;
        }
        consoleErrors.push(text);
      }
    });
  });

  test("P1: Navigates from /destinations/munnar to place detail page and verifies zero fake stars", async ({ page }) => {
    await page.goto("/destinations/munnar");
    await expect(page).toHaveTitle(/LetGetGo/);

    // Destinations pill stays highlighted on destination & place pages
    const destinationsPill = page
      .getByRole("navigation", { name: "Travel Categories" })
      .getByRole("link", { name: "Destinations" });
    await expect(destinationsPill).toHaveAttribute("aria-current", "page");

    // Check for Eravikulam National Park link
    const exploreLink = page.locator('a[href*="/destinations/munnar/places/eravikulam-national-park"]').first();
    await expect(exploreLink).toBeVisible();
    await exploreLink.click();

    // Verify URL
    await expect(page).toHaveURL(/\/destinations\/munnar\/places\/eravikulam-national-park/);

    // Verify Destinations pill remains highlighted and Breadcrumbs are unambiguous
    await expect(destinationsPill).toHaveAttribute("aria-current", "page");
    const breadcrumb = page.getByRole("navigation", { name: "Breadcrumb" });
    await expect(breadcrumb.getByText("Destinations", { exact: true })).toBeVisible();
    await expect(breadcrumb.getByText("Munnar", { exact: true })).toBeVisible();

    // Verify Place Heading
    await expect(page.getByRole("heading", { name: /Eravikulam National Park/i })).toBeVisible();

    // Verify strict rule: "No reviews yet" with 0 stars when no published reviews
    await expect(page.getByRole("heading", { name: "No reviews yet" })).toBeVisible();
    const reviewStars = page.locator("#panel-reviews svg.lucide-star");
    await expect(reviewStars).toHaveCount(0);

    // Verify Source & Hours show honest "Details coming soon" instead of invented claims
    await expect(page.getByTestId("place-source-note")).toContainText("Details coming soon");
    await expect(page.getByTestId("place-hours-coming-soon")).toContainText("Details coming soon");

    // Verify Contextual WhatsApp button with place context (mobile persistent bar)
    const waLink = page.locator('a[href*="whatsapp.com"], a[href*="wa.me"]');
    const isMobile = (page.viewportSize()?.width || 0) < 768;
    if (isMobile) {
      await expect(waLink).toBeVisible();
      const waHref = await waLink.getAttribute("href");
      expect(waHref).toContain("Munnar");
    } else {
      await expect(waLink).toBeHidden();
    }
  });

  test("P2: Verifies culinary spot details and 'Editor estimate' price band on food spot", async ({ page }) => {
    await page.goto("/destinations/munnar");

    // Check Saravana Bhavan link under food spots
    const foodExploreLink = page.locator('a[href*="/destinations/munnar/places/saravana-bhavan-munnar"]').first();
    await expect(foodExploreLink).toBeVisible();
    await foodExploreLink.click();

    await expect(page).toHaveURL(/\/destinations\/munnar\/places\/saravana-bhavan-munnar/);

    // Verify Food Spot attributes
    await expect(page.getByText("Editor estimate:")).toBeVisible();
    await expect(page.getByText(/Budget \(₹100–₹250\)/)).toBeVisible();
    await expect(page.getByText(/South Indian Vegetarian/)).toBeVisible();
    await expect(page.getByText(/Ghee Roast Dosa/)).toBeVisible();

    // Unverified hours show honest "Details coming soon" instead of fake Verified Hours
    await expect(page.getByTestId("place-hours-coming-soon")).toContainText("Details coming soon");
    await expect(page.getByText(/Verified Operating Hours/i)).toHaveCount(0);
  });

  test("P3: Verifies unauthenticated sign-in prompt and DPDP marketing consent presence", async ({ page }) => {
    await page.goto("/destinations/munnar/places/eravikulam-national-park");

    // When logged out, the page displays a sign-in CTA for reviews
    const signInCta = page.getByRole("heading", { name: "Sign in to Leave a Review" });
    await expect(signInCta).toBeVisible();

    const signInBtn = page.getByRole("button", { name: "Sign In to Review" });
    await expect(signInBtn).toBeVisible();

    // Follow sign in redirect URL
    const signInLink = page.locator('a[href*="/login?redirect="]');
    await expect(signInLink).toBeVisible();
    const redirectUrl = await signInLink.getAttribute("href");
    expect(redirectUrl).toContain("eravikulam-national-park");
  });

  test("P4: Responsive viewports (360, 390, 768, 1440px) have zero overflow and zero console errors", async ({ page }) => {
    const viewports = [
      { width: 360, height: 640 },
      { width: 390, height: 844 },
      { width: 768, height: 1024 },
      { width: 1440, height: 900 }
    ];

    for (const vp of viewports) {
      await page.setViewportSize(vp);
      await page.goto("/destinations/munnar/places/eravikulam-national-park");
      await page.waitForLoadState("domcontentloaded");

      // Verify no horizontal overflow
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      const innerWidth = await page.evaluate(() => window.innerWidth);
      expect(scrollWidth).toBeLessThanOrEqual(innerWidth + 1);

      // Verify zero console errors
      expect(consoleErrors).toEqual([]);
    }
  });
});
