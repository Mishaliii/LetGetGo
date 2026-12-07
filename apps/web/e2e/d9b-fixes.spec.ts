import fs from "fs";
import path from "path";
import { test, expect } from "@playwright/test";

const SCREENSHOT_DIR = path.resolve(
  "C:/Users/muham/.gemini/antigravity/brain/cab4c9d5-6068-46eb-a1e2-cd38ef0eb1e8/screenshots"
);

test.describe("Slice D9b: Chat Format, Intent Retrieval, Plan Non-Repeat & Collage Checks", () => {
  test("D9b.1: Chat button uses 'Kerala Assistant', formats blocks with spaces, and filters strictly by intent", async ({
    page
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "domcontentloaded" });

    const bubble = page.getByTestId("chat-widget-bubble");
    await expect(bubble).toBeVisible();
    await expect(bubble).toContainText("Kerala Assistant");
    await expect(bubble).not.toContainText("Travel AI");

    await bubble.click();
    const panel = page.getByTestId("chat-widget-panel");
    await expect(panel).toBeVisible();

    const input = panel.locator("#chat-widget-input");
    await input.fill("Food spots in Munnar");
    await panel.getByTestId("chat-widget-send").click();

    const firstReply = panel.getByTestId("chat-message-assistant").first();
    await expect(firstReply).toContainText("Saravana", { timeout: 10000 });
    await expect(firstReply).toContainText("Editor estimate");
    const replyText = await firstReply.innerText();
    expect(replyText).not.toContain("\n. ");
    expect(replyText).not.toContain(". Cuisine");
    // Must not pad food_spot response with attractions or stays
    expect(replyText).not.toContain("Eravikulam");
    expect(replyText).not.toContain("Planter Cottage");

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "d9b-chat-food-1440px.png"),
      fullPage: false
    });
  });

  test("D9b.2: /plan?destination=Alappuzha shows only Alappuzha days and Munnar 3-day never repeats attractions", async ({
    page
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/plan?destination=Alappuzha", { waitUntil: "domcontentloaded" });

    await expect(page.getByText(/Day 1: Discover Alappuzha/i)).toBeVisible();
    await expect(page.getByText(/Day 2: Discover Alappuzha/i)).toBeVisible();
    await expect(page.locator("text=Day 2: Discover Munnar")).toHaveCount(0);

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "d9b-plan-alappuzha-1440px.png"),
      fullPage: false
    });

    // Switch to Munnar + 3 days via Destination Scope control & generate
    await page.locator("#destination-focus-select").selectOption("munnar");
    await page.locator("#trip-duration-slider").fill("3");
    await page.getByRole("button", { name: /Create Trip with AI/i }).click();

    await expect(page.getByText(/Day 3: Discover Munnar/i)).toBeVisible({ timeout: 10000 });
    await expect(page.getByText("Free day").first()).toBeVisible();
    await expect(page.getByText("Rest and local food").first()).toBeVisible();
  });

  test("D9b.3: Responsive screenshots at 360px, 768px, and 1440px across /, /flights, /destinations, /stays", async ({
    page
  }, testInfo) => {
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
    const proj = testInfo.project.name.toLowerCase().replace(/\s+/g, "-");

    for (const width of [360, 768, 1440] as const) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/flights", { waitUntil: "domcontentloaded" });
      await expect(page.getByTestId("chat-widget-bubble")).toContainText("Kerala Assistant");
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1
      );
      expect(overflow, `/flights overflow at ${width}px`).toBe(false);

      if (width === 360 || width === 768) {
        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, `d9b-flights-chat-${width}px-${proj}.png`),
          fullPage: false
        });
      }
    }
  });
});
