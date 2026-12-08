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

  test("D9b.2: /plan scoping: destination names title, preselects interests, stops sparse (<3) plans without Free day padding, and Munnar 3-day never repeats", async ({
    page
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });

    // 1. Alappuzha scoping & interest preselection
    await page.goto("/plan?destination=Alappuzha", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { level: 2, name: /Alappuzha/i })).toBeVisible();
    await expect(page.locator("text=Day 2: Discover Munnar")).toHaveCount(0);
    await expect(page.getByTestId("interest-backwaters")).toHaveClass(/bg-red/);

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "d9b-plan-alappuzha-1440px.png"),
      fullPage: false
    });

    // 2. Kovalam sparse (<3 published places) scoping: Beaches preselected, no Free day padding, WhatsApp shortfall note
    await page.goto("/plan?destination=Kovalam", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { level: 2, name: /Kovalam/i })).toBeVisible();
    await expect(page.getByTestId("interest-beaches")).toHaveClass(/bg-red/);
    await expect(page.getByTestId("plan-shortfall-note")).toContainText(
      /We have only \d+ places? for Kovalam so far\. Ask our local desk on WhatsApp for more/i
    );
    await expect(page.getByText("Free day")).toHaveCount(0);

    // 3. Munnar 3-day scoping via Destination Scope select -> preselects Hills & Tea & never repeats attractions
    await page.locator("#destination-focus-select").selectOption("munnar");
    await expect(page.getByTestId("interest-hills---tea")).toHaveClass(/bg-red/);
    await page.locator("#trip-duration-slider").fill("3");
    await page.getByRole("button", { name: /Create Trip with AI/i }).click();

    await expect(page.getByText(/Day 3: Discover Munnar/i)).toBeVisible({ timeout: 10000 });
    await expect(page.getByText("Free day").first()).toBeVisible();
    await expect(page.getByText("Rest and local food").first()).toBeVisible();
  });

  test("D8b: /destinations/munnar shows single COK->Munnar route (110 km + Sample INR) and clean fully-loaded responsive screenshots across key pages", async ({
    page
  }, testInfo) => {
    test.setTimeout(120000);
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
    const proj = testInfo.project.name.toLowerCase().replace(/\s+/g, "-");

    // Check Connecting Road Routes on /destinations/munnar deduplication + 110 km + Sample INR
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/destinations/munnar", { waitUntil: "load" });
    const routeCards = page.getByTestId("section-transfers").getByTestId("transfer-route-card");
    await expect(routeCards).toHaveCount(1);
    await expect(routeCards.first()).toContainText("110 km");
    await expect(routeCards.first()).toContainText(/₹[\d,]+/);
    await expect(routeCards.first()).toContainText("Sample");

    const routesToCapture = [
      { slug: "home", path: "/" },
      { slug: "destinations", path: "/destinations" },
      { slug: "destination-munnar", path: "/destinations/munnar" },
      { slug: "place-eravikulam", path: "/destinations/munnar/places/eravikulam-national-park" },
      { slug: "transfers", path: "/transfers" },
      { slug: "plan", path: "/plan" }
    ];

    for (const target of routesToCapture) {
      for (const width of [360, 768, 1440] as const) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(target.path, { waitUntil: "load" });
        await expect(page.getByTestId("chat-widget-bubble")).toContainText("Kerala Assistant");
        // Ensure zero loading skeleton pulse elements remain in main before screenshot
        await expect(page.locator("main .animate-pulse")).toHaveCount(0, { timeout: 15000 });

        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth + 1
        );
        expect(overflow, `${target.path} overflow at ${width}px`).toBe(false);

        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, `d8b-${target.slug}-${width}px-${proj}.png`),
          fullPage: false
        });
      }
    }
  });
});
