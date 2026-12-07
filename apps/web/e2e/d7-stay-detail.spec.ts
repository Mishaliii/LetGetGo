import fs from "fs";
import path from "path";
import { pathToFileURL } from "url";
import { test, expect } from "@playwright/test";

const SCREENSHOT_DIR = path.resolve(
  "C:/Users/muham/.gemini/antigravity/brain/cab4c9d5-6068-46eb-a1e2-cd38ef0eb1e8/screenshots"
);

const LEGACY_BOOK_ACCOMMODATION_PATH = path.resolve(
  "../../legacy/letgetgo-accomodation/letgetgo.gtcsmartshop.com/book-accomodation.html"
);

test.describe("Slice D7: Stay Detail, Photo Gallery & Booking Flow", () => {
  test("D7.1: Legacy detail layout, breadcrumb, factual badges, conditional Wellness, landmarks & gallery nav", async ({
    page
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(
      "/stays/sample-backwater-heritage-retreat?checkin=2026-12-08&checkout=2026-12-10&guests=2",
      { waitUntil: "domcontentloaded" }
    );

    await expect(
      page.locator("h1", { hasText: "Sample Backwater Heritage Retreat" })
    ).toBeVisible();

    // Right-aligned "See all ... properties in Alappuzha" link
    const seeAll = page.getByTestId("see-all-destination-link");
    await expect(seeAll).toBeVisible();
    await expect(seeAll).toContainText(/See all .*properties in Alappuzha/);

    // Banned claims must NOT exist
    const bodyText = await page.locator("main").innerText();
    expect(bodyText).not.toMatch(/Best Seller/i);
    expect(bodyText).not.toMatch(/Hygiene Plus/i);
    expect(bodyText).not.toMatch(/self-certified/i);
    expect(bodyText).not.toMatch(/Lorem ipsum/i);
    expect(bodyText).not.toMatch(/We price match/i);

    // Inline gallery thumbnails + keyboard arrow navigation
    const gallery = page.getByTestId("stay-detail-gallery");
    await expect(gallery).toBeVisible();
    const thumb0 = page.getByTestId("gallery-thumb-0");
    const thumb1 = page.getByTestId("gallery-thumb-1");
    await expect(thumb0).toHaveAttribute("aria-selected", "true");
    await thumb1.click();
    await expect(thumb1).toHaveAttribute("aria-selected", "true");
    await gallery.focus();
    await gallery.press("ArrowLeft");
    await expect(thumb0).toHaveAttribute("aria-selected", "true");

    // Overviews panel: Nearby Landmarks card + Conditional Wellness visible
    await expect(page.getByTestId("nearby-landmarks-card")).toBeVisible();
    await expect(page.getByTestId("stay-wellness-section")).toBeVisible();

    // Stay WITHOUT wellness amenities omits Wellness block
    await page.goto("/stays/sample-tea-mist-bungalow", { waitUntil: "domcontentloaded" });
    await expect(
      page.locator("h1", { hasText: "Sample Tea Mist Bungalow" })
    ).toBeVisible();
    await expect(page.getByTestId("stay-wellness-section")).toHaveCount(0);

    expect(consoleErrors).toEqual([]);
  });

  test("D7.2: Sticky 6 tabs, Reviews empty state (zero stars), Rooms Book CTA & /photos keyboard lightbox", async ({
    page
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(
      "/stays/sample-backwater-heritage-retreat?checkin=2026-12-08&checkout=2026-12-10&guests=2",
      { waitUntil: "domcontentloaded" }
    );

    // Switch across Facilities, Guest Policies, Reviews, Map, Rooms
    await page.getByTestId("tab-facilities").click();
    await expect(page.getByTestId("panel-facilities")).toBeVisible();

    await page.getByTestId("tab-policies").click();
    await expect(page.getByTestId("panel-policies")).toBeVisible();

    await page.getByTestId("tab-reviews").click();
    const reviewsPanel = page.getByTestId("panel-reviews");
    await expect(reviewsPanel).toBeVisible();
    await expect(reviewsPanel.getByTestId("reviews-empty-state")).toContainText("No reviews yet");
    // Ensure zero star rating SVGs appear inside the empty reviews block
    await expect(reviewsPanel.getByTestId("reviews-empty-state").locator("svg")).toHaveCount(0);

    await page.getByTestId("tab-map").click();
    await expect(page.getByTestId("panel-map")).toBeVisible();

    await page.getByTestId("tab-rooms").click();
    await expect(page.getByTestId("panel-rooms")).toBeVisible();
    const firstBookBtn = page.getByTestId("book-room-room-bhr-cottage");
    await expect(firstBookBtn).toBeVisible();

    // Open /photos gallery view and verify keyboard navigation + Escape close
    await page.getByRole("link", { name: /View all photos/i }).click();
    await expect(page).toHaveURL(/\/stays\/sample-backwater-heritage-retreat\/photos/);
    await page.getByTestId("gallery-grid-item-0").click();
    const lightbox = page.getByTestId("photo-lightbox");
    await expect(lightbox).toBeVisible();
    await expect(lightbox).toContainText("Photo 1 of");
    await page.keyboard.press("ArrowRight");
    await expect(lightbox).toContainText("Photo 2 of");
    await page.keyboard.press("ArrowLeft");
    await expect(lightbox).toContainText("Photo 1 of");
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("photo-lightbox")).toHaveCount(0);
  });

  test("D7.3: Stay booking Zod validation, readable dates, zero card fields & Demo Confirmation", async ({
    page
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(
      "/stays/sample-backwater-heritage-retreat/book?room=room-bhr-cottage&checkin=2026-12-08&checkout=2026-12-10&guests=2",
      { waitUntil: "domcontentloaded" }
    );

    await expect(
      page.locator("h1", { hasText: "Review Stay Details" })
    ).toBeVisible();

    // Summary uses readable dates and explicit Sample badge
    const summaryAside = page.locator("main aside");
    await expect(summaryAside).toContainText("Tue 8 Dec");
    await expect(summaryAside).toContainText("Thu 10 Dec");
    await expect(summaryAside).toContainText("Sample");
    await expect(summaryAside).toContainText("Sample Backwater Resorts Ltd (Demo)");

    // Ensure ZERO card/CVV inputs exist
    await expect(page.locator('input[name="cardNumber"], input[name="cvv"]')).toHaveCount(0);

    // Inline validation on empty submit
    await page.getByRole("button", { name: /Complete Demo Booking/i }).click();
    await expect(page.locator("#err-guest-name")).toBeVisible();
    await expect(page.locator("#err-guest-email")).toBeVisible();
    await expect(page.locator("#err-guest-phone")).toBeVisible();

    // Fill valid inputs & accept plain terms
    await page.locator("#stay-guest-name").fill("Asha Nair");
    await page.locator("#stay-guest-email").fill("asha.nair@example.com");
    await page.locator("#stay-guest-phone").fill("+919447112233");
    await page.locator('input[name="acceptTerms"]').check();

    await page.getByRole("button", { name: /Complete Demo Booking/i }).click();
    await expect(page).toHaveURL(/\/stays\/confirmation/);
    await expect(page.locator("main")).toContainText("Demo Booking Notice");
    await expect(page.locator("main")).toContainText("Asha Nair");
    await expect(page.locator("main")).toContainText("Tue 8 Dec");
    await expect(page.locator("main")).toContainText("Thu 10 Dec");
  });

  test("D7.4: Not-found state & 360/768/1440px responsive screenshots + legacy side-by-side", async ({
    page
  }) => {
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

    // Unknown stay returns clean recovery UI
    await page.goto("/stays/non-existent-stay-slug", { waitUntil: "domcontentloaded" });
    await expect(page.locator("h1", { hasText: "Property Not Found" })).toBeVisible();
    await expect(page.getByRole("link", { name: /Back to Stays Search/i })).toBeVisible();

    const widths = [360, 768, 1440] as const;
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(
        "/stays/sample-backwater-heritage-retreat?checkin=2026-12-08&checkout=2026-12-10&guests=2",
        { waitUntil: "domcontentloaded" }
      );
      await page.waitForTimeout(400);
      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 2
      );
      expect(hasOverflow, `Horizontal overflow on detail page at ${width}px`).toBe(false);
      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, `d7-stay-detail-${width}px.png`),
        fullPage: false
      });

      if (width === 1440 || width === 360) {
        await page.goto(
          "/stays/sample-backwater-heritage-retreat/book?room=room-bhr-cottage&checkin=2026-12-08&checkout=2026-12-10&guests=2",
          { waitUntil: "domcontentloaded" }
        );
        await page.waitForTimeout(300);
        const bookOverflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth + 2
        );
        expect(bookOverflow, `Horizontal overflow on booking page at ${width}px`).toBe(false);
        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, `d7-stay-book-${width}px.png`),
          fullPage: false
        });
      }
    }

    // Side-by-side capture of legacy book-accomodation.html at 1440px (only when file exists locally)
    if (fs.existsSync(LEGACY_BOOK_ACCOMMODATION_PATH)) {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(pathToFileURL(LEGACY_BOOK_ACCOMMODATION_PATH).href, {
        waitUntil: "domcontentloaded"
      });
      await page.waitForTimeout(300);
      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, "d7-legacy-book-accomodation-1440px.png"),
        fullPage: false
      });
    }
  });
});
