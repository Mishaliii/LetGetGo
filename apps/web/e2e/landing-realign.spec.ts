import { test, expect } from "@playwright/test";

test.describe("Slice C2c — Landing Page Realignment to 01-home reference", () => {
  test("verifies realigned landing page layout, white hero, single search, and footer", async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error" && !msg.text().includes("favicon.ico")) {
        consoleErrors.push(msg.text());
      }
    });

    await page.goto("/");
    expect(consoleErrors).toEqual([]);

    // 1. Thin corner bar (no Create Trip with AI pill matching legacy .header-strip)
    await expect(page.getByRole("link", { name: "Create Trip with AI" })).toHaveCount(0);

    await expect(page.getByRole("link", { name: /Login|My Profile/i }).first()).toBeVisible();

    // 2. White hero with single search field "Where to?" and round "go" button
    const searchInput = page.getByRole("textbox", { name: "Search destination or service" });
    await expect(searchInput).toBeVisible();
    await expect(searchInput).toHaveAttribute("placeholder", "Where to?");

    const goButton = page.getByRole("button", { name: "Submit search" });
    await expect(goButton).toBeVisible();
    await expect(goButton).toContainText("go");

    // Legacy Nearby & Recently viewed panel (Popular in Kerala & tagline removed)
    await expect(page.getByTestId("nearby-recent-panel")).toBeVisible();
    await expect(page.getByRole("button", { name: "Nearby" })).toBeVisible();
    await expect(page.getByText("Popular in Kerala")).toHaveCount(0);

    // Verify NO second search field exists
    const allTextboxes = page.getByRole("textbox");
    // Only search input + footer CTA email input exist
    expect(await allTextboxes.count()).toBeLessThanOrEqual(2);

    // 3. Sections: Packages, Hotel, Car Services, Flight trips
    await expect(page.getByRole("heading", { name: "Explore Our Packages from Thrillworth.com" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Explore Our Hotel By Category" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Explore Our Medical Packages" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Explore Our Flight Trips" })).toBeVisible();

    // 4. Verify Trains and Cruise are HIDDEN
    await expect(page.getByText("Explore Our Train Services")).toBeHidden();
    await expect(page.getByText("Explore Our Cruise Services")).toBeHidden();

    // 5. Promo band (grammar fixed, no unprovable claims)
    await expect(page.getByText("Experience Flights and Hotel Booking with")).toBeVisible();

    // 6. 5-Column gradient footer & SEO blocks
    await expect(page.getByRole("heading", { name: "Product Offering" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Why LetGetGo" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Booking Flights with LetGetGo" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Domestic Travel with LetGetGo" })).toBeVisible();

    // 7. CTA Band & About tabs
    await expect(page.getByText("Plan your Kerala trip")).toBeVisible();
    await expect(page.getByPlaceholder("Where do you want to go?")).toBeVisible();
    await expect(page.getByRole("button", { name: "About Us" })).toBeVisible();
  });

  test("types an AI query in 'Where to?' and lands on the correct route", async ({ page }) => {
    await page.goto("/");

    const searchInput = page.getByRole("textbox", { name: "Search destination or service" });
    await searchInput.fill("Taxi from Cochin airport to Munnar tomorrow for 2 people");

    const goButton = page.getByRole("button", { name: "Submit search" });
    await goButton.click();

    // Redirects to /transfers with prefilled params
    await page.waitForURL(/\/transfers/, { timeout: 10000 });
    expect(page.url()).toContain("/transfers");
    expect(page.url()).toContain("origin=kochi");
    expect(page.url()).toContain("destination=munnar");
  });

  test("handles ambiguous query with suggested disambiguation options", async ({ page }) => {
    await page.goto("/");

    const searchInput = page.getByRole("textbox", { name: "Search destination or service" });
    await searchInput.fill("tell me something fun");

    const goButton = page.getByRole("button", { name: "Submit search" });
    await goButton.click();

    // Suggestions panel appears
    await expect(page.getByText(/Suggested places & options/)).toBeVisible({ timeout: 10000 });
    await expect(page.getByRole("main").getByRole("link", { name: "Transfers", exact: true })).toBeVisible();
    await expect(page.getByRole("main").getByRole("link", { name: "Stays", exact: true })).toBeVisible();
  });

  test("renders responsive layout cleanly at mobile width without horizontal overflow", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    // Persistent mobile WhatsApp CTA
    const whatsappBtn = page.locator('aside[aria-label="Direct travel desk support"]');
    await expect(whatsappBtn).toBeVisible();

    // Check no horizontal scrollbar
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 1);
  });
});
