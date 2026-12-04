import fs from "fs";
import path from "path";
import { test, expect } from "@playwright/test";

const SCREENSHOT_DIR = path.resolve(
  "C:/Users/muham/.gemini/antigravity/brain/cab4c9d5-6068-46eb-a1e2-cd38ef0eb1e8/screenshots"
);

test.describe("Slice C14c: Flights Results Shell & 3-Step Booking", () => {
  test("F1: /flights/results uses 2-column layout, gradient search band, no 3rd rail, and no unbacked claims", async ({
    page
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/flights/results");
    await page.waitForLoadState("networkidle");

    // Demo banner
    await expect(page.getByText("Demo data:")).toBeVisible();

    // Category pill active
    await expect(
      page.locator('nav[aria-label="Travel Categories"]').getByRole("link", {
        name: "Flights",
        exact: true
      })
    ).toBeVisible();

    // Gradient search band (One way / Round Trip / Multicity, From, To, Departure, Passengers, Search button)
    const searchForm = page.getByRole("form", { name: "Flight search form" });
    await expect(searchForm).toBeVisible();
    await expect(page.getByRole("tab", { name: "One way" })).toBeVisible();
    await expect(page.getByRole("tab", { name: "Round Trip" })).toBeVisible();
    await expect(page.getByRole("tab", { name: "Multicity" })).toBeVisible();
    await expect(page.getByLabel("From (Origin)")).toBeVisible();
    await expect(page.getByLabel("To (Destination)")).toBeVisible();
    await expect(page.getByRole("button", { name: "Search Flights" })).toBeVisible();

    // Two columns only: left filter sidebar + right results list (NO 3rd "Fare Details Summary" rail)
    await expect(page.getByRole("complementary", { name: "Flight filters" })).toBeVisible();
    await expect(page.getByText("Fare Details Summary")).toHaveCount(0);

    // Airlines as text + IATA code (no logos inside result cards)
    const firstCard = page.locator("article[data-testid^='flight-offer-']").first();
    await expect(firstCard).toBeVisible();
    await expect(firstCard).toContainText("Sample");
    await expect(firstCard.locator("img")).toHaveCount(0);

    // Date fare strip returned by DemoFlightProvider with Sample labels
    await expect(page.getByRole("heading", { name: "Fare Calendar" })).toBeVisible();

    // Removed unbacked claims
    await expect(page.getByText("No Cost EMI")).toHaveCount(0);
    await expect(page.getByText("Free Meals")).toHaveCount(0);
    await expect(page.getByText("15-Minute Fare Validity")).toHaveCount(0);
    await expect(page.getByText("seats are reserved during checkout for fifteen minutes")).toHaveCount(0);
    await expect(page.getByText("Verified Gateways")).toHaveCount(0);

    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "c14c-flights-1440px.png"),
      fullPage: true
    });

    expect(consoleErrors).toEqual([]);
  });

  test("F2 & F3: New search uses push, filters update URL via replaceState, and browser Back restores previous search and filters", async ({
    page
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/flights?from=DEL&to=COK&date=2026-12-05&pax=1&trip=oneway");
    await page.waitForLoadState("networkidle");

    // 1. Apply multiple filters via UI (uses history.replaceState, should NOT add history entries)
    const historyLengthBefore = await page.evaluate(() => window.history.length);

    await page.getByRole("button", { name: "0 Stop" }).click();
    await expect(page).toHaveURL(/stops=0/);

    await page.getByLabel("Sample Air (SA)").check();
    await expect(page).toHaveURL(/airline=SA/);

    await page.getByRole("button", { name: /6 am to 12 pm/i }).click();
    await expect(page).toHaveURL(/dep=morning/);

    await page.getByRole("button", { name: "Duration" }).click();
    await expect(page).toHaveURL(/sort=duration/);

    const historyLengthAfterFilters = await page.evaluate(() => window.history.length);
    expect(historyLengthAfterFilters).toBe(historyLengthBefore);

    // Matching flight (SA-101 06:05 Non-stop) remains visible
    await expect(page.getByText("SA-101")).toBeVisible();

    // 2. Submit a brand new search BOM -> COK (uses router.push -> adds a new history entry)
    await page.getByLabel("From (Origin)").selectOption("BOM");
    await page.getByLabel("To (Destination)").selectOption("COK");
    await page.getByRole("button", { name: "Search Flights" }).click();
    await page.waitForURL(/from=BOM.*to=COK/);
    await expect(page.getByRole("heading", { name: /BOM.*COK/ })).toBeVisible();

    // 3. Press browser Back -> restores DEL -> COK search WITH all replaceState filters intact!
    await page.goBack();
    await page.waitForURL(/from=DEL.*to=COK/);
    expect(page.url()).toContain("stops=0");
    expect(page.url()).toContain("airline=SA");
    expect(page.url()).toContain("dep=morning");
    expect(page.url()).toContain("sort=duration");

    await expect(page.getByRole("button", { name: "0 Stop" })).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByLabel("Sample Air (SA)")).toBeChecked();
    await expect(page.getByRole("button", { name: /6 am to 12 pm/i })).toHaveAttribute(
      "aria-pressed",
      "true"
    );

    // Reset All clears filters cleanly
    await page.getByRole("button", { name: "Reset All" }).click();
    expect(page.url()).not.toContain("stops=0");
    expect(page.url()).not.toContain("dep=morning");
  });

  test("F4: Offer details tab flow has no unbacked 15-minute expiry claims", async ({ page }) => {
    const offerId = "demo-sa-del-cok-sa-101-2026-12-05";
    await page.goto(`/flights/${offerId}?pax=2`);
    await page.waitForLoadState("networkidle");

    await expect(page.getByRole("heading", { name: "Sample Air", level: 1 })).toBeVisible();
    await expect(page.getByText("Fare guaranteed for")).toHaveCount(0);
    await expect(page.getByText("Instant Confirmation")).toHaveCount(0);

    await page.getByRole("button", { name: "Baggage" }).click();
    await expect(page.getByRole("heading", { name: "Cabin Baggage" })).toBeVisible();

    await page.getByRole("button", { name: "Cancellation Policy" }).click();
    await expect(page.getByText("Refundable Fare Conditions")).toBeVisible();

    await expect(page.getByText("Seller Disclosure:")).toBeVisible();
    await expect(page.getByRole("link", { name: /Proceed to Booking/i })).toBeVisible();
  });

  test("F5: 3-step booking (Passengers -> Review -> Confirm) validates inline, keeps total/terms/seller visible on every step, and ends on demo confirmation", async ({
    page
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const offerId = "demo-sa-del-cok-sa-101-2026-12-05";
    await page.goto(`/flights/${offerId}/book?pax=1`);
    await page.waitForLoadState("networkidle");

    // Visible 3-step indicator
    const stepNav = page.getByRole("navigation", { name: "Booking steps" });
    await expect(stepNav).toContainText("Passengers");
    await expect(stepNav).toContainText("Review");
    await expect(stepNav).toContainText("Confirm");

    // Zero card, CVV, or bank fields + no prefilled contact/phone defaults
    await expect(page.locator("input[name='cardNumber']")).toHaveCount(0);
    await expect(page.locator("input[name='cvv']")).toHaveCount(0);
    await expect(page.locator("input[name='bankAccount']")).toHaveCount(0);
    await expect(page.locator("input[name='contactName']")).toHaveValue("");
    await expect(page.locator("input[name='email']")).toHaveValue("");
    await expect(page.locator("input[name='phone']")).toHaveValue("");

    // Verify autocomplete attributes
    await expect(page.locator("input[name='contactName']")).toHaveAttribute("autocomplete", "name");
    await expect(page.locator("input[name='email']")).toHaveAttribute("autocomplete", "email");
    await expect(page.locator("input[name='phone']")).toHaveAttribute("autocomplete", "tel");
    await expect(page.locator("input[name='passengerFirstName']")).toHaveAttribute(
      "autocomplete",
      "given-name"
    );
    await expect(page.locator("input[name='passengerLastName']")).toHaveAttribute(
      "autocomplete",
      "family-name"
    );
    await expect(page.locator("input[name='dateOfBirth']")).toHaveAttribute("autocomplete", "bday");

    // Step 1 shows Total price, Cancellation & Refund Terms, Seller Disclosure
    await expect(page.getByText("₹6,499")).toBeVisible();
    await expect(page.getByText("Cancellation & Refund Terms", { exact: true })).toBeVisible();
    await expect(page.getByText("Seller Disclosure", { exact: true })).toBeVisible();

    // Inline validation on submit without browser tooltip
    await page.getByRole("button", { name: "Continue to Review" }).click();
    await expect(page.locator("#contactName-error")).toContainText(
      "Contact name must be at least 2 characters"
    );
    await expect(page.locator("#phone-error")).toContainText("country code");
    await expect(page.locator("#gender-error")).toContainText("Please select gender");

    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "c14c-booking-step1-1440px.png"),
      fullPage: true
    });

    // Fill valid Step 1 data -> inline errors clear cleanly
    await page.fill("input[name='contactName']", "Asha Nair");
    await page.fill("input[name='email']", "asha@example.com");
    await page.fill("input[name='phone']", "+919400123456");
    await page.fill("input[name='passengerFirstName']", "Asha");
    await page.fill("input[name='passengerLastName']", "Nair");
    await page.fill("input[name='dateOfBirth']", "1991-04-12");
    await page.selectOption("select[name='gender']", "female");

    await page.getByRole("button", { name: "Continue to Review" }).click();

    // Step 2: Review
    await expect(
      page.getByRole("heading", { name: /Step 2: Review Itinerary/i })
    ).toBeVisible();
    await expect(page.getByText("₹6,499")).toBeVisible();
    await expect(page.getByText("Cancellation & Refund Terms", { exact: true })).toBeVisible();
    await expect(page.getByText("Seller Disclosure", { exact: true })).toBeVisible();

    // Inline terms validation
    await page.getByRole("button", { name: "Continue to Confirm" }).click();
    await expect(page.locator("#acceptTerms-error")).toBeVisible();

    await page.check("input[name='acceptTerms']");
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "c14c-booking-step2-1440px.png"),
      fullPage: true
    });

    await page.getByRole("button", { name: "Continue to Confirm" }).click();

    // Step 3: Confirm
    await expect(
      page.getByRole("heading", { name: /Step 3: Confirm Demo Booking/i })
    ).toBeVisible();
    await expect(page.getByText("No card, CVV, or bank fields collected")).toBeVisible();
    await expect(page.getByText("₹6,499")).toBeVisible();
    await expect(page.getByText("Cancellation & Refund Terms", { exact: true })).toBeVisible();
    await expect(page.getByText("Seller Disclosure", { exact: true })).toBeVisible();
    await expect(page.locator("input[name='cardNumber']")).toHaveCount(0);
    await expect(page.locator("input[name='cvv']")).toHaveCount(0);

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "c14c-booking-step3-1440px.png"),
      fullPage: true
    });

    await page.getByRole("button", { name: "Complete Demo Booking" }).click();
    await page.waitForURL(/\/flights\/confirmation/);

    await expect(page.getByRole("heading", { name: "This Is a Demo Booking" })).toBeVisible();
    await expect(page.getByText(/No payment was taken/i)).toBeVisible();
    await expect(page.getByText(/nothing was sent to an airline supplier/i)).toBeVisible();

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "c14c-confirmation-1440px.png"),
      fullPage: true
    });
  });

  test("F6: Mobile filter drawer and responsive checks across 360px, 768px, and 1440px", async ({
    page
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

    // 360px Mobile: Drawer opens & filters work without horizontal overflow
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto("/flights?from=DEL&to=COK&date=2026-12-05&pax=1&trip=oneway");
    await page.waitForLoadState("networkidle");

    await page.getByRole("button", { name: "Filters" }).click();
    const drawer = page.getByRole("dialog", { name: "Filter flights drawer" });
    await expect(drawer).toBeVisible();
    await drawer.getByRole("button", { name: "Close filters" }).click();
    await expect(drawer).toHaveCount(0);

    const mobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(mobileOverflow).toBe(false);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "c14c-flights-360px.png"),
      fullPage: true
    });

    // 768px Tablet
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto("/flights/results?from=DEL&to=COK&date=2026-12-05&pax=1&trip=oneway");
    await page.waitForLoadState("networkidle");
    const tabletOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(tabletOverflow).toBe(false);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "c14c-flights-768px.png"),
      fullPage: true
    });

    // 360px Booking Page check
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto("/flights/demo-sa-del-cok-sa-101-2026-12-05/book?pax=1");
    await page.waitForLoadState("networkidle");
    const bookMobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(bookMobileOverflow).toBe(false);

    expect(consoleErrors).toEqual([]);
  });
});
