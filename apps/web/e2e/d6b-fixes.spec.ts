import fs from "fs";
import path from "path";
import { test, expect, type Locator, type Page } from "@playwright/test";

const SCREENSHOT_DIR = path.resolve(
  "C:/Users/muham/.gemini/antigravity/brain/cab4c9d5-6068-46eb-a1e2-cd38ef0eb1e8/screenshots"
);

async function assertAllImagesLoaded(container: Page | Locator, contextLabel: string) {
  const imgs = container.locator("img");
  const count = await imgs.count();
  expect(count, `Expected rendered <img> elements in ${contextLabel}`).toBeGreaterThan(0);

  for (let i = 0; i < count; i++) {
    const img = imgs.nth(i);
    await img.scrollIntoViewIfNeeded();
    await expect(img, `Image #${i} in ${contextLabel} not visible`).toBeVisible();
    await expect
      .poll(
        async () =>
          img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0),
        {
          timeout: 10000,
          message: `Image #${i} failed to load (naturalWidth === 0) in ${contextLabel}`
        }
      )
      .toBe(true);
  }
}

function boxesOverlap(
  a: { x: number; y: number; width: number; height: number },
  b: { x: number; y: number; width: number; height: number }
): boolean {
  return (
    a.x < b.x + b.width - 0.5 &&
    a.x + a.width - 0.5 > b.x &&
    a.y < b.y + b.height - 0.5 &&
    a.y + a.height - 0.5 > b.y
  );
}

test.describe("Slice D6b: Review Fixes Verification", () => {
  test("D6b.1: All home carousel tabs, /packages, all /packages?loc=..., /stays, and /transfers render loaded images & CC BY-SA credits", async ({
    page
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "domcontentloaded" });

    // Click EVERY tab of EVERY home carousel and verify every card renders a loaded <img>
    const sectionTitles = [
      "Explore Our Packages from Thrillworth.com",
      "Explore Our Hotel By Category",
      "Explore Our Medical Packages"
    ];

    for (const title of sectionTitles) {
      const section = page.locator(`section:has(h2:text-is("${title}"))`);
      await expect(section).toBeVisible();
      const chips = section.locator('button[data-testid^="chip-"]');
      const chipCount = await chips.count();
      expect(chipCount).toBeGreaterThan(0);

      for (let i = 0; i < chipCount; i++) {
        const chip = chips.nth(i);
        const chipName = (await chip.innerText()).trim();
        await chip.click();
        const cards = section.locator('[data-testid="deck-card"]');
        const cardCount = await cards.count();
        expect(cardCount, `No cards rendered for ${title} -> ${chipName}`).toBeGreaterThan(0);
        for (let c = 0; c < cardCount; c++) {
          await assertAllImagesLoaded(cards.nth(c), `${title} [${chipName}] card ${c}`);
        }
      }
    }

    // Verify Kochi CC BY-SA credits are visible on Kochi and Fort Kochi package tab
    const pkgSection = page.locator('section:has(h2:text-is("Explore Our Packages from Thrillworth.com"))');
    await pkgSection.getByRole("button", { name: "Kochi and Fort Kochi" }).click();
    await expect(pkgSection.getByText(/Rangan Datta Wiki.*CC BY-SA 4\.0/)).toBeVisible();
    await expect(pkgSection.getByText(/Galib Tufan.*CC BY-SA 4\.0/)).toBeVisible();

    // Verify /packages renders all 28 cards with loaded photos + CC BY-SA attribution (incl. Kundala Lake)
    await page.goto("/packages", { waitUntil: "domcontentloaded" });
    const pkgCards = page.locator('[data-testid="package-card"]');
    const totalPkgs = await pkgCards.count();
    expect(totalPkgs).toBeGreaterThanOrEqual(28);
    for (let i = 0; i < totalPkgs; i++) {
      await assertAllImagesLoaded(pkgCards.nth(i), `/packages card ${i}`);
    }
    const kundalaCard = pkgCards.filter({ hasText: "Kundala Lake" }).first();
    await kundalaCard.scrollIntoViewIfNeeded();
    await expect(kundalaCard).toContainText("Cegramprasad (CC BY-SA 4.0)");

    // Verify every /packages?loc=... route loads cleanly
    for (const loc of [
      "alappuzha",
      "kochi-and-fort-kochi",
      "kovalam",
      "kumarakom",
      "munnar",
      "varkala",
      "wayanad"
    ]) {
      await page.goto(`/packages?loc=${loc}`, { waitUntil: "domcontentloaded" });
      const cards = page.locator('[data-testid="package-card"]');
      const count = await cards.count();
      expect(count, `/packages?loc=${loc} expected >=1 card`).toBeGreaterThan(0);
      for (let i = 0; i < count; i++) {
        await assertAllImagesLoaded(cards.nth(i), `/packages?loc=${loc} card ${i}`);
      }
    }

    // Verify /stays card photos load cleanly
    await page.goto("/stays", { waitUntil: "domcontentloaded" });
    const stayCards = page.locator('[data-testid="stay-card"]');
    const stayCount = await stayCards.count();
    expect(stayCount).toBeGreaterThanOrEqual(4);
    for (let i = 0; i < stayCount; i++) {
      await assertAllImagesLoaded(stayCards.nth(i), `/stays card ${i}`);
    }

    // Verify /transfers card photos load cleanly
    await page.goto("/transfers", { waitUntil: "domcontentloaded" });
    const vehicleCards = page.locator('[data-testid^="vehicle-card-"]');
    const vCount = await vehicleCards.count();
    expect(vCount).toBeGreaterThanOrEqual(3);
    for (let i = 0; i < vCount; i++) {
      await assertAllImagesLoaded(vehicleCards.nth(i), `/transfers card ${i}`);
    }
  });

  test("D6b.2: Carousel arrows show only when scrollable, disable at start/end, and support keyboard navigation", async ({
    page
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "networkidle" });

    // 4-card desktop row fits completely -> arrows are hidden
    const packagesSection = page.locator('section:has(h2:text-is("Explore Our Packages from Thrillworth.com"))');
    await expect(
      packagesSection.getByRole("button", { name: "Next items in Explore Our Packages from Thrillworth.com" })
    ).toHaveCount(0);

    // 5-card Honeymoon row overflows -> arrows appear on right of title row, Prev disabled at start
    const hotelSection = page.locator('section:has(h2:text-is("Explore Our Hotel By Category"))');
    await hotelSection.getByRole("button", { name: "Honeymoon" }).click();
    const prevBtn = hotelSection.getByRole("button", { name: "Previous items in Explore Our Hotel By Category" });
    const nextBtn = hotelSection.getByRole("button", { name: "Next items in Explore Our Hotel By Category" });
    await expect(prevBtn).toBeVisible();
    await expect(nextBtn).toBeVisible();
    await expect(prevBtn).toBeDisabled();
    await expect(nextBtn).toBeEnabled();

    await nextBtn.click();
    await page.waitForTimeout(450);
    await expect(prevBtn).toBeEnabled();
    await expect(nextBtn).toBeDisabled();

    // Keyboard Left brings it back to start
    const rail = hotelSection.getByTestId("carousel-rail");
    await rail.focus();
    await page.keyboard.press("ArrowLeft");
    await page.waitForTimeout(450);
    await expect(prevBtn).toBeDisabled();

    // At mobile 360px, all 3 decks overflow and render arrows
    await page.setViewportSize({ width: 360, height: 800 });
    await page.waitForTimeout(200);
    await expect(
      packagesSection.getByRole("button", { name: "Next items in Explore Our Packages from Thrillworth.com" })
    ).toBeVisible();
    await expect(
      packagesSection.getByRole("button", { name: "Previous items in Explore Our Packages from Thrillworth.com" })
    ).toBeDisabled();
  });

  test("D6b.3: /stays sort tabs omit Top Viewed and show Distance only when destination or geolocation is known", async ({
    browser
  }) => {
    test.setTimeout(60000);
    // 1. Plain context without geolocation or destination -> no Top Viewed, no Distance
    const plainCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const plainPage = await plainCtx.newPage();
    await plainPage.goto("/stays", { waitUntil: "domcontentloaded" });
    const sortTabs = plainPage.getByRole("tablist", { name: "Sort stays" });
    await expect(sortTabs.getByRole("tab", { name: "Best Match" })).toBeVisible();
    await expect(sortTabs.getByRole("tab", { name: "Lowest Price First" })).toBeVisible();
    await expect(sortTabs.getByRole("tab", { name: /Top Viewed/i })).toHaveCount(0);
    await expect(sortTabs.getByRole("tab", { name: /Distance/i })).toHaveCount(0);

    // 2. Destination query -> Distance from Kochi
    await plainPage.goto("/stays?destination=Kochi", { waitUntil: "domcontentloaded" });
    await expect(sortTabs.getByRole("tab", { name: "Distance from Kochi" })).toBeVisible();
    await plainCtx.close();

    // 3. Visitor geolocation granted -> Distance from you
    const geoCtx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      permissions: ["geolocation"],
      geolocation: { latitude: 9.9312, longitude: 76.2673 }
    });
    const geoPage = await geoCtx.newPage();
    await geoPage.goto("/stays", { waitUntil: "domcontentloaded" });
    await expect(
      geoPage.getByRole("tablist", { name: "Sort stays" }).getByRole("tab", { name: "Distance from you" })
    ).toBeVisible({ timeout: 10000 });
    await geoCtx.close();
  });

  test("D6b.4: Footer CTA uses Plan your Kerala trip, has zero email wording, and routes via /api/intent", async ({
    page
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "networkidle" });

    const ctaBand = page
      .getByRole("heading", { name: "Plan your Kerala trip" })
      .locator("xpath=ancestor::div[contains(@style, 'gradient')][1]");
    await expect(page.getByRole("heading", { name: "Plan your Kerala trip" })).toBeVisible();
    await expect(page.getByText(/LetGetGo\.\.\.\.\?/)).toHaveCount(0);
    await expect(ctaBand.getByText(/email/i)).toHaveCount(0);

    const ctaInput = page.getByRole("textbox", { name: "Where do you want to go?" });
    await expect(ctaInput).toHaveAttribute("placeholder", "Where do you want to go?");
    await ctaInput.scrollIntoViewIfNeeded();
    await ctaInput.fill("Taxi from Cochin airport to Munnar");
    await page.getByRole("button", { name: "Submit trip search" }).click();

    await page.waitForURL(/\/transfers/, { timeout: 10000 });
    expect(page.url()).toContain("/transfers");
  });

  test("D6b.5: Consistent DemoBanner across every demo page", async ({ page }) => {
    test.setTimeout(60000);
    await page.setViewportSize({ width: 1440, height: 900 });

    // Discover a valid demo flight offer booking URL directly from results
    await page.goto("/flights/results?from=COK&to=DEL", { waitUntil: "domcontentloaded" });
    const firstBookHref = await page
      .locator('[data-testid="flight-offer-book"]')
      .first()
      .getAttribute("href");
    expect(firstBookHref).toBeTruthy();

    const demoRoutes = [
      "/",
      "/flights",
      "/flights/results?from=COK&to=DEL",
      firstBookHref!,
      "/stays",
      "/stays/sample-tea-mist-bungalow",
      "/stays/sample-tea-mist-bungalow/book",
      "/packages",
      "/transfers"
    ];

    for (const route of demoRoutes) {
      await page.goto(route, { waitUntil: "domcontentloaded" });
      const banner = page.getByTestId("demo-banner");
      await expect(banner, `Missing unified DemoBanner on ${route}`).toBeVisible();
      await expect(banner).toContainText("Demo data:");
      await expect(banner).toContainText("DEMO MODE");
      const bg = await banner.evaluate((el) => window.getComputedStyle(el).backgroundColor);
      expect(bg, `Unexpected banner background color on ${route}`).toBe("rgb(4, 40, 89)");
    }
  });

  test("D6b.6: Flight results rows have non-overlapping Price, Sample, and BOOK at 1280px and 1440px", async ({
    page
  }) => {
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error" && !msg.text().includes("favicon.ico")) {
        consoleErrors.push(msg.text());
      }
    });

    for (const width of [1280, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/flights/results?from=COK&to=DEL&pax=2", { waitUntil: "domcontentloaded" });

      const cards = page.locator('article[data-testid^="flight-offer-"]');
      await expect(cards.first()).toBeVisible();
      const cardCount = await cards.count();
      expect(cardCount).toBeGreaterThanOrEqual(2);

      for (let i = 0; i < cardCount; i++) {
        const card = cards.nth(i);
        const priceBox = await card.getByTestId("flight-offer-price").boundingBox();
        const sampleBox = await card.getByTestId("flight-offer-sample").boundingBox();
        const bookBox = await card.getByTestId("flight-offer-book").boundingBox();

        expect(priceBox, `Missing price box on card ${i} at ${width}px`).not.toBeNull();
        expect(sampleBox, `Missing Sample box on card ${i} at ${width}px`).not.toBeNull();
        expect(bookBox, `Missing BOOK box on card ${i} at ${width}px`).not.toBeNull();

        expect(boxesOverlap(priceBox!, sampleBox!), `Price and Sample overlap on card ${i} at ${width}px`).toBe(false);
        expect(boxesOverlap(priceBox!, bookBox!), `Price and BOOK overlap on card ${i} at ${width}px`).toBe(false);
        expect(boxesOverlap(sampleBox!, bookBox!), `Sample and BOOK overlap on card ${i} at ${width}px`).toBe(false);
      }

      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, `d6b-flights-results-${width}px.png`),
        fullPage: false
      });
    }

    expect(consoleErrors).toEqual([]);
  });

  test("D6b.7: Responsive 360px, 768px, and 1440px checks & screenshots for home, packages, stays, and flights", async ({
    page
  }) => {
    test.setTimeout(90000);
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

    for (const [label, url] of [
      ["home", "/"],
      ["packages", "/packages"],
      ["stays", "/stays"],
      ["flights", "/flights"]
    ] as const) {
      for (const vp of [
        { width: 360, height: 800 },
        { width: 768, height: 1024 },
        { width: 1440, height: 900 }
      ]) {
        await page.setViewportSize(vp);
        await page.goto(url, { waitUntil: "domcontentloaded" });
        if (vp.width === 1440) {
          // Trigger any below-the-fold lazy images cleanly before snapping fullPage screenshots
          const imgs = page.locator("img");
          const imgCount = await imgs.count();
          for (let idx = 0; idx < imgCount; idx++) {
            await imgs.nth(idx).scrollIntoViewIfNeeded();
            await expect
              .poll(
                async () =>
                  imgs.nth(idx).evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0),
                { timeout: 10000 }
              )
              .toBe(true);
          }
          await page.evaluate(() => window.scrollTo(0, 0));
        }
        await page.waitForTimeout(300);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > document.documentElement.clientWidth
        );
        expect(overflow, `Horizontal overflow on ${url} at ${vp.width}px`).toBe(false);
        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, `d6b-${label}-${vp.width}px.png`),
          fullPage: vp.width === 1440
        });
      }
    }
  });
});
