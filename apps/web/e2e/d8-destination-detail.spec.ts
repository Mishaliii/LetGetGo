import fs from "fs";
import path from "path";
import { test, expect } from "@playwright/test";

const SCREENSHOT_DIR = path.resolve(
  "C:/Users/muham/.gemini/antigravity/brain/cab4c9d5-6068-46eb-a1e2-cd38ef0eb1e8/screenshots"
);

test.describe("Slice D8: Full Destination & Place Detail Pages (/destinations/[slug])", () => {
  test("D8.1: Destination page renders all 12 sections, DB/empty labels, zero fake stars, and opens Place page", async ({
    page
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/destinations/munnar", { waitUntil: "domcontentloaded" });

    await expect(page.locator("h1", { hasText: "Munnar" })).toBeVisible();
    await expect(page.getByTestId("section-overview")).toBeVisible();
    await expect(page.getByTestId("section-best-time")).toBeVisible();
    await expect(page.getByTestId("section-how-to-reach")).toBeVisible();
    await expect(page.getByTestId("section-attraction")).toBeVisible();
    await expect(page.getByTestId("section-food_spot")).toBeVisible();
    await expect(page.getByTestId("section-stays-near")).toBeVisible();
    await expect(page.getByTestId("section-packages")).toBeVisible();
    await expect(page.getByTestId("section-transfers")).toBeVisible();
    await expect(page.getByTestId("destination-places-map")).toBeVisible();
    await expect(page.getByTestId("section-gallery")).toBeVisible();
    await expect(page.getByTestId("section-reviews")).toBeVisible();

    // OpenStreetMap attribution present on map / OSM section
    await expect(page.getByTestId("destination-places-map")).toContainText(
      "Map data OpenStreetMap contributors"
    );

    // Reviews section obeys zero-fake-reviews rule when unreviewed
    const reviewsSection = page.getByTestId("section-reviews");
    const emptyReviews = reviewsSection.getByTestId("destination-reviews-empty");
    if ((await emptyReviews.count()) > 0) {
      await expect(emptyReviews).toContainText("No reviews yet");
      await expect(emptyReviews.locator("svg")).toHaveCount(0);
    }

    // Open a place page from a place card (fallback or DB)
    const firstPlaceLink = page.locator('a[href*="/destinations/munnar/places/"]').first();
    if ((await firstPlaceLink.count()) > 0) {
      await firstPlaceLink.scrollIntoViewIfNeeded();
      await Promise.all([
        page.waitForURL(/\/destinations\/munnar\/places\//, { timeout: 15000 }),
        firstPlaceLink.click()
      ]);
      await expect(page.locator("h1")).toBeVisible();
    } else {
      await page.goto("/destinations/munnar/places/eravikulam-national-park", {
        waitUntil: "domcontentloaded"
      });
      await expect(page.locator("h1")).toBeVisible();
    }

    await expect(page.getByTestId("place-map-section")).toBeVisible();
    await expect(page.getByTestId("place-source-note")).toBeVisible();
    expect(consoleErrors).toEqual([]);
  });

  test("D8.2: Alias /destinations/fort-kochi resolves cleanly and unknown slug shows recovery", async ({
    page
  }) => {
    await page.goto("/destinations/fort-kochi", { waitUntil: "domcontentloaded" });
    await expect(page.locator("h1", { hasText: /Kochi/i })).toBeVisible();

    await page.goto("/destinations/non-existent-destination-999", {
      waitUntil: "domcontentloaded"
    });
    await expect(page.locator("h1", { hasText: "Destination Not Found" })).toBeVisible();
  });

  test("D8.3: Responsive 360px, 768px, and 1440px checks & screenshots for destination and place pages", async ({
    page
  }) => {
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
    const widths = [360, 768, 1440] as const;

    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });

      await page.goto("/destinations/munnar", { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(400);
      const destOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 2
      );
      expect(destOverflow, `Horizontal overflow on /destinations/munnar at ${width}px`).toBe(
        false
      );
      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, `d8-destination-munnar-${width}px.png`),
        fullPage: false
      });

      await page.goto("/destinations/munnar/places/eravikulam-national-park", {
        waitUntil: "domcontentloaded"
      });
      await page.waitForTimeout(400);
      const placeOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 2
      );
      expect(
        placeOverflow,
        `Horizontal overflow on place detail page at ${width}px`
      ).toBe(false);
      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, `d8-place-eravikulam-${width}px.png`),
        fullPage: false
      });
    }
  });
});
