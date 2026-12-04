import fs from "fs";
import path from "path";
import { test, expect } from "@playwright/test";

const SCREENSHOT_DIR = path.resolve(
  "C:/Users/muham/.gemini/antigravity/brain/cab4c9d5-6068-46eb-a1e2-cd38ef0eb1e8/screenshots"
);

const SAMPLE_OFFER_ID = "demo-sa-del-cok-sa-101-2026-12-05";

test.describe("Slice D5: Single-Page Legacy Flight Booking Page", () => {
  test("D5.1: Single-page layout, Ticket Details, Traveller Details, Share Deal, Fare Summary, and zero banned content", async ({
    page
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error" && !msg.text().includes("favicon.ico")) {
        consoleErrors.push(msg.text());
      }
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`/flights/${SAMPLE_OFFER_ID}/book?pax=1`, {
      waitUntil: "networkidle"
    });

    // No 3-step wizard indicator
    await expect(page.getByRole("navigation", { name: "Booking steps" })).toHaveCount(0);

    // Search band + Ticket Details + Baggage and Fare Rules link
    await expect(page.locator('section[aria-label="Flight search"]')).toBeVisible();
    const ticketCard = page.locator('section[aria-label="Ticket Details"]');
    await expect(ticketCard).toBeVisible();
    await expect(ticketCard.locator("img")).toHaveCount(0);
    await expect(ticketCard.getByText("Sample Air (SA)")).toBeVisible();
    await expect(
      ticketCard.getByRole("link", { name: "Baggage and Fare Rules" })
    ).toBeVisible();

    // Traveller Details: Passenger 1 (Adult), Male/Female, empty inputs, no Eg.stephen
    const travellersCard = page.locator('section[aria-label="Traveller Details"]');
    await expect(travellersCard).toBeVisible();
    await expect(travellersCard.getByRole("heading", { name: "Passenger 1" })).toBeVisible();
    await expect(travellersCard.getByText("(Adult)")).toBeVisible();
    await expect(travellersCard.getByLabel("Male", { exact: true })).toBeVisible();
    await expect(travellersCard.getByLabel("Female", { exact: true })).toBeVisible();
    await expect(page.locator("input[name='passengers.0.firstName']")).toHaveValue("");
    await expect(page.locator("input[name='passengers.0.lastName']")).toHaveValue("");
    await expect(page.locator("input[name='passengers.0.firstName']")).toHaveAttribute(
      "autocomplete",
      "given-name"
    );
    await expect(page.locator("input[name='passengers.0.lastName']")).toHaveAttribute(
      "autocomplete",
      "family-name"
    );

    // Contact Details empty + autocomplete
    await expect(page.locator("input[name='email']")).toHaveValue("");
    await expect(page.locator("input[name='phone']")).toHaveValue("");
    await expect(page.locator("input[name='email']")).toHaveAttribute("autocomplete", "email");
    await expect(page.locator("input[name='phone']")).toHaveAttribute("autocomplete", "tel");

    // Zero card/CVV/bank fields anywhere
    await expect(page.locator("input[name='cardNumber']")).toHaveCount(0);
    await expect(page.locator("input[name='cvv']")).toHaveCount(0);
    await expect(page.locator("input[name='bankAccount']")).toHaveCount(0);

    // Fare Options (Basic/Standard/Premium) hidden because DemoFlightProvider omits fareOptions
    await expect(page.locator('section[aria-label="Fare options"]')).toHaveCount(0);

    // Right column: Fare Summary + Share this deal + true LetGetGo statements
    await expect(page.getByRole("heading", { name: "Fare Summary" })).toBeVisible();
    await expect(page.getByText("Cancellation & Refund Terms", { exact: true })).toBeVisible();
    await expect(page.getByText("Seller Disclosure", { exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Share this deal" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Copy link" })).toBeVisible();
    await expect(page.getByText("Booking with LetGetGo")).toBeVisible();

    // No banned legacy copy
    const bodyText = await page.locator("body").innerText();
    expect(bodyText).not.toContain("eDreams");
    expect(bodyText).not.toContain("10 Years of travel industry excellence");
    expect(bodyText).not.toContain("Eg.stephen");
    expect(bodyText).not.toContain("Vistara");
    expect(bodyText).not.toContain("Sent by email");

    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "d5-flight-booking-1440px.png"),
      fullPage: true
    });

    expect(consoleErrors).toEqual([]);
  });

  test("D5.2: Multi-passenger, frequent flyer toggle, inline validation, Share Copy link, and Demo Confirmation", async ({
    page
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`/flights/${SAMPLE_OFFER_ID}/book?pax=1`, {
      waitUntil: "networkidle"
    });

    // Frequent flyer optional toggle
    await page.getByLabel("Add frequent flyer number (optional)").check();
    await expect(page.locator("input[name='passengers.0.frequentFlyerNumber']")).toBeVisible();
    await page.fill("input[name='passengers.0.frequentFlyerNumber']", "SA-FF-90210");

    // Share deal copy link (clipboard only, no email sent)
    await page.getByRole("button", { name: "Copy link" }).click();
    await expect(page.getByRole("button", { name: "Link copied" })).toBeVisible();

    // Add second passenger via "Add another adult"
    await page.getByRole("button", { name: "Add another adult" }).click();
    await expect(page.getByTestId("passenger-block-2")).toBeVisible();
    await expect(page.getByText("Travelers: 2 Adults")).toBeVisible();
    await expect(page.getByText("₹12,998")).toBeVisible();

    // Inline validation with zero browser tooltips on empty submit
    await page.getByRole("button", { name: "Complete Demo Booking" }).click();
    await expect(page.locator("#passenger-0-gender-error")).toContainText("Please select gender");
    await expect(page.locator("#passenger-0-firstName-error")).toContainText(
      "First / given name is required"
    );
    await expect(page.locator("#passenger-0-lastName-error")).toContainText(
      "Surname / family name is required"
    );
    await expect(page.locator("#email-error")).toContainText("valid email");
    await expect(page.locator("#phone-error")).toContainText("E.164");
    await expect(page.locator("#acceptTerms-error")).toBeVisible();

    // Fill valid inputs for Passenger 1 and Passenger 2 + Contact Details
    await page.locator("#passenger-0-female").check();
    await page.fill("input[name='passengers.0.firstName']", "Asha");
    await page.fill("input[name='passengers.0.lastName']", "Nair");

    await page.locator("#passenger-1-male").check();
    await page.fill("input[name='passengers.1.firstName']", "Rohan");
    await page.fill("input[name='passengers.1.lastName']", "Menon");

    await page.fill("input[name='email']", "asha@example.com");
    await page.fill("input[name='phone']", "+919400123456");
    await page.check("input[name='acceptTerms']");

    await page.getByRole("button", { name: "Complete Demo Booking" }).click();
    await page.waitForURL(/\/flights\/confirmation/);

    await expect(page.getByRole("heading", { name: "This Is a Demo Booking" })).toBeVisible();
    await expect(page.getByText(/No payment was taken/i)).toBeVisible();
    await expect(page.getByText(/nothing was sent to an airline supplier/i)).toBeVisible();
    await expect(page.getByText("2 passengers")).toBeVisible();
  });

  test("D5.3: Responsive checks and screenshots at 360px & 768px with zero horizontal overflow", async ({
    page
  }) => {
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

    for (const vp of [
      { width: 360, height: 800, file: "d5-flight-booking-360px.png" },
      { width: 768, height: 1024, file: "d5-flight-booking-768px.png" }
    ]) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto(`/flights/${SAMPLE_OFFER_ID}/book?pax=1`, {
        waitUntil: "networkidle"
      });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth
      );
      expect(overflow).toBe(false);
      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, vp.file),
        fullPage: true
      });
    }
  });
});
