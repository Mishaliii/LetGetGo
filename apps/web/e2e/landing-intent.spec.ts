import { test, expect } from "@playwright/test";

test.describe("Slice C2 — Landing Page & AI Intent Search", () => {
  test("verifies landing page structure, legacy tokens, and category pills", async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error" && !msg.text().includes("favicon.ico")) {
        consoleErrors.push(msg.text());
      }
    });

    await page.goto("/");
    expect(consoleErrors).toEqual([]);

    // Check category navigation pills
    const flightsPill = page.locator('nav[aria-label="Travel Categories"]').getByRole("button", { name: "Flights" });
    await expect(flightsPill).toBeVisible();

    const staysPill = page.locator('nav[aria-label="Travel Categories"]').getByRole("button", { name: "Stays" });
    await expect(staysPill).toBeVisible();

    const transfersPill = page.locator('nav[aria-label="Travel Categories"]').getByRole("button", { name: "Transfers" });
    await expect(transfersPill).toBeVisible();

    // Check Search Hero heading
    const searchHeading = page.locator("h1");
    await expect(searchHeading).toContainText("Where in Kerala are you headed?");

    // Check placeholder honesty (no fake prices)
    const placeholderFares = page.locator("text=₹ ----");
    await expect(placeholderFares.first()).toBeVisible();
  });

  test("executes confident AI intent search and redirects to transfer booking", async ({ page }) => {
    await page.goto("/");

    const searchInput = page.getByRole("textbox");
    await expect(searchInput).toBeVisible();

    // Type query
    await searchInput.fill("Taxi from Cochin airport to Munnar tomorrow for 2 people");
    
    // Submit search
    const searchButton = page.locator('button[type="submit"]:has-text("Search")');
    await searchButton.click();

    // Verify redirected URL contains /transfers and prefilled locations
    await page.waitForURL(/\/transfers/, { timeout: 10000 });
    expect(page.url()).toContain("/transfers");
    expect(page.url()).toContain("origin=kochi");
    expect(page.url()).toContain("destination=munnar");

    // Verify destination title on transfers page
    await expect(page.locator("h1")).toContainText("KOCHI");
  });

  test("handles low-confidence / unknown queries with disambiguation suggestions", async ({ page }) => {
    await page.goto("/");

    const searchInput = page.getByRole("textbox");
    await searchInput.fill("hello there good morning");

    const searchButton = page.locator('button[type="submit"]:has-text("Search")');
    await searchButton.click();

    // Disambiguation dialog/modal should appear
    const dialog = page.locator('[role="dialog"]');
    await expect(dialog).toBeVisible({ timeout: 10000 });
    await expect(dialog.locator("text=We weren't completely sure of your query.")).toBeVisible();

    // Should have links to Verified Transfers, Partner Flights, and Kerala Field Guides
    const transfersLink = dialog.locator('a[href*="/transfers"]');
    await expect(transfersLink).toBeVisible();

    // Close dialog
    const closeButton = dialog.locator('button[aria-label="Close suggestions"]');
    await closeButton.click();
    await expect(dialog).toBeHidden();
  });

  test("allows switching offers categories without page reload", async ({ page }) => {
    await page.goto("/");

    const transfersTab = page.locator('button[role="tab"]:has-text("Verified Transfers")');
    await expect(transfersTab).toBeVisible();
    await transfersTab.scrollIntoViewIfNeeded();
    await transfersTab.click();

    // Active state
    await expect(transfersTab).toHaveAttribute("aria-selected", "true");

    const flightsTab = page.locator('button[role="tab"]:has-text("Partner Flights")');
    await flightsTab.scrollIntoViewIfNeeded();
    await flightsTab.click();
    await expect(flightsTab).toHaveAttribute("aria-selected", "true");
  });
});
