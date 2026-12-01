import { test, expect } from "@playwright/test";

test.describe("Slice C3: UI Explore (/kerala & /kerala/[slug])", () => {
  test.beforeEach(async ({ page }) => {
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        if (msg.text().includes("404") || msg.text().includes("Failed to load resource")) {
          return;
        }
        console.error("Console error on page:", msg.text());
      }
    });
  });

  test("U1: renders /kerala directory and /kerala/[slug] with published rows", async ({ page }) => {
    await page.goto("/kerala");
    await expect(page).toHaveTitle(/LetGetGo/);

    // Verify Header & CategoryPills
    const categoryPills = page.getByRole("navigation", { name: "Travel Categories" });
    await expect(categoryPills).toBeVisible();

    // Verify Active Destinations Pill
    const destinationsPill = categoryPills.getByRole("link", { name: "Destinations" });
    await expect(destinationsPill).toHaveAttribute("aria-current", "page");

    // Directory heading and pilot cards
    await expect(page.getByRole("heading", { name: "Where in Kerala next?" })).toBeVisible();
    await expect(page.getByText("Pilot Destinations Directory")).toBeVisible();

    // Verify published launch places are present
    await expect(page.getByText("Munnar").first()).toBeVisible();
    await expect(page.getByText("Kochi").first()).toBeVisible();
    await expect(page.getByText("Alappuzha").first()).toBeVisible();

    // Navigate to /kerala/munnar
    await page.goto("/kerala/munnar");

    // Verify Breadcrumb and Hero
    await expect(page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "Home" })).toBeVisible();
    await expect(page.getByText("Idukki District", { exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Munnar", exact: true })).toBeVisible();

    // Verify Essential Destination Guide blocks
    await expect(page.getByRole("heading", { name: "Explore", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Travel Advice" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Essential", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Great For" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Location & Coordinates" })).toBeVisible();
  });

  test("U2: renders Details coming soon empty states, Kovalam hero photo, and strictly 'No reviews yet' with 0 stars", async ({ page }) => {
    await page.goto("/kerala/munnar");

    // Zero visible TODO(content) or unbacked Verified claims on destination page
    await expect(page.getByText(/TODO\(content\)/i)).toHaveCount(0);
    await expect(page.getByText(/Verified Ground Coverage/i)).toHaveCount(0);
    await expect(page.getByText(/Verified ground drivers/i)).toHaveCount(0);
    await expect(page.getByText(/Verified attractions/i)).toHaveCount(0);

    // No "Test" rows in Explore Other Kerala Regions
    const otherRegionsSection = page.locator("section", { hasText: "Explore Other Kerala Regions" });
    if ((await otherRegionsSection.count()) > 0) {
      await expect(otherRegionsSection.getByRole("link", { name: /Test/i })).toHaveCount(0);
    }

    // Switch to Reviews tab
    const reviewsTab = page.getByRole("tab", { name: "Reviews" });
    await reviewsTab.click();

    // Check URL updated
    await expect(page).toHaveURL(/tab=reviews/);

    // Verify strict AGENTS.md §0c.4b rule: With no reviews says "No reviews yet" and shows NO stars
    await expect(page.getByRole("heading", { name: "No reviews yet" })).toBeVisible();
    await expect(page.locator("svg.lucide-star")).toHaveCount(0);

    // Switch to Videos tab
    const videosTab = page.getByRole("tab", { name: "Videos" });
    await videosTab.click();
    await expect(page).toHaveURL(/tab=videos/);
    await expect(page.getByRole("heading", { name: "Video footage coming soon" })).toBeVisible();
    await expect(page.getByText("Details coming soon").first()).toBeVisible();

    // Check /kerala/kovalam uses licensed kovalam-lighthouse-bay.jpg hero photo cleanly
    await page.goto("/kerala/kovalam");
    await expect(page.getByText(/TODO\(content\)/i)).toHaveCount(0);
    const kovalamHeroImg = page.locator('img[src*="kovalam-lighthouse-bay"]').first();
    await expect(kovalamHeroImg).toBeVisible();
    const isLoaded = await kovalamHeroImg.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0);
    expect(isLoaded).toBe(true);
  });

  test("U3: handles missing/invalid destination slug cleanly with 404 recovery card", async ({ page }) => {
    await page.goto("/kerala/non-existent-destination-slug-xyz");

    await expect(page.getByRole("heading", { name: "Destination Not Found" })).toBeVisible();
    const recoverLink = page.getByRole("link", { name: "View Published Kerala Destinations" });
    await expect(recoverLink).toBeVisible();
    await recoverLink.click();
    await expect(page).toHaveURL(/\/kerala$/);
  });

  test("U4: preserves URL and tab state across back and forward navigation", async ({ page }) => {
    // Navigate directly with ?tab=food
    await page.goto("/kerala/kochi?tab=food");
    const foodTab = page.getByRole("tab", { name: "Food" });
    await expect(foodTab).toHaveAttribute("aria-selected", "true");

    // Switch to Attractions
    const attractionsTab = page.getByRole("tab", { name: "Attractions" });
    await attractionsTab.click();
    await expect(page).toHaveURL(/tab=attractions/);
    await expect(attractionsTab).toHaveAttribute("aria-selected", "true");

    // Browser Back restores ?tab=food
    await page.goBack();
    await expect(page).toHaveURL(/tab=food/);
    await expect(page.getByRole("tab", { name: "Food" })).toHaveAttribute("aria-selected", "true");
  });

  test("U5: shows mobile WhatsApp CTA with destination context", async ({ page }) => {
    // Test mobile viewport 390px
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/kerala/munnar");

    // Floating WhatsApp CTA
    const whatsappAside = page.locator("aside[aria-label='Direct travel desk support']");
    await expect(whatsappAside).toBeVisible();
    const whatsappLink = whatsappAside.getByRole("link", { name: /Ask Local Desk/i });
    await expect(whatsappLink).toBeVisible();
    const href = await whatsappLink.getAttribute("href");
    expect(href).toContain("Munnar");
  });

  test("Redirects: /explore/[slug] and /destinations/[slug] redirect to /kerala/[slug]", async ({ page }) => {
    test.setTimeout(60000);
    await page.goto("/explore/kochi", { waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/kerala\/kochi/);

    await page.goto("/destinations/munnar", { waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/kerala\/munnar/);
  });

  test("Responsive checks at 360px, 390px, 768px, and 1440px", async ({ page }) => {
    await page.goto("/kerala/munnar");
    await expect(page.getByRole("heading", { name: "Munnar", exact: true })).toBeVisible();

    const viewports = [
      { width: 360, height: 740 },
      { width: 390, height: 844 },
      { width: 768, height: 1024 },
      { width: 1440, height: 900 }
    ];

    for (const vp of viewports) {
      await page.setViewportSize(vp);
      await expect(page.getByRole("heading", { name: "Munnar", exact: true })).toBeVisible();
    }
  });
});
