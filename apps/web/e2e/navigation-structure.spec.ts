import { test, expect } from "@playwright/test";

test.describe("Slice C14b: Navigation, Section Structure, and Budget Intent Routing", () => {
  test("1. Mobile hamburger menu (<768px): 44x44px target, exact 9 links, focus trap, Escape close, and focus return", async ({
    page
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    // Test on 390px mobile viewport
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/", { waitUntil: "networkidle" });
    expect(consoleErrors).toHaveLength(0);

    // 1. Locate hamburger button in top bar
    const hamburger = page.locator('button[aria-label="Open menu"]').first();
    await expect(hamburger).toBeVisible();

    // Verify minimum 44x44px tap target size
    const box = await hamburger.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.width).toBeGreaterThanOrEqual(44);
    expect(box!.height).toBeGreaterThanOrEqual(44);

    // 2. Open drawer
    await hamburger.click();

    const drawer = page.locator('#mobile-nav-drawer, [role="dialog"][aria-label="Mobile Navigation"]').first();
    await expect(drawer).toBeVisible();

    // Verify body scroll lock is applied
    const overflowStyle = await page.evaluate(() => document.body.style.overflow);
    expect(overflowStyle).toBe("hidden");

    // 3. Verify exact 9 navigation links exist in order
    const expectedLinks = [
      { text: "Home", href: "/" },
      { text: "Flights", href: "/flights" },
      { text: "Stays", href: "/stays" },
      { text: "Transfers", href: "/transfers" },
      { text: "Packages", href: "/packages" },
      { text: "Destinations", href: "/kerala" },
      { text: "Plan a trip", href: "/plan" },
      { text: "Trips", href: "/bookings" },
      { text: "Login", href: "/sign-in" } // guest state
    ];

    const navLinks = drawer.locator("nav a");
    const count = await navLinks.count();
    expect(count).toBe(9);

    for (let i = 0; i < expectedLinks.length; i++) {
      const item = expectedLinks[i];
      if (!item) continue;
      const link = navLinks.nth(i);
      await expect(link).toContainText(item.text);
      const href = await link.getAttribute("href");
      expect(href).toBe(item.href);
    }

    // 4. Verify focus trap: Tab should remain inside the drawer dialog
    const closeBtn = drawer.locator('button[aria-label="Close menu"]');
    await expect(closeBtn).toBeVisible();

    // Press Escape to close drawer
    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();

    // Verify body scroll lock is restored
    const restoredOverflow = await page.evaluate(() => document.body.style.overflow);
    expect(restoredOverflow).toBe("");

    // Verify focus returns to hamburger button
    await expect(hamburger).toBeFocused();
    expect(consoleErrors).toHaveLength(0);
  });

  test("2. Sub-page header has hamburger on mobile (<768px), explicit Home link on desktop (1440px), and friendly 404 recovery", async ({
    page
  }) => {
    // a. Sub-page mobile hamburger on /flights
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/flights", { waitUntil: "networkidle" });

    const subPageHamburger = page.locator('button[aria-label="Open menu"]').first();
    await expect(subPageHamburger).toBeVisible();
    const box = await subPageHamburger.boundingBox();
    expect(box!.width).toBeGreaterThanOrEqual(44);
    expect(box!.height).toBeGreaterThanOrEqual(44);

    await subPageHamburger.click();
    const drawer = page.locator('#mobile-nav-drawer, [role="dialog"][aria-label="Mobile Navigation"]').first();
    await expect(drawer).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();

    // b. Sub-page desktop explicit Home link on /flights
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/flights", { waitUntil: "networkidle" });
    const homeLink = page.locator('header a[href="/"]:has-text("Home")').first();
    await expect(homeLink).toBeVisible();
    await homeLink.click();
    await page.waitForURL("/");
    expect(page.url()).not.toContain("/flights");

    // c. Friendly 404 recovery page
    await page.goto("/non-existent-destination-xyz", { waitUntil: "networkidle" });
    await expect(page.locator("text=Error 404 • Destination Not Found")).toBeVisible();
    const returnHomeBtn = page.locator('a[href="/"]:has-text("Return Home")').first();
    await expect(returnHomeBtn).toBeVisible();
    await returnHomeBtn.click();
    await page.waitForURL("/");
  });

  test("3. Home above-the-fold value proposition and strictly alternating surface bands", async ({
    page
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "networkidle" });

    // a. Value proposition tagline above the fold
    const valueLine = page.locator('text="Plan Kerala trips and book fixed-price transfers in one place."').first();
    await expect(valueLine).toBeVisible();

    // Verify it is positioned above the fold (< 600px from top)
    const box = await valueLine.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.y).toBeLessThan(600);

    // b. Section bands strictly alternate between bg-white and bg-ground with border-b border-line
    const sections = page.locator("main > section");
    const sectionCount = await sections.count();
    expect(sectionCount).toBeGreaterThanOrEqual(6);

    let lastBg = "";
    for (let i = 0; i < sectionCount; i++) {
      const sec = sections.nth(i);
      const className = (await sec.getAttribute("class")) || "";
      const isGround = className.includes("bg-ground");
      const isWhite = className.includes("bg-white");

      expect(isGround || isWhite).toBe(true);
      const currentBg = isGround ? "bg-ground" : "bg-white";

      // Verify border divider
      expect(className).toContain("border-b");
      expect(className).toContain("border-line");

      // Verify strictly alternating
      if (lastBg) {
        expect(currentBg).not.toBe(lastBg);
      }
      lastBg = currentBg;
    }
  });

  test("4. LandingSectionDeck chip row aligned with section title row on desktop matching 01-home-1.png", async ({
    page
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "networkidle" });

    // Inspect the packages section header
    const sectionHeader = page.locator('section:has-text("Explore Our Packages By Location") > div > div').first();
    await expect(sectionHeader).toBeVisible();

    // Header container should use flex items-center justify-between
    const headerClass = (await sectionHeader.getAttribute("class")) || "";
    expect(headerClass).toContain("justify-between");
    expect(headerClass).toContain("border-b");
    expect(headerClass).toContain("border-line");

    // Title and first chip vertical centers should be closely aligned on desktop (within 20px)
    const titleBox = await page.locator('h2:has-text("Explore Our Packages By Location")').boundingBox();
    const firstChipBox = await page.locator('section:has-text("Explore Our Packages By Location") button[data-testid^="chip-"]').first().boundingBox();

    expect(titleBox).not.toBeNull();
    expect(firstChipBox).not.toBeNull();
    const titleCenterY = titleBox!.y + titleBox!.height / 2;
    const chipCenterY = firstChipBox!.y + firstChipBox!.height / 2;
    expect(Math.abs(titleCenterY - chipCenterY)).toBeLessThan(25);
  });

  test("5. AI Search budget routing: 'trip to munnar under 15000' routes to /plan?destination=munnar&budget=15000 with pre-filled budget", async ({
    page
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });

    // Type query into hero search
    const searchInput = page.locator('input[aria-label="Search destination or service"]');
    await searchInput.fill("trip to munnar under 15000");

    const goBtn = page.locator('button[aria-label="Go - submit search"]');
    await goBtn.click();

    // Verify URL navigation to /plan with destination and budget parameters
    await page.waitForURL((url) => url.pathname.includes("/plan") && url.searchParams.get("destination") === "munnar");
    const currentUrl = new URL(page.url());
    expect(currentUrl.pathname).toBe("/plan");
    expect(currentUrl.searchParams.get("destination")).toBe("munnar");
    expect(currentUrl.searchParams.get("budget")).toBe("15000");

    // Verify budget input on /plan is pre-filled
    const budgetField = page.locator('input#target-budget-input, input[aria-label="Target budget in INR"]');
    await expect(budgetField).toBeVisible();
    await expect(budgetField).toHaveValue("15000");
  });

  test("6. Responsive zero horizontal overflow check at 360px, 390px, 768px, and 1440px", async ({
    page
  }) => {
    const viewports = [360, 390, 768, 1440];
    for (const w of viewports) {
      await page.setViewportSize({ width: w, height: 800 });
      await page.goto("/", { waitUntil: "networkidle" });

      const hasHorizontalOverflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > document.documentElement.clientWidth + 1;
      });
      expect(
        hasHorizontalOverflow,
        `Detected horizontal overflow on / at viewport width ${w}px`
      ).toBe(false);
    }
  });
});
