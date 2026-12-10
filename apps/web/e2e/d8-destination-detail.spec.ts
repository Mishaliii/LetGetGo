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

  test("D8.3: Responsive 360px, 768px, and 1440px checks & full-load screenshots for destination and place pages", async ({
    page
  }, testInfo) => {
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
    const widths = [360, 768, 1440] as const;
    const browserTag = testInfo.project.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

    const waitImagesReady = async () => {
      await expect
        .poll(
          () =>
            page.evaluate(() => {
              const vh = window.innerHeight;
              const imgs = (Array.from(document.querySelectorAll("main img")) as HTMLImageElement[]).filter(
                (img) => {
                  const r = img.getBoundingClientRect();
                  return r.width > 0 && r.height > 0 && r.top < vh + 200;
                }
              );
              return imgs.length > 0 && imgs.every((img) => img.complete && img.naturalWidth > 0);
            }),
          { timeout: 15000 }
        )
        .toBe(true);
    };

    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });

      await page.goto("/destinations/munnar", { waitUntil: "networkidle" });
      await waitImagesReady();

      // Verify zero vertical layout shift below destination gallery when advancing slides
      const heroGallery = page.getByTestId("destination-hero-gallery");
      const nextSlideBtn = heroGallery.getByTestId("gallery-next");
      await nextSlideBtn.scrollIntoViewIfNeeded();
      await page.waitForTimeout(150);
      const overviewSec = page.getByTestId("section-overview");
      const galleryBoxBefore = await heroGallery.boundingBox();
      const overviewBoxBefore = await overviewSec.boundingBox();
      await nextSlideBtn.click();
      await page.waitForTimeout(150);
      const galleryBoxAfter = await heroGallery.boundingBox();
      const overviewBoxAfter = await overviewSec.boundingBox();
      if (galleryBoxBefore && galleryBoxAfter && overviewBoxBefore && overviewBoxAfter) {
        expect(Math.abs(galleryBoxAfter.height - galleryBoxBefore.height)).toBeLessThanOrEqual(2);
        const distBefore = overviewBoxBefore.y - galleryBoxBefore.y;
        const distAfter = overviewBoxAfter.y - galleryBoxAfter.y;
        expect(Math.abs(distAfter - distBefore)).toBeLessThanOrEqual(2);
      }

      // Verify package cards show photo credit at most once (never duplicated)
      const pkgSection = page.getByTestId("section-packages");
      const pkgArticles = pkgSection.locator("article");
      const pkgCount = await pkgArticles.count();
      for (let p = 0; p < pkgCount; p++) {
        const creditsCount = await pkgArticles.nth(p).getByTestId("photo-attribution").count();
        expect(creditsCount).toBeLessThanOrEqual(1);
        const cardText = await pkgArticles.nth(p).innerText();
        const photoMatches = cardText.match(/Photo:/g) || [];
        expect(photoMatches.length, `Duplicate Photo credit in package card #${p}: ${cardText}`).toBeLessThanOrEqual(1);
      }
      const destOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 2
      );
      expect(destOverflow, `Horizontal overflow on /destinations/munnar at ${width}px`).toBe(
        false
      );
      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, `d11-destination-munnar-${width}px-${browserTag}.png`),
        fullPage: false
      });

      await page.goto("/destinations/munnar/places/eravikulam-national-park", {
        waitUntil: "networkidle"
      });
      await waitImagesReady();
      const placeOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 2
      );
      expect(
        placeOverflow,
        `Horizontal overflow on place detail page at ${width}px`
      ).toBe(false);
      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, `d11-place-eravikulam-${width}px-${browserTag}.png`),
        fullPage: false
      });
    }
  });

  test("D11: Destination swipeable hero gallery, Photos tab + lightbox, place cards & Destination photo fallback across all 7 destinations", async ({
    page,
    isMobile
  }) => {
    // 1. Verify all 7 pilot destinations have >= 6 gallery photos
    const pilotSlugs = [
      "kochi",
      "munnar",
      "alappuzha",
      "wayanad",
      "varkala",
      "kumarakom",
      "kovalam"
    ];
    for (const slug of pilotSlugs) {
      await page.goto(`/destinations/${slug}`, { waitUntil: "domcontentloaded" });
      const counterText = await page
        .getByTestId("destination-hero-gallery")
        .getByTestId("gallery-counter")
        .innerText();
      const total = Number(counterText.split("/")[1]?.trim() || "0");
      expect(total, `Expected >= 6 photos for /destinations/${slug}`).toBeGreaterThanOrEqual(6);
    }

    // 2. Verify Munnar hero gallery navigation, dots, thumbnails, Photos tab & lightbox
    await page.goto("/destinations/munnar", { waitUntil: "domcontentloaded" });
    const heroGallery = page.getByTestId("destination-hero-gallery");
    await expect(heroGallery.getByTestId("gallery-counter")).toHaveText(/^1 \/ \d+/);
    await expect(heroGallery.getByTestId("gallery-prev")).toBeVisible();
    await expect(heroGallery.getByTestId("gallery-next")).toBeVisible();
    await expect(heroGallery.getByTestId("gallery-dots")).toBeVisible();
    await expect(heroGallery.getByTestId("gallery-credit")).toBeVisible();

    if (isMobile) {
      await expect(heroGallery.getByTestId("gallery-thumbnails")).toHaveCount(0);
    } else {
      await expect(heroGallery.getByTestId("gallery-thumbnails")).toBeVisible();
    }

    await heroGallery.getByTestId("gallery-next").click();
    await expect(heroGallery.getByTestId("gallery-counter")).toHaveText(/^2 \/ \d+/);

    await heroGallery.focus();
    await page.keyboard.press("ArrowLeft");
    await expect(heroGallery.getByTestId("gallery-counter")).toHaveText(/^1 \/ \d+/);

    // Food spot card with no dedicated place photo shows Destination photo badge
    const saravanaCard = page.getByTestId("place-card-saravana-bhavan-munnar");
    await expect(saravanaCard.getByTestId("destination-photo-badge")).toHaveText("Destination photo");

    // Photos tab uses same data + grid + lightbox
    await page.getByTestId("destination-tab-photos").click();
    await page.getByTestId("gallery-grid-item-0").click();
    const lightbox = page.getByTestId("gallery-lightbox");
    await expect(lightbox).toBeVisible();
    await page.getByTestId("lightbox-next").click();
    await expect(lightbox).toContainText(/^2 \/ \d+/);
    await page.keyboard.press("Escape");
    await expect(lightbox).toHaveCount(0);

    // 3. Place with 3 dedicated photos (Eravikulam) vs 1 fallback destination photo (Saravana)
    await page.goto("/destinations/munnar/places/eravikulam-national-park", {
      waitUntil: "domcontentloaded"
    });
    const eravikulamGallery = page.getByTestId("place-hero-gallery");
    await expect(eravikulamGallery.getByTestId("gallery-counter")).toHaveText("1 / 3");
    await eravikulamGallery.getByTestId("gallery-next").click();
    await expect(eravikulamGallery.getByTestId("gallery-counter")).toHaveText("2 / 3");

    await page.goto("/destinations/munnar/places/saravana-bhavan-munnar", {
      waitUntil: "domcontentloaded"
    });
    const saravanaGallery = page.getByTestId("place-hero-gallery");
    await expect(saravanaGallery.getByTestId("gallery-counter")).toHaveText("1 / 1");
    await expect(saravanaGallery.getByTestId("destination-photo-badge")).toHaveText("Destination photo");
    await expect(saravanaGallery.getByTestId("gallery-prev")).toHaveCount(0);
    await expect(saravanaGallery.getByTestId("gallery-next")).toHaveCount(0);
    await expect(saravanaGallery.getByTestId("gallery-dots")).toHaveCount(0);
  });
});
