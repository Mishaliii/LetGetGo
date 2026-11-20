import { test } from "@playwright/test";
import path from "path";

const targetDir = "C:\\Users\\muham\\.gemini\\antigravity\\brain\\e7b5e61e-9c26-446a-86f0-a692958334ff\\screenshots";

test.describe("Capture Responsive Legacy UI Screenshots", () => {
  const pagesToCapture = [
    { name: "home", url: "/" },
    { name: "kerala", url: "/kerala" },
    { name: "sign-in", url: "/sign-in" },
    { name: "sign-up", url: "/sign-up" },
    { name: "design", url: "/design" }
  ];

  for (const pageItem of pagesToCapture) {
    test(`capture ${pageItem.name}`, async ({ page, viewport }) => {
      await page.goto(pageItem.url, { waitUntil: "networkidle" });
      const width = viewport?.width || 1440;
      const fileName = `legacy-${pageItem.name}-${width}px.png`;
      const screenshotPath = path.join(targetDir, fileName);
      await page.screenshot({ path: screenshotPath, fullPage: true });
    });
  }
});
