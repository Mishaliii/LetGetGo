import fs from "fs";
import path from "path";
import { test, expect } from "@playwright/test";

const SCREENSHOT_DIR = path.resolve(
  "C:/Users/muham/.gemini/antigravity/brain/cab4c9d5-6068-46eb-a1e2-cd38ef0eb1e8/screenshots"
);

test.describe("Slice D9: Grounded AI Chatbot Bubble & Panel", () => {
  test("D9.1: Bubble opens accessible panel with Logo, disclosure, starters, streamed answer & source chips", async ({
    page
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "domcontentloaded" });

    const bubble = page.getByTestId("chat-widget-bubble");
    await expect(bubble).toBeVisible();
    await bubble.click();

    const panel = page.getByTestId("chat-widget-panel");
    await expect(panel).toBeVisible();
    await expect(panel.locator('img[alt="LetGetGo Anywhere"]')).toBeVisible();
    await expect(panel.getByTestId("chat-widget-disclaimer")).toHaveText(
      "AI assistant. It can be wrong. Check prices and availability before booking."
    );
    await expect(panel.getByTestId("chat-starter-list")).toBeVisible();

    // Click starter question about COK -> Munnar transfer fare
    await panel
      .getByRole("button", { name: "Cab transfer fare from COK airport to Munnar" })
      .click();

    const assistantMsg = panel.getByTestId("chat-message-assistant").first();
    await expect(assistantMsg).toContainText("Munnar", { timeout: 10000 });
    await expect(assistantMsg).toContainText("Sample");

    const chips = panel.getByTestId("chat-source-chips");
    await expect(chips).toBeVisible();
    expect(await chips.locator("a").count()).toBeGreaterThan(0);

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "d9-chatbot-open-1440px.png"),
      fullPage: false
    });

    // Out-of-scope query triggers "I don't have that yet" + prefilled WhatsApp handoff
    const input = panel.locator("#chat-widget-input");
    await input.fill("Find hotels in Paris please");
    await panel.getByTestId("chat-widget-send").click();

    const secondMsg = panel.getByTestId("chat-message-assistant").nth(1);
    await expect(secondMsg).toContainText("I don't have that yet", { timeout: 10000 });

    const waBtn = panel.getByTestId("chat-whatsapp-handoff").first();
    await expect(waBtn).toBeVisible();
    const waHref = await waBtn.getAttribute("href");
    expect(waHref).toContain("wa.me/");
    expect(waHref).toContain("Paris");

    // Keyboard Escape closes panel & restores focus to trigger bubble
    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
    await expect(bubble).toBeFocused();

    expect(consoleErrors).toEqual([]);
  });

  test("D9.2: Error state displays cleanly when /api/chat returns an error", async ({
    page
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/destinations/munnar", { waitUntil: "domcontentloaded" });

    await page.route("**/api/chat", async (route) => {
      await route.fulfill({
        status: 429,
        contentType: "application/json",
        body: JSON.stringify({ error: "Rate limit reached for test." })
      });
    });

    await page.getByTestId("chat-widget-bubble").click();
    const panel = page.getByTestId("chat-widget-panel");
    await panel.locator("#chat-widget-input").fill("Best time to visit Munnar?");
    await panel.getByTestId("chat-widget-send").click();

    await expect(panel.getByTestId("chat-error-banner")).toContainText(
      "Rate limit reached for test."
    );
  });

  test("D9.3: Mobile 360px and tablet 768px placement never overlaps mobile WhatsApp CTA and captures screenshots", async ({
    page
  }, testInfo) => {
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
    const suffix = testInfo.project.name.toLowerCase().replace(/\s+/g, "-");

    // 360px Mobile: bubble sits cleanly ABOVE ContextualWhatsApp without bounding box overlap
    await page.setViewportSize({ width: 360, height: 780 });
    await page.goto("/", { waitUntil: "domcontentloaded" });

    const bubble = page.getByTestId("chat-widget-bubble");
    const waAside = page.locator('aside[aria-label="Direct travel desk support"]');
    await expect(bubble).toBeVisible();
    await expect(waAside).toBeVisible();

    const bubbleBox = await bubble.boundingBox();
    const waBox = await waAside.boundingBox();
    expect(bubbleBox).not.toBeNull();
    expect(waBox).not.toBeNull();
    if (bubbleBox && waBox) {
      // Bottom of chat bubble must sit cleanly above top of WhatsApp button
      expect(bubbleBox.y + bubbleBox.height).toBeLessThanOrEqual(waBox.y + 1);
    }

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `d9-chatbot-bubble-360px-${suffix}.png`),
      fullPage: false
    });

    // Open chat panel at 360px & verify no horizontal overflow
    await bubble.click();
    const panel = page.getByTestId("chat-widget-panel");
    await expect(panel).toBeVisible();
    const overflow360 = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    );
    expect(overflow360).toBe(false);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `d9-chatbot-open-360px-${suffix}.png`),
      fullPage: false
    });

    // 768px Tablet screenshot
    await page.setViewportSize({ width: 768, height: 900 });
    await page.goto("/packages", { waitUntil: "domcontentloaded" });
    await page.getByTestId("chat-widget-bubble").click();
    await expect(page.getByTestId("chat-widget-panel")).toBeVisible();
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `d9-chatbot-open-768px-${suffix}.png`),
      fullPage: false
    });
  });
});
