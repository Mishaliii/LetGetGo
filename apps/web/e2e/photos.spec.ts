import { test, expect } from "@playwright/test";

const VIEWPORTS = [
  { name: "mobile-small", width: 360, height: 740 },
  { name: "mobile-standard", width: 390, height: 844 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "desktop", width: 1440, height: 900 }
];

test.describe("Slice C14e: Photo Intake, Loading & Governance", () => {
  for (const vp of VIEWPORTS) {
    test(`Home & Stays photo intake verification on ${vp.name} (${vp.width}x${vp.height})`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });

      const consoleErrors: string[] = [];
      page.on("console", (msg) => {
        if (msg.type() === "error") {
          consoleErrors.push(msg.text());
        }
      });

      // 1. Visit Home Page
      await page.goto("/", { waitUntil: "networkidle" });

      // Check no horizontal overflow
      const hasHorizontalOverflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > document.documentElement.clientWidth + 1;
      });
      expect(hasHorizontalOverflow).toBe(false);

      // Verify the stay-twin-room photo is loaded in the Hotels deck
      const stayImg = page.locator('img[src*="stay-twin-room"]').first();
      await stayImg.scrollIntoViewIfNeeded();
      await expect(stayImg).toBeVisible();

      // Check image loaded with natural dimensions > 0
      const isLoaded = await stayImg.evaluate((img: HTMLImageElement) => {
        return img.complete && img.naturalWidth > 0 && img.naturalHeight > 0;
      });
      expect(isLoaded).toBe(true);

      // Check alt text is descriptive and present
      const altText = await stayImg.getAttribute("alt");
      expect(altText).toBeTruthy();
      expect(altText!.length).toBeGreaterThan(10);

      // Check Illustrative photo caption badge is present
      const captionLocator = page.locator('text="Illustrative photo"').first();
      await expect(captionLocator).toBeVisible();

      // Verify that other cards without photos render labelled placeholders
      const placeholderText = page.locator('text="Photo coming soon"').first();
      await expect(placeholderText).toBeVisible();

      // Verify 0 console errors on Home
      expect(consoleErrors).toEqual([]);

      // 2. Visit /stays
      await page.goto("/stays", { waitUntil: "networkidle" });

      const staysPageOverflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > document.documentElement.clientWidth + 1;
      });
      expect(staysPageOverflow).toBe(false);

      const staysImg = page.locator('[data-testid="stay-card"] img[src*="stay-twin-room"]');
      await expect(staysImg).toHaveCount(1);
      await staysImg.first().scrollIntoViewIfNeeded();
      await expect(staysImg.first()).toBeVisible();

      const staysImgLoaded = await staysImg.first().evaluate((img: HTMLImageElement) => {
        return img.complete && img.naturalWidth > 0;
      });
      expect(staysImgLoaded).toBe(true);

      // 3. Visit Stay Detail Page
      await page.goto("/stays/sample-tea-mist-bungalow", { waitUntil: "networkidle" });

      const detailHeroImg = page.locator('img[src*="stay-twin-room"]').first();
      await detailHeroImg.scrollIntoViewIfNeeded();
      await expect(detailHeroImg).toBeVisible();

      const heroLoaded = await detailHeroImg.evaluate((img: HTMLImageElement) => {
        return img.complete && img.naturalWidth > 0;
      });
      expect(heroLoaded).toBe(true);

      // Second room placeholder check: desktop/tablet renders in hero grid, mobile renders on photos page
      if (vp.width >= 768) {
        const secondRoomPlaceholder = page.locator('text="Sample Tea Mist Bungalow Room"').first();
        await expect(secondRoomPlaceholder).toBeVisible();
      } else {
        await page.goto("/stays/sample-tea-mist-bungalow/photos", { waitUntil: "networkidle" });
        const roomPlaceholder = page.getByText("bedroom", { exact: false }).or(page.getByText("Room", { exact: false })).first();
        await expect(roomPlaceholder).toBeVisible();
      }

      // Verify 0 console errors
      expect(consoleErrors).toEqual([]);
    });
  }
});
