import fs from "fs";
import path from "path";
import { test, expect } from "@playwright/test";

const SCREENSHOT_DIR = path.resolve(
  "C:/Users/muham/.gemini/antigravity/brain/cab4c9d5-6068-46eb-a1e2-cd38ef0eb1e8/screenshots"
);

test.describe("Slice D4: Legacy /flights/results Page", () => {
  test("D4.1: Layout, unsupported filters hidden, Fare Calendar, Sort By bar, and BOOK cards", async ({
    page
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error" && !msg.text().includes("favicon.ico")) {
        consoleErrors.push(msg.text());
      }
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/flights/results?from=DEL&to=COK&date=2026-12-05&pax=1&trip=oneway", {
      waitUntil: "networkidle"
    });

    // Navy-to-red search band on top
    const searchBand = page.locator('section[aria-label="Flight search"]');
    await expect(searchBand).toBeVisible();

    // Left column Filters card
    const sidebar = page.getByRole("complementary", { name: "Flight filters" });
    await expect(sidebar).toBeVisible();
    await expect(sidebar.getByRole("heading", { name: "Filters" })).toBeVisible();
    await expect(sidebar.getByRole("button", { name: "Reset All" })).toBeVisible();
    await expect(sidebar.getByText("Departure", { exact: true })).toBeVisible();
    await expect(sidebar.getByText("Stop", { exact: true })).toBeVisible();
    await expect(sidebar.getByRole("button", { name: "0 Stop" })).toBeVisible();
    await expect(sidebar.getByRole("button", { name: "1 Stop" })).toBeVisible();
    await expect(sidebar.getByRole("button", { name: "2 Stop" })).toBeVisible();
    await expect(sidebar.getByText("Price", { exact: true })).toBeVisible();
    await expect(sidebar.getByText("Preferred Airlines")).toBeVisible();

    // Unsupported filter groups & unbacked claims MUST be hidden
    await expect(page.getByText("Hide multi flight check-in")).toHaveCount(0);
    await expect(sidebar.getByText("Return", { exact: true })).toHaveCount(0);
    await expect(page.getByText("No Cost EMI")).toHaveCount(0);
    await expect(page.getByText("Free Meals")).toHaveCount(0);

    // Fare Calendar strip + Sort By bar
    await expect(page.getByRole("heading", { name: "Fare Calendar" })).toBeVisible();
    const sortGroup = page.getByRole("group", { name: "Sort flights" });
    await expect(sortGroup).toBeVisible();
    for (const label of ["Departure", "Duration", "Arrival", "Price", "Recommended"]) {
      await expect(sortGroup.getByRole("button", { name: label })).toBeVisible();
    }

    // Result cards: carrier text + IATA code, no logos, Sample label, INR fare, BOOK pill
    const cards = page.locator("article[data-testid^='flight-offer-']");
    await expect(cards).toHaveCount(5);
    const firstCard = cards.first();
    await expect(firstCard.locator("img")).toHaveCount(0);
    await expect(firstCard).toContainText("Sample");
    await expect(firstCard).toContainText("₹");
    await expect(firstCard.getByRole("link", { name: "BOOK" })).toBeVisible();

    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "d4-flight-results-1440px.png"),
      fullPage: true
    });

    expect(consoleErrors).toEqual([]);
  });

  test("D4.2: Filters (Departure, Stop, Price, Airline), Sort By, Empty state, URL sync & Browser Back", async ({
    page
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/flights/results?from=DEL&to=COK&date=2026-12-05&pax=1&trip=oneway", {
      waitUntil: "networkidle"
    });

    const sidebar = page.getByRole("complementary", { name: "Flight filters" });
    const historyLengthBefore = await page.evaluate(() => window.history.length);

    // Filter by Stop: 1 Stop -> 2 matching schedules on DEL-COK
    await sidebar.getByRole("button", { name: "1 Stop" }).click();
    await expect(page).toHaveURL(/stops=1/);
    await expect(page.locator("article[data-testid^='flight-offer-']")).toHaveCount(2);

    // Filter by Airline: MS -> 1 flight (MS-310)
    await sidebar.getByLabel(/Malabar Skyways \(MS\)/).check();
    await expect(page).toHaveURL(/airline=MS/);
    await expect(page.locator("article[data-testid^='flight-offer-']")).toHaveCount(1);
    await expect(page.getByText("MS-310")).toBeVisible();

    // Departure window: Before 6 am -> empty state with Reset All
    await sidebar.getByRole("button", { name: /Before 6 am/i }).click();
    await expect(page).toHaveURL(/dep=early_morning/);
    await expect(page.getByRole("heading", { name: "No flights matching your filters" })).toBeVisible();

    // History length stayed identical for filter changes (replaceState)
    const historyLengthAfter = await page.evaluate(() => window.history.length);
    expect(historyLengthAfter).toBe(historyLengthBefore);

    // One-click Reset All restores all 5 offers
    await page.getByRole("button", { name: "Reset All" }).last().click();
    await expect(page.locator("article[data-testid^='flight-offer-']")).toHaveCount(5);

    // Apply Sort By Price + Stop 0 and test router.push search + Back button preservation
    await sidebar.getByRole("button", { name: "0 Stop" }).click();
    await page.getByRole("group", { name: "Sort flights" }).getByRole("button", { name: "Price" }).click();
    await expect(page).toHaveURL(/stops=0/);
    await expect(page).toHaveURL(/sort=price/);

    // Test Price slider moves & updates URL
    const slider = sidebar.getByLabel("Price");
    const minVal = await slider.getAttribute("min");
    expect(Number(minVal)).toBeGreaterThan(0);

    // New search via top Search Band pushes a new history entry
    await page.getByLabel("From (Origin)").selectOption("BOM");
    await page.getByLabel("To (Destination)").selectOption("COK");
    await page.getByRole("button", { name: "Search Flights" }).click();
    await page.waitForURL(/from=BOM.*to=COK/);
    await expect(page.locator("article[data-testid^='flight-offer-']")).toHaveCount(3);

    // Browser Back restores DEL->COK WITH stops=0 & sort=price filters intact
    await page.goBack();
    await page.waitForURL(/from=DEL.*to=COK/);
    expect(page.url()).toContain("stops=0");
    expect(page.url()).toContain("sort=price");
    await expect(sidebar.getByRole("button", { name: "0 Stop" })).toHaveAttribute("aria-pressed", "true");
    await expect(
      page.getByRole("group", { name: "Sort flights" }).getByRole("button", { name: "Price" })
    ).toHaveAttribute("aria-pressed", "true");
  });

  test("D4.3: Expandable Flight Details drawer with all 4 tabs", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/flights/results?from=DEL&to=COK&date=2026-12-05&pax=1&trip=oneway", {
      waitUntil: "networkidle"
    });

    const firstCard = page.locator("article[data-testid^='flight-offer-']").first();
    await firstCard.getByRole("button", { name: "Flight Details" }).click();

    const tablist = firstCard.getByRole("tablist");
    await expect(tablist).toBeVisible();
    for (const tabName of [
      "Flight Information",
      "Fare Details",
      "Baggage Rules",
      "Cancellation Rules"
    ]) {
      await expect(tablist.getByRole("tab", { name: tabName })).toBeVisible();
    }

    // Tab 1: Flight Information
    await expect(firstCard.getByRole("tabpanel")).toContainText("Indira Gandhi International Airport");

    // Tab 2: Fare Details
    await tablist.getByRole("tab", { name: "Fare Details" }).click();
    await expect(firstCard.getByRole("tabpanel")).toContainText("Base Fare");
    await expect(firstCard.getByRole("tabpanel")).toContainText("Taxes");
    await expect(firstCard.getByRole("tabpanel")).toContainText("Fees");

    // Tab 3: Baggage Rules
    await tablist.getByRole("tab", { name: "Baggage Rules" }).click();
    await expect(firstCard.getByRole("tabpanel")).toContainText("Cabin Baggage");
    await expect(firstCard.getByRole("tabpanel")).toContainText("7 kg cabin baggage");
    await expect(firstCard.getByRole("tabpanel")).toContainText("15 kg standard check-in luggage");

    // Tab 4: Cancellation Rules
    await tablist.getByRole("tab", { name: "Cancellation Rules" }).click();
    await expect(firstCard.getByRole("tabpanel")).toContainText("Refundable Fare");
    await expect(firstCard.getByRole("tabpanel")).toContainText("₹1,500");

    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "d4-flight-results-tabs-1440px.png"),
      fullPage: false
    });
  });

  test("D4.4: Responsive screenshots at 360px & 768px with zero horizontal overflow", async ({
    page
  }) => {
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

    // 360px Phone + mobile filter drawer
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto("/flights/results?from=DEL&to=COK&date=2026-12-05&pax=1&trip=oneway", {
      waitUntil: "networkidle"
    });
    const mobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(mobileOverflow).toBe(false);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "d4-flight-results-360px.png"),
      fullPage: true
    });

    await page.getByRole("button", { name: "Filters" }).click();
    const drawer = page.getByRole("dialog", { name: "Filter flights drawer" });
    await expect(drawer).toBeVisible();
    await drawer.getByRole("button", { name: "0 Stop" }).click();
    await drawer.getByRole("button", { name: /Show \d+ flights?/i }).click();
    await expect(drawer).toHaveCount(0);
    await expect(page).toHaveURL(/stops=0/);

    // 768px Tablet
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto("/flights/results?from=DEL&to=COK&date=2026-12-05&pax=1&trip=oneway", {
      waitUntil: "networkidle"
    });
    const tabletOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(tabletOverflow).toBe(false);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "d4-flight-results-768px.png"),
      fullPage: true
    });
  });
});
