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
      await page.goto("/destinations", { waitUntil: "networkidle" });
      await page.waitForTimeout(500);

      const fileName = `c3-kerala-index-${vp.width}px.png`;
      const screenshotPath = path.join(targetDir, fileName);
      await page.screenshot({ path: screenshotPath, fullPage: true });
    });

    test(`capture kerala destination detail at ${vp.width}px`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/destinations/munnar", { waitUntil: "networkidle" });
      await page.waitForTimeout(500);

      const fileName = `c3-kerala-munnar-${vp.width}px.png`;
      const screenshotPath = path.join(targetDir, fileName);
      await page.screenshot({ path: screenshotPath, fullPage: true });
    });

    test(`capture kerala place detail at ${vp.width}px`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/destinations/munnar/places/eravikulam-national-park", { waitUntil: "networkidle" });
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

    test(`capture Slice C14a home page at ${vp.width}px`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/");
      await page.waitForTimeout(600);

      const fileName = `c14a-home-${vp.width}px.png`;
      const screenshotPath = path.join(targetDir, fileName);
      await page.screenshot({ path: screenshotPath, fullPage: true });
    });

    test(`capture Slice C14a packages page at ${vp.width}px`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/packages");
      await page.waitForTimeout(600);

      const fileName = `c14a-packages-${vp.width}px.png`;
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

  test("capture /plan chips at rest, hover, focus, and selected", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/plan");
    await page.waitForTimeout(600);

    const formLocator = page.locator(".shadow-lg").first();

    // 1. Rest state
    await formLocator.screenshot({
      path: path.join(targetDir, "c14a-plan-chips-rest.png")
    });

    // 2. Hover state
    const wildlifeChip = page.locator('button[data-testid="interest-wildlife"]');
    await wildlifeChip.hover();
    await page.waitForTimeout(200);
    await formLocator.screenshot({
      path: path.join(targetDir, "c14a-plan-chips-hover.png")
    });

    // 3. Focus state
    await wildlifeChip.focus();
    await page.waitForTimeout(200);
    await formLocator.screenshot({
      path: path.join(targetDir, "c14a-plan-chips-focus.png")
    });

    // 4. Selected state
    await wildlifeChip.click();
    await page.waitForTimeout(200);
    await formLocator.screenshot({
      path: path.join(targetDir, "c14a-plan-chips-selected.png")
    });
  });
});
