import { test } from "@playwright/test";
import path from "path";

const targetDir = "C:\\Users\\muham\\.gemini\\antigravity\\brain\\e7b5e61e-9c26-446a-86f0-a692958334ff\\screenshots";

test.describe("Capture Responsive Legacy UI Screenshots for Slice C2", () => {
  const viewports = [
    { width: 1440, height: 900 },
    { width: 768, height: 1024 },
    { width: 390, height: 844 },
    { width: 360, height: 740 }
  ];

  for (const vp of viewports) {
    test(`capture landing page at ${vp.width}px`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/");
      await page.waitForTimeout(500);

      const fileName = `c2-landing-${vp.width}px.png`;
      const screenshotPath = path.join(targetDir, fileName);
      await page.screenshot({ path: screenshotPath, fullPage: true });
    });
  }

  test("capture landing AI disambiguation modal at 1440px and 390px", async ({ page }) => {
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: width === 1440 ? 900 : 844 });
      await page.goto("/");
      const searchInput = page.getByRole("textbox");
      await searchInput.fill("hello there good morning");
      const searchButton = page.locator('button[type="submit"]:has-text("Search")');
      await searchButton.click();
      const dialog = page.locator('[role="dialog"]');
      await dialog.waitFor({ state: "visible" });

      const fileName = `c2-landing-disambiguation-${width}px.png`;
      const screenshotPath = path.join(targetDir, fileName);
      await page.screenshot({ path: screenshotPath, fullPage: false });
    }
  });
});
