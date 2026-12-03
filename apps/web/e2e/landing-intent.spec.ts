import { test, expect } from "@playwright/test";

test.describe("Slice C2 — Landing Page & AI Intent Search", () => {
  test("verifies legacy landing page hero, Nearby panel, and navigation entry points", async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error" && !msg.text().includes("favicon.ico")) {
        consoleErrors.push(msg.text());
      }
    });

    await page.goto("/");
    expect(consoleErrors).toEqual([]);

    // Legacy top strip omits Create Trip with AI pill
    await expect(page.getByRole("link", { name: "Create Trip with AI" })).toHaveCount(0);
    await expect(page.getByRole("link", { name: /Login|My Profile/i }).first()).toBeVisible();

    // Check "Where to?" search box & "go" button
    const searchInput = page.getByRole("textbox", { name: "Search destination or service" });
    await expect(searchInput).toBeVisible();
    await expect(searchInput).toHaveAttribute("placeholder", "Where to?");

    const goButton = page.getByRole("button", { name: "Submit search" });
    await expect(goButton).toBeVisible();

    // Check Nearby panel & View more navigation entry point
    await expect(page.getByTestId("nearby-recent-panel")).toBeVisible();
    await expect(page.getByRole("button", { name: "Nearby" })).toBeVisible();
    await expect(page.getByRole("link", { name: "View more" }).first()).toBeVisible();
  });

  test("executes confident AI intent search and redirects to transfer booking", async ({ page }) => {
    await page.goto("/");

    const searchInput = page.getByRole("textbox", { name: "Search destination or service" });
    await expect(searchInput).toBeVisible();

    // Type query
    await searchInput.fill("Taxi from Cochin airport to Munnar tomorrow for 2 people");

    // Submit search
    const searchButton = page.getByRole("button", { name: "Submit search" });
    await searchButton.click();

    // Verify redirected URL contains /transfers and prefilled locations
    await page.waitForURL(/\/transfers/, { timeout: 10000 });
    expect(page.url()).toContain("/transfers");
    expect(page.url()).toContain("origin=kochi");
    expect(page.url()).toContain("destination=munnar");

    // Verify route origin & destination render on transfers page
    await expect(page.getByRole("heading", { name: /Point-to-Point & Airport Transfers/i })).toBeVisible();
    await expect(page.getByText(/KOCHI|Cochin Airport/i).first()).toBeVisible();
  });

  test("handles low-confidence / unknown queries with disambiguation suggestions", async ({ page }) => {
    await page.goto("/");

    const searchInput = page.getByRole("textbox", { name: "Search destination or service" });
    await searchInput.fill("hello there good morning");

    const searchButton = page.getByRole("button", { name: "Submit search" });
    await searchButton.click();

    // Suggestions panel appears cleanly without navigation
    await expect(page.getByText(/Suggested places & options/)).toBeVisible({ timeout: 10000 });

    const mainSection = page.getByRole("main");
    await expect(mainSection.getByRole("link", { name: "Transfers", exact: true })).toBeVisible();
    await expect(mainSection.getByRole("link", { name: "Stays", exact: true })).toBeVisible();
  });

  test("allows switching location and category chips without page reload", async ({ page }) => {
    await page.goto("/");

    const initialUrl = page.url();
    const munnarChip = page.getByTestId("chip-munnar");
    await munnarChip.scrollIntoViewIfNeeded();
    await expect(munnarChip).toBeVisible();
    await munnarChip.click();

    await expect(page.getByText("Munnar Misty Tea Plantation Trail").first()).toBeVisible();
    expect(page.url()).toBe(initialUrl);

    const kovalamChip = page.getByTestId("chip-kovalam");
    await kovalamChip.click();
    await expect(page.getByText("Kovalam Lighthouse & Coastal Break").first()).toBeVisible();
  });
});
