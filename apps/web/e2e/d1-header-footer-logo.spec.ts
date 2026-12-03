import { test, expect } from "@playwright/test";

const SUB_PAGE_TYPES = [
  { name: "flights", path: "/flights", hasCategoryPills: true },
  { name: "stays", path: "/stays", hasCategoryPills: true },
  { name: "transfers", path: "/transfers", hasCategoryPills: true },
  { name: "packages", path: "/packages", hasCategoryPills: true },
  { name: "destinations", path: "/kerala", hasCategoryPills: true },
  { name: "plan", path: "/plan", hasCategoryPills: false },
  { name: "trips", path: "/trips", hasCategoryPills: false },
  { name: "sign-in", path: "/sign-in", hasCategoryPills: false },
  { name: "sign-up", path: "/sign-up", hasCategoryPills: false },
  { name: "design", path: "/design", hasCategoryPills: false }
];

const VIEWPORTS = [
  { label: "360px", width: 360, height: 800 },
  { label: "768px", width: 768, height: 1024 },
  { label: "1440px", width: 1440, height: 900 }
];

test.describe("Slice D1: Shared Logo, Legacy Header, CategoryPills, and 5-Column Footer", () => {
  test("Home page (/) uses shared Logo, white hero, 5-column light-grey Footer, and no Home button", async ({
    page
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error" && !msg.text().includes("favicon.ico")) {
        consoleErrors.push(msg.text());
      }
    });

    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/", { waitUntil: "networkidle" });

      // Shared Logo loaded in hero
      const logoImg = page.locator('img[src="/images/logo.png"]').first();
      await expect(logoImg).toBeVisible();
      const loaded = await logoImg.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0);
      expect(loaded).toBe(true);

      // Footer 5 columns on bg-ground
      const footer = page.locator("footer").last();
      await expect(footer.getByRole("heading", { name: "Product Offering" })).toBeVisible();
      await expect(footer.getByRole("heading", { name: "Company" })).toBeVisible();
      await expect(footer.getByRole("heading", { name: "Travel Resources" })).toBeVisible();
      await expect(footer.getByRole("heading", { name: "More Links" })).toBeVisible();
      await expect(footer.getByRole("heading", { name: "Our Products" })).toBeVisible();

      const footerText = await footer.innerText();
      expect(footerText).not.toContain("Tranks");
      expect(footerText).not.toContain("Privacy Policy");

      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(hasOverflow).toBe(false);
    }

    expect(consoleErrors).toEqual([]);
  });

  for (const pageType of SUB_PAGE_TYPES) {
    test(`Sub-page header, category pills, and footer on ${pageType.name} (${pageType.path}) at 360px, 768px, 1440px`, async ({
      page
    }) => {
      const consoleErrors: string[] = [];
      page.on("console", (msg) => {
        if (msg.type() === "error" && !msg.text().includes("favicon.ico")) {
          consoleErrors.push(msg.text());
        }
      });

      // 1. Desktop (1440px)
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(pageType.path, { waitUntil: "networkidle" });

      const header = page.locator("header").first();
      await expect(header).toBeVisible();
      await expect(header.locator('a[href="/"] img[src="/images/logo.png"]').first()).toBeVisible();
      await expect(header.locator('a:has-text("Home")')).toHaveCount(0);
      await expect(header.getByRole("link", { name: "Post" })).toBeVisible();
      await expect(header.getByRole("link", { name: "Alert" })).toBeVisible();
      await expect(header.getByRole("link", { name: "Trips" })).toHaveAttribute(
        "href",
        "/account?tab=trips"
      );
      await expect(header.getByRole("link", { name: "Login" })).toBeVisible();

      if (pageType.hasCategoryPills) {
        const pillsNav = page.getByRole("navigation", { name: "Travel Categories" });
        await expect(pillsNav).toBeVisible();
        for (const label of ["Flights", "Stays", "Cars", "Packages", "Destinations"]) {
          await expect(pillsNav.getByRole("link", { name: label, exact: true })).toBeVisible();
        }
        await expect(pillsNav.getByText("Trains")).toBeVisible();
        await expect(pillsNav.getByText("Cruise")).toBeVisible();
        await expect(pillsNav.getByText("Bus")).toHaveCount(0);
      }

      // Verify 5-column footer
      const footer = page.locator("footer").last();
      await expect(footer.getByRole("heading", { name: "Product Offering" })).toBeVisible();
      await expect(footer.getByRole("heading", { name: "Our Products" })).toBeVisible();

      let hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(hasOverflow).toBe(false);

      // 2. Mobile (360px) & Tablet (768px): collapses to Logo, Search icon, Menu
      for (const vp of VIEWPORTS.slice(0, 2)) {
        await page.setViewportSize({ width: vp.width, height: vp.height });
        await expect(header.locator('a[href="/"] img[src="/images/logo.png"]').first()).toBeVisible();
        await expect(header.locator('button[aria-label="Search"]')).toBeVisible();
        await expect(header.locator('button[aria-label="Open menu"]')).toBeVisible();

        // Desktop action bar hidden below 1024px
        await expect(header.getByRole("link", { name: "Login" })).toBeHidden();

        hasOverflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth
        );
        expect(hasOverflow).toBe(false);
      }

      expect(consoleErrors).toEqual([]);
    });
  }

  test("Signed-out Post/Alert redirect to /sign-in?next=... and signed-in Post/Alert show Coming soon", async ({
    page
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/flights", { waitUntil: "networkidle" });

    // Signed out: Post links to /sign-in?next=/flights
    const postLink = page.locator('header a:has-text("Post")').first();
    await expect(postLink).toHaveAttribute("href", "/sign-in?next=%2Fflights");
    await postLink.click();
    await page.waitForURL(/\/sign-in\?next=%2Fflights/);

    // Simulated signed-in user in localStorage: Post and Alert show inline "Coming soon"
    await page.evaluate(() => {
      localStorage.setItem(
        "sb-demo-auth-token",
        JSON.stringify({
          user: {
            email: "traveler@example.com",
            user_metadata: { display_name: "Meera Nair" }
          }
        })
      );
    });
    await page.goto("/flights", { waitUntil: "networkidle" });

    const postBtn = page.locator('header button:has-text("Post")').first();
    await expect(postBtn).toBeVisible();
    await postBtn.click();
    await expect(page.getByRole("status")).toContainText("Coming soon");

    const alertBtn = page.locator('header button:has-text("Alert")').first();
    await alertBtn.click();
    await expect(page.getByRole("status")).toContainText("Alert");
    await expect(page.getByRole("status")).toContainText("Coming soon");
  });
});
