import { test } from "@playwright/test";
import path from "path";

const targetDir = "C:\\Users\\muham\\.gemini\\antigravity\\brain\\e7b5e61e-9c26-446a-86f0-a692958334ff\\screenshots";

test.describe("Capture Responsive Realigned UI Screenshots for Slice C3", () => {
  const viewports = [
    { width: 1440, height: 900 },
    { width: 768, height: 1024 },
    { width: 390, height: 844 },
    { width: 360, height: 740 }
  ];

  for (const vp of viewports) {
    test(`capture realigned landing page at ${vp.width}px`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/");
      await page.waitForTimeout(500);

      const fileName = `c2c-landing-${vp.width}px.png`;
      const screenshotPath = path.join(targetDir, fileName);
      await page.screenshot({ path: screenshotPath, fullPage: true });
    });

    test(`capture kerala guide at ${vp.width}px`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/kerala");
      await page.waitForTimeout(500);

      const fileName = `c3-kerala-index-${vp.width}px.png`;
      const screenshotPath = path.join(targetDir, fileName);
      await page.screenshot({ path: screenshotPath, fullPage: true });
    });

    test(`capture kerala destination detail at ${vp.width}px`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/kerala/munnar");
      await page.waitForTimeout(500);

      const fileName = `c3-kerala-munnar-${vp.width}px.png`;
      const screenshotPath = path.join(targetDir, fileName);
      await page.screenshot({ path: screenshotPath, fullPage: true });
    });

    test(`capture kerala place detail at ${vp.width}px`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/kerala/munnar/places/eravikulam-national-park");
      await page.waitForTimeout(500);

      const fileName = `c13b-place-eravikulam-${vp.width}px.png`;
      const screenshotPath = path.join(targetDir, fileName);
      await page.screenshot({ path: screenshotPath, fullPage: true });
    });

    test(`capture transfer booking at ${vp.width}px`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/transfers/book?route=cok-munnar&vehicle=sedan");
      await page.waitForTimeout(500);

      const fileName = `c6-transfers-book-${vp.width}px.png`;
      const screenshotPath = path.join(targetDir, fileName);
      await page.screenshot({ path: screenshotPath, fullPage: true });
    });

    test(`capture transfers results at ${vp.width}px`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/transfers");
      await page.waitForTimeout(500);

      const fileName = `c6-transfers-${vp.width}px.png`;
      const screenshotPath = path.join(targetDir, fileName);
      await page.screenshot({ path: screenshotPath, fullPage: true });
    });

    test(`capture booking tracker at ${vp.width}px`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/bookings/demo-sample1?sample_completed=true");
      await page.waitForTimeout(500);

      const fileName = `c6-booking-tracker-${vp.width}px.png`;
      const screenshotPath = path.join(targetDir, fileName);
      await page.screenshot({ path: screenshotPath, fullPage: true });
    });

    test(`capture AI plan page at ${vp.width}px`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/plan");
      await page.waitForTimeout(800);

      const fileName = `c8-plan-${vp.width}px.png`;
      const screenshotPath = path.join(targetDir, fileName);
      await page.screenshot({ path: screenshotPath, fullPage: true });
    });

    test(`capture Trip Space page at ${vp.width}px`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/trip/demo-kerala-corridor-trip");
      await page.waitForTimeout(800);

      const fileName = `c9-trip-space-${vp.width}px.png`;
      const screenshotPath = path.join(targetDir, fileName);
      await page.screenshot({ path: screenshotPath, fullPage: true });
    });

    test(`capture Trip Space New page at ${vp.width}px`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/trip/new?title=Kerala%20Grand%20Group%20Tour&duration=5");
      await page.waitForTimeout(800);

      const fileName = `c9-trip-new-${vp.width}px.png`;
      const screenshotPath = path.join(targetDir, fileName);
      await page.screenshot({ path: screenshotPath, fullPage: true });
    });
  }
});
