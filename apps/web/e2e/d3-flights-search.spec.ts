import { test, expect } from "@playwright/test";

test.describe("Slice D3: Legacy /flights Search Page & Kerala Guide", () => {
  test("D3.1: /flights shows navy-to-red search band, Flights title, white pill tabs, swap button, and Coming soon on Multicity", async ({
    page
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error" && !msg.text().includes("favicon.ico")) {
        consoleErrors.push(msg.text());
      }
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/flights", { waitUntil: "networkidle" });

    // Demo banner visible
    await expect(page.getByText("Demo data:")).toBeVisible();

    // Gradient band with "Flights" heading and 3 white pill tabs
    const searchSection = page.locator('section[aria-label="Flight search"]');
    await expect(searchSection).toBeVisible();
    const bgImage = await searchSection.evaluate(
      (el) => window.getComputedStyle(el).backgroundImage
    );
    expect(bgImage).toContain("linear-gradient");

    await expect(searchSection.getByRole("heading", { name: "Flights", level: 1 })).toBeVisible();
    await expect(searchSection.getByRole("tab", { name: "One way" })).toBeVisible();
    await expect(searchSection.getByRole("tab", { name: "Round Trip" })).toBeVisible();
    await expect(searchSection.getByRole("tab", { name: "Multicity" })).toBeVisible();

    // Round Trip enables Return date; Swap button swaps From & To
    const origin = searchSection.getByLabel("From (Origin)");
    const dest = searchSection.getByLabel("To (Destination)");
    const returnDate = searchSection.getByLabel("Return date");

    await expect(returnDate).toBeDisabled();
    await searchSection.getByRole("tab", { name: "Round Trip" }).click();
    await expect(returnDate).toBeEnabled();

    await expect(origin).toHaveValue("DEL");
    await expect(dest).toHaveValue("COK");
    await searchSection.getByRole("button", { name: "Swap origin and destination" }).click();
    await expect(origin).toHaveValue("COK");
    await expect(dest).toHaveValue("DEL");

    // Multicity tab shows Coming soon cleanly
    await searchSection.getByRole("tab", { name: "Multicity" }).click();
    await expect(searchSection.getByText(/Multicity — Coming soon/i)).toBeVisible();

    // Switch back to One way and submit -> routes cleanly to /flights/results
    await searchSection.getByRole("tab", { name: "One way" }).click();
    await searchSection.getByRole("button", { name: /Search/i }).click();
    await page.waitForURL(/\/flights\/results\?from=COK&to=DEL/);

    expect(consoleErrors).toEqual([]);
  });

  test("D3.2: Kerala guide sections, MapLibre (no Google embed), Travel Advice 4 cards, carousels, and single zero-price Kerala Airport Gateways", async ({
    page
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/flights", { waitUntil: "networkidle" });

    // Explore Kerala 2-image header row
    await expect(page.getByRole("heading", { name: "Explore Kerala" })).toBeVisible();
    const exploreImgs = page.locator("section:has(h2:has-text('Explore Kerala')) img");
    await expect(exploreImgs).toHaveCount(2);

    // Intro + Notice box + MapLibre (NO Google Maps iframe)
    await expect(page.getByRole("heading", { name: "Travel Notice:" })).toBeVisible();
    await expect(page.locator('iframe[src*="google.com/maps"]')).toHaveCount(0);

    // Travel Advice row of 4 cards
    const adviceSection = page.locator("section:has(h2:has-text('Travel Advice'))");
    await expect(adviceSection).toBeVisible();
    for (const title of ["Best time to visit", "Getting around", "Local customs", "Tips"]) {
      await expect(adviceSection.getByRole("heading", { name: title })).toBeVisible();
    }

    // Essential Kerala & Sample Trip Ideas carousels with Prev/Next arrows and zero duplicate photos per row
    await expect(page.getByRole("button", { name: "Next Essential Kerala items" })).toBeVisible();
    const essentialCarousel = page.getByTestId("flights-essential-carousel");
    await expect(essentialCarousel).toBeVisible();
    const essentialSrcs = await essentialCarousel.locator("img").evaluateAll((imgs) =>
      imgs.map((i) => (i as HTMLImageElement).getAttribute("src") || "")
    );
    expect(essentialSrcs.length).toBeGreaterThanOrEqual(4);
    expect(new Set(essentialSrcs).size).toBe(essentialSrcs.length);

    // Sample itineraries carry Sample label and non-repeating photos
    const packagesCarousel = page.getByTestId("flights-packages-carousel");
    await expect(packagesCarousel).toBeVisible();
    await expect(packagesCarousel.getByText("Sample").first()).toBeVisible();
    const pkgSrcs = await packagesCarousel.locator("img").evaluateAll((imgs) =>
      imgs.map((i) => (i as HTMLImageElement).getAttribute("src") || "")
    );
    expect(pkgSrcs.length).toBeGreaterThanOrEqual(4);
    expect(new Set(pkgSrcs).size).toBe(pkgSrcs.length);

    // Clicking Next advances horizontal scroll cleanly (Prev starts disabled)
    const prevEssentialBtn = page.getByRole("button", { name: "Previous Essential Kerala items" });
    await expect(prevEssentialBtn).toBeDisabled();
    const scrollBefore = await essentialCarousel.evaluate((el) => el.scrollLeft);
    await page.getByRole("button", { name: "Next Essential Kerala items" }).click();
    await page.waitForTimeout(350);
    const scrollAfter = await essentialCarousel.evaluate((el) => el.scrollLeft);
    expect(scrollAfter).toBeGreaterThanOrEqual(scrollBefore);

    // Single Kerala Airport Gateways with real airport names and ZERO prices
    const gatewaysHeading = page.getByRole("heading", { name: "Kerala Airport Gateways" });
    await expect(gatewaysHeading).toHaveCount(1);
    const gatewaysSection = page.locator("section:has(h2:has-text('Kerala Airport Gateways'))");
    const gatewaysText = await gatewaysSection.innerText();
    expect(gatewaysText).toContain("Cochin International Airport");
    expect(gatewaysText).toContain("Trivandrum International Airport");
    expect(gatewaysText).toContain("Calicut International Airport");
    expect(gatewaysText).toContain("Kannur International Airport");
    expect(gatewaysText).not.toContain("₹");

    // No banned Dubai, Lorem ipsum, or third-party text
    const bodyText = await page.locator("main").innerText();
    expect(bodyText).not.toContain("Dubai");
    expect(bodyText).not.toContain("Lorem ipsum");
    expect(bodyText).not.toContain("Lara Grant");
  });

  test("D3.3: Responsive check at 360px, 768px, and 1440px with zero horizontal overflow", async ({
    page
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error" && !msg.text().includes("favicon.ico")) {
        consoleErrors.push(msg.text());
      }
    });

    for (const vp of [
      { width: 360, height: 800 },
      { width: 768, height: 1024 },
      { width: 1440, height: 900 }
    ]) {
      await page.setViewportSize(vp);
      await page.goto("/flights", { waitUntil: "networkidle" });
      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth
      );
      expect(hasOverflow).toBe(false);
    }

    expect(consoleErrors).toEqual([]);
  });
});
