import { test, expect } from "@playwright/test";

test.describe("Slice D2b: Landing, Packages & Flights Polish", () => {
  test("D2b.1: Package card caption matches badge (Alappuzha never shows Kumarakom), distinct Munnar photos, and hidden carousel scrollbars", async ({
    page
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "domcontentloaded" });

    // First Alappuzha card shows Alappuzha caption matching its badge, never Kumarakom
    const alappuzhaCard = page
      .locator('[data-testid="deck-card"]')
      .filter({ hasText: "Vembanad Houseboat Voyage" })
      .first();
    await expect(alappuzhaCard).toBeVisible();
    const cardText = await alappuzhaCard.innerText();
    expect(cardText).toContain("Alappuzha, Kerala");
    expect(cardText).not.toContain("Kumarakom");

    // Carousel rail hides native scrollbar while remaining scrollable
    const firstRail = page.getByTestId("carousel-rail").first();
    await expect(firstRail).toBeVisible();
    const hasHiddenScrollbar = await firstRail.evaluate((el) => {
      const style = window.getComputedStyle(el);
      return (
        el.classList.contains("no-scrollbar") &&
        (style.scrollbarWidth === "none" || el.scrollWidth >= el.clientWidth)
      );
    });
    expect(hasHiddenScrollbar).toBe(true);

    // Munnar chip shows 4 distinct photos including munnar-kundala-lake.jpg
    const pkgSection = page.locator('section:has-text("Explore Our Packages from Thrillworth.com")');
    await pkgSection.getByTestId("chip-munnar").click();
    const munnarImgs = await pkgSection.locator('[data-testid="deck-card"] img').evaluateAll((imgs) =>
      imgs.map((img) => (img as HTMLImageElement).getAttribute("src") || "")
    );
    expect(munnarImgs.length).toBe(4);
    expect(new Set(munnarImgs).size).toBe(4);
    expect(munnarImgs.some((src) => src.includes("munnar-kundala-lake.jpg"))).toBe(true);
  });

  test("D2b.2: /packages uses 4-column desktop grid with balanced rows, matching captions, and responsive widths", async ({
    page
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/packages", { waitUntil: "domcontentloaded" });

    const grid = page.locator('div.grid:has([data-testid="package-card"])').first();
    await expect(grid).toBeVisible();
    const colsDesktop = await grid.evaluate((el) =>
      window.getComputedStyle(el).gridTemplateColumns.split(" ").length
    );
    expect(colsDesktop).toBe(4);

    // 28 cards divide evenly into 4 columns (no orphan card on last row)
    const cardCount = await page.getByTestId("package-card").count();
    expect(cardCount % 4).toBe(0);

    // First Alappuzha card on /packages also matches Alappuzha caption
    const firstPkgText = await page.getByTestId("package-card").first().innerText();
    expect(firstPkgText).toContain("Alappuzha, Kerala");
    expect(firstPkgText).not.toContain("Kumarakom");

    await page.setViewportSize({ width: 768, height: 1024 });
    const colsTablet = await grid.evaluate((el) =>
      window.getComputedStyle(el).gridTemplateColumns.split(" ").length
    );
    expect(colsTablet).toBe(2);

    await page.setViewportSize({ width: 360, height: 800 });
    const colsMobile = await grid.evaluate((el) =>
      window.getComputedStyle(el).gridTemplateColumns.split(" ").length
    );
    expect(colsMobile).toBe(1);
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(hasOverflow).toBe(false);
  });

  test("D2b.3: Recently viewed displays item-specific destination, stay & package entries alongside Flights to Kerala, and /flights shows neutral Travel Notice", async ({
    page
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });

    // Visit a specific destination
    await page.goto("/destinations/munnar", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(300);

    // Visit a specific stay
    await page.goto("/stays/sample-tea-mist-bungalow", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(300);

    // Visit a specific package location filter
    await page.goto("/packages?loc=alappuzha", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(300);

    // Visit /flights and check neutral Travel Notice
    await page.goto("/flights", { waitUntil: "load" });
    await expect(
      page.getByText("Check airline and airport notices before you travel.")
    ).toBeVisible();
    await expect(page.getByText(/heavy rain/i)).toHaveCount(0);

    // Return home and verify item-specific Recently viewed entries & photos
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const recent = page.getByTestId("recently-viewed-section");
    await expect(recent).toBeVisible();
    const recentText = await recent.innerText();
    expect(recentText).toContain("Flights to Kerala");
    expect(recentText).toContain("Alappuzha Packages");
    expect(recentText).toContain("Sample Tea Mist Bungalow");
    expect(recentText).toContain("Munnar");
    expect(await recent.locator("img").count()).toBeGreaterThanOrEqual(3);
  });
});
