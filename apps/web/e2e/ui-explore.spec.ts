import { test, expect } from "@playwright/test";

test.describe("Slice C3 / D8b: Unified Destinations (/destinations & /destinations/[slug])", () => {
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

  test("U1: renders /destinations directory and /destinations/[slug] with highlighted Destinations pill", async ({
    page
  }) => {
    await page.goto("/destinations");
    await expect(page).toHaveTitle(/LetGetGo/);

    const categoryPills = page.getByRole("navigation", { name: "Travel Categories" });
    await expect(categoryPills).toBeVisible();

    const destinationsPill = categoryPills.getByRole("link", { name: "Destinations" });
    await expect(destinationsPill).toHaveAttribute("aria-current", "page");

    await expect(page.getByRole("heading", { name: "Explore Kerala by Destination" })).toBeVisible();
    await expect(page.getByText("Munnar").first()).toBeVisible();
    await expect(page.getByText("Kochi").first()).toBeVisible();
    await expect(page.getByText("Alappuzha").first()).toBeVisible();

    await page.goto("/destinations/munnar");
    await expect(categoryPills.getByRole("link", { name: "Destinations" })).toHaveAttribute(
      "aria-current",
      "page"
    );
    await expect(
      page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "Home" })
    ).toBeVisible();
    await expect(page.getByRole("heading", { name: "Munnar" }).first()).toBeVisible();
    await expect(page.getByTestId("section-overview")).toBeVisible();
    await expect(page.getByTestId("section-how-to-reach")).toBeVisible();
  });

  test("U2: renders Details coming soon empty states, Kovalam hero photo, and strictly 'No reviews yet' with 0 stars", async ({
    page
  }) => {
    await page.goto("/destinations/munnar");

    await expect(page.getByText(/TODO\(content\)/i)).toHaveCount(0);
    await expect(page.getByText(/Verified Ground Coverage/i)).toHaveCount(0);

    const reviewsSection = page.getByTestId("section-reviews");
    await expect(reviewsSection).toContainText("No reviews yet");
    await expect(reviewsSection.locator("svg.lucide-star")).toHaveCount(0);

    await page.goto("/destinations/kovalam");
    await expect(page.getByText(/TODO\(content\)/i)).toHaveCount(0);
    const kovalamHeroImg = page.locator('img[src*="kovalam"]').first();
    await expect(kovalamHeroImg).toBeVisible();
    const isLoaded = await kovalamHeroImg.evaluate(
      (img: HTMLImageElement) => img.complete && img.naturalWidth > 0
    );
    expect(isLoaded).toBe(true);
  });

  test("U3: handles missing/invalid destination slug cleanly with 404 recovery card", async ({ page }) => {
    await page.goto("/destinations/non-existent-destination-slug-xyz");

    await expect(page.getByRole("heading", { name: "Destination Not Found" })).toBeVisible();
    const recoverLink = page.getByRole("link", { name: "Browse Destinations" }).first();
    await expect(recoverLink).toBeVisible();
    await recoverLink.click();
    await expect(page).toHaveURL(/\/destinations$/);
  });

  test("U4: preserves URL across back navigation between /destinations and /destinations/[slug]", async ({
    page
  }) => {
    await page.goto("/destinations");
    await page.goto("/destinations/kochi");
    await expect(page).toHaveURL(/\/destinations\/kochi/);

    await page.goBack();
    await expect(page).toHaveURL(/\/destinations$/);
  });

  test("U5: shows mobile WhatsApp CTA with destination context", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/destinations/munnar");

    const whatsappAside = page.locator("aside[aria-label='Direct travel desk support']");
    await expect(whatsappAside).toBeVisible();
    const whatsappLink = whatsappAside.getByRole("link", { name: /Ask Local Desk/i });
    await expect(whatsappLink).toBeVisible();
    const href = await whatsappLink.getAttribute("href");
    expect(href).toContain("Munnar");
  });

  test("Redirects: /kerala, /kerala/[slug], /kerala/[slug]/places/[place] and /explore redirect permanently to /destinations", async ({
    page,
    request
  }) => {
    test.setTimeout(60000);

    const checkPermanent = async (urlPath: string, expectedLocationSuffix: string) => {
      const res = await request.get(urlPath, { maxRedirects: 0 });
      expect([301, 308]).toContain(res.status());
      expect(res.headers()["location"]).toContain(expectedLocationSuffix);
    };

    await checkPermanent("/kerala", "/destinations");
    await checkPermanent("/kerala/kochi", "/destinations/kochi");
    await checkPermanent(
      "/kerala/munnar/places/eravikulam-national-park",
      "/destinations/munnar/places/eravikulam-national-park"
    );
    await checkPermanent("/explore/kochi", "/destinations/kochi");

    await page.goto("/kerala/munnar", { waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/destinations\/munnar/);
  });

  test("Responsive checks at 360px, 390px, 768px, and 1440px", async ({ page }) => {
    await page.goto("/destinations/munnar");
    await expect(page.getByRole("heading", { name: "Munnar" }).first()).toBeVisible();

    const viewports = [
      { width: 360, height: 740 },
      { width: 390, height: 844 },
      { width: 768, height: 1024 },
      { width: 1440, height: 900 }
    ];

    for (const vp of viewports) {
      await page.setViewportSize(vp);
      await expect(page.getByRole("heading", { name: "Munnar" }).first()).toBeVisible();
    }
  });
});
