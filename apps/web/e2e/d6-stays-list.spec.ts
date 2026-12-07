import fs from "fs";
import path from "path";
import { test, expect } from "@playwright/test";

const SCREENSHOT_DIR = path.resolve(
  "C:/Users/muham/.gemini/antigravity/brain/cab4c9d5-6068-46eb-a1e2-cd38ef0eb1e8/screenshots"
);

test.describe("Slice D6: Legacy /stays List & MapLibre Page", () => {
  test("D6.1: Navy-to-red Stays band, horizontal filter bar (Guest rating hidden), 4 Sort tabs, cards, MapLibre + Open in Maps", async ({
    page
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error" && !msg.text().includes("favicon.ico")) {
        consoleErrors.push(msg.text());
      }
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/stays", { waitUntil: "domcontentloaded" });
    await expect(page.getByText("Demo data:")).toBeVisible();

    // Demo banner + Navy-to-red Stays band
    await expect(page.getByText("Demo data:")).toBeVisible();
    const searchBand = page.locator('section[aria-label="Stays search"]');
    await expect(searchBand).toBeVisible();
    await expect(searchBand.getByRole("heading", { name: "Stays", level: 1 })).toBeVisible();
    await expect(searchBand.getByLabel("Enter a hotel name or Destination")).toBeVisible();
    await expect(searchBand.getByLabel("Check-in Date")).toBeVisible();
    await expect(searchBand.getByLabel("Check-out Date")).toBeVisible();
    await expect(searchBand.getByRole("button", { name: "Search", exact: true })).toBeVisible();

    // Filter row under the band: Price/night slider, Property Type pills, Location, More Filter; NO Guest rating
    const filterBar = page.locator('section[aria-label="Stays filters"]');
    await expect(filterBar).toBeVisible();
    await expect(filterBar.getByLabel("Price/night")).toBeVisible();
    await expect(
      filterBar
        .getByRole("group", { name: "Property Type" })
        .getByRole("button", { name: "All", exact: true })
    ).toBeVisible();
    await expect(filterBar.getByRole("button", { name: "Hotel", exact: true })).toBeVisible();
    await expect(
      filterBar.getByRole("button", { name: "Hotel/Apartments", exact: true })
    ).toBeVisible();
    await expect(filterBar.getByRole("button", { name: "Resort", exact: true })).toBeVisible();
    await expect(filterBar.getByText("Guest rating")).toHaveCount(0);
    await expect(filterBar.getByText("Location")).toBeVisible();
    await expect(filterBar.getByText("More Filter")).toBeVisible();

    // Sort tabs: Best Match, Lowest Price First (Top Viewed omitted; Distance hidden without destination/visitor location)
    const sortTabs = page.getByRole("tablist", { name: "Sort stays" });
    await expect(sortTabs).toBeVisible();
    for (const tab of ["Best Match", "Lowest Price First"]) {
      await expect(sortTabs.getByRole("tab", { name: tab })).toBeVisible();
    }
    await expect(sortTabs.getByRole("tab", { name: /Top Viewed/i })).toHaveCount(0);
    await expect(sortTabs.getByRole("tab", { name: /Distance/i })).toHaveCount(0);
    await expect(sortTabs.getByText(/Secret deal/i)).toHaveCount(0);

    // Left result cards: Sample badge, No reviews yet, Details & Book buttons, zero OYO / USD / strike discounts
    const cards = page.locator('[data-testid="stay-card"]');
    const count = await cards.count();
    expect(count).toBeGreaterThanOrEqual(4);
    const firstCard = cards.first();
    await expect(firstCard).toContainText("No reviews yet");
    await expect(firstCard).toContainText("Sample");
    await expect(firstCard).toContainText("₹");
    await expect(firstCard.getByRole("link", { name: "Details" })).toBeVisible();
    await expect(firstCard.getByRole("link", { name: "Book" })).toBeVisible();
    expect(await firstCard.locator("strike").count()).toBe(0);

    // Right column MapLibre + Open in Maps (no Google iframe)
    const mapAside = page.getByRole("complementary", { name: "Stays map" });
    await expect(mapAside).toBeVisible();
    await expect(mapAside.getByRole("link", { name: /Open in Maps/i })).toBeVisible();
    await expect(page.locator('iframe[src*="google.com/maps"]')).toHaveCount(0);

    // Zero banned text
    const bodyText = await page.locator("body").innerText();
    expect(bodyText).not.toContain("OYO");
    expect(bodyText).not.toContain("Free Breakefast");

    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "d6-stays-list-1440px.png"),
      fullPage: true
    });

    expect(consoleErrors).toEqual([]);
  });

  test("D6.2: Search keyword, Location/More filters, Sort tabs, Empty state + Reset All, URL sync & Browser Back", async ({
    page
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/stays", { waitUntil: "domcontentloaded" });
    await expect(page.getByText("Demo data:")).toBeVisible();

    const filterBar = page.locator('section[aria-label="Stays filters"]');
    const sortTabs = page.getByRole("tablist", { name: "Sort stays" });
    const historyBefore = await page.evaluate(() => window.history.length);

    // Filter by Location popover -> Munnar (Distance tab appears as "Distance from Munnar")
    await page.getByTestId("stays-location-trigger").click();
    await page.locator("#stays-location-area").fill("Munnar");
    await filterBar.getByRole("button", { name: "Done" }).click();
    await expect(page).toHaveURL(/location=Munnar/);
    await expect(page.locator('[data-testid="stay-card"]')).toHaveCount(1);
    await expect(sortTabs.getByRole("tab", { name: "Distance from Munnar" })).toBeVisible();

    // Sort by Lowest Price First via replaceState
    await sortTabs.getByRole("tab", { name: "Lowest Price First" }).click();
    await expect(page).toHaveURL(/sort=price_asc/);
    const historyAfterFilters = await page.evaluate(() => window.history.length);
    expect(historyAfterFilters).toBe(historyBefore);

    // Property Type pill "Hotel" (0 in demo catalog) -> triggers empty state with Reset All
    await filterBar.getByRole("button", { name: "Hotel", exact: true }).click();
    await expect(page.getByText("No stays matching your filters")).toBeVisible();
    await page.getByRole("button", { name: "Reset All" }).last().click();
    await expect(page.locator('[data-testid="stay-card"]').first()).toBeVisible();

    // Apply Resort filter via replaceState, then submit keyword search (push), then Back restores filter
    await filterBar.getByRole("button", { name: "Resort", exact: true }).click();
    await expect(page).toHaveURL(/propertyType=Resort/);
    await page.getByLabel("Enter a hotel name or Destination").fill("Backwater");
    await page.getByRole("button", { name: "Search", exact: true }).click();
    await page.waitForURL(/destination=Backwater/);
    await expect(page.locator('[data-testid="stay-card"]')).toHaveCount(1);

    await page.goBack();
    await page.waitForURL((url) => !url.searchParams.has("destination"));
    expect(page.url()).toContain("propertyType=Resort");
    await expect(
      filterBar.getByRole("button", { name: "Resort", exact: true })
    ).toHaveAttribute("aria-pressed", "true");
    await expect(
      page.getByRole("heading", { name: "Sample Tea Mist Bungalow", level: 2 })
    ).toHaveCount(0);
    await filterBar.getByRole("button", { name: "Reset All" }).click();
    await expect(
      page.getByRole("heading", { name: "Sample Tea Mist Bungalow", level: 2 })
    ).toBeVisible();
  });

  test("D6.3: Responsive checks at 360px (with Map toggle) and 768px with zero overflow", async ({
    page
  }) => {
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

    // 360px Phone: map hidden until clicking "Map" toggle
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto("/stays", { waitUntil: "networkidle" });

    const mapToggle = page.getByRole("button", { name: "Map", exact: true });
    await expect(mapToggle).toBeVisible();
    await expect(page.getByRole("complementary", { name: "Stays map" })).toBeHidden();

    const overflowMobile = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(overflowMobile).toBe(false);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "d6-stays-list-360px.png"),
      fullPage: true
    });

    // Click Map toggle -> reveals MapLibre panel + pins + "Open in Maps"
    await mapToggle.click();
    await expect(page.getByRole("complementary", { name: "Stays map" })).toBeVisible();
    await expect(page.getByRole("link", { name: /Open in Maps/i })).toBeVisible();
    await expect(page.getByTestId("stays-maplibre").locator("button").first()).toBeVisible();
    await page.waitForTimeout(400);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "d6-stays-map-360px.png"),
      fullPage: false
    });

    // 768px Tablet
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto("/stays", { waitUntil: "networkidle" });
    const overflowTablet = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(overflowTablet).toBe(false);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "d6-stays-list-768px.png"),
      fullPage: true
    });
  });
});
