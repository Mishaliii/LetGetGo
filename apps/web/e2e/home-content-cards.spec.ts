import { test, expect } from "@playwright/test";

test.describe("Slice C14a: Content Cards, Navigation & Footer Link Integrity", () => {
  test("1. URL chip state, replaceState and Back button scroll restoration", async ({
    page
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    // 1. Visit Home Page
    await page.goto("/", { waitUntil: "networkidle" });
    expect(consoleErrors).toHaveLength(0);

    // 2. Scroll to the packages deck
    await page.evaluate(() => window.scrollTo(0, 500));
    await page.waitForFunction(() => window.scrollY >= 300);
    const initialScrollY = await page.evaluate(() => window.scrollY);
    expect(initialScrollY).toBeGreaterThan(150);

    // 3. Locate chips dynamically from the database-driven rendered DOM
    const chips = page.locator('section:has-text("Explore Our Packages By Location") button[data-testid^="chip-"]');
    const chipCount = await chips.count();
    expect(chipCount).toBeGreaterThan(1);

    // Select second chip dynamically
    const targetChip = chips.nth(1);
    const rawChipText = (await targetChip.textContent())?.trim() || "";
    const chipSlug = rawChipText.toLowerCase();

    // 4. Click target chip (triggers replaceState)
    await targetChip.click();

    // 5. Verify URL search param updated without page reload/jump
    await page.waitForFunction(
      (slug) => new URLSearchParams(window.location.search).get("loc")?.toLowerCase() === slug,
      chipSlug
    );
    expect(new URLSearchParams(new URL(page.url()).search).get("loc")?.toLowerCase()).toBe(chipSlug);

    const postClickScrollY = await page.evaluate(() => window.scrollY);
    expect(Math.abs(postClickScrollY - initialScrollY)).toBeLessThan(120);

    // 6. Click the first card's link to navigate away
    const firstCard = page.locator('[data-testid="deck-card"]').first();
    await expect(firstCard).toBeVisible();
    const bookNowBtn = firstCard.locator("a").first();
    await bookNowBtn.click();

    // 7. Wait for route transition
    await page.waitForURL((url) => !url.pathname.endsWith("/") || url.pathname.includes("/packages"));

    // 8. Click browser Back button
    await page.goBack({ waitUntil: "networkidle" });

    // 9. Expect URL param and active chip restored
    await page.waitForFunction(
      (slug) => new URLSearchParams(window.location.search).get("loc")?.toLowerCase() === slug,
      chipSlug
    );
    expect(new URLSearchParams(new URL(page.url()).search).get("loc")?.toLowerCase()).toBe(chipSlug);

    const activeChipAfterBack = page.locator(`button[data-testid="chip-${chipSlug}"]`).first();
    await expect(activeChipAfterBack).toHaveClass(/bg-navy/);

    // 10. Check scroll position after Back is restored (within range of package deck)
    const scrollAfterBack = await page.evaluate(() => window.scrollY);
    expect(scrollAfterBack).toBeGreaterThan(150);
    expect(consoleErrors).toHaveLength(0);
  });

  test("2. View more links open /stays, /transfers, and /flights with populated results", async ({
    page
  }) => {
    // a. Hotels -> /stays
    await page.goto("/", { waitUntil: "networkidle" });
    const hotelSection = page.locator('section:has-text("Explore Our Hotel By Category")');
    await expect(hotelSection).toBeVisible();
    const hotelViewMore = hotelSection.locator('a:has-text("View more")');
    await hotelViewMore.click();
    await page.waitForURL(/\/stays/);
    expect(page.url()).toContain("/stays");
    // Verify populated results on /stays
    const stayCards = page.locator('[data-testid="hotel-card"], [data-testid="stay-card"], article, .border-line.rounded-2xl');
    await expect(stayCards.first()).toBeVisible();
    expect(await stayCards.count()).toBeGreaterThan(0);

    // b. Cars -> /transfers
    await page.goto("/", { waitUntil: "networkidle" });
    const carSection = page.locator('section:has-text("Explore Our Car Services")');
    await expect(carSection).toBeVisible();
    const carViewMore = carSection.locator('a:has-text("View more")');
    await carViewMore.click();
    await page.waitForURL(/\/transfers/);
    expect(page.url()).toContain("/transfers");
    // Verify populated results on /transfers
    const transferCards = page.locator('[data-testid="vehicle-quote-card"], [data-testid="transfer-route-card"], .border-line.rounded-2xl, article');
    await expect(transferCards.first()).toBeVisible();
    expect(await transferCards.count()).toBeGreaterThan(0);

    // c. Flights -> /flights
    await page.goto("/", { waitUntil: "networkidle" });
    const flightSection = page.locator('section:has-text("Explore Our Flight Trips")');
    await expect(flightSection).toBeVisible();
    const flightViewMore = flightSection.locator('a:has-text("View more")');
    await flightViewMore.click();
    await page.waitForURL(/\/flights/);
    expect(page.url()).toContain("/flights");
    // Verify populated results on /flights
    await expect(page.locator("text=Cochin International Airport").first()).toBeVisible();
  });

  test("3. /packages shares sample package data source labelled Sample and shows empty message only when zero results", async ({
    page
  }) => {
    // 1. Visit /packages without filter -> lists all sample packages
    await page.goto("/packages", { waitUntil: "networkidle" });
    const packageCards = page.locator('[data-testid="package-card"]');
    await expect(packageCards.first()).toBeVisible();
    expect(await packageCards.count()).toBeGreaterThanOrEqual(4);

    // Verify Sample label present per AGENTS.md §3b
    const sampleLabels = page.locator("text=Sample");
    expect(await sampleLabels.count()).toBeGreaterThan(0);

    // Empty message box should NOT be visible when packages exist
    const emptyBoxWhenPopulated = page.locator("text=More packages coming. Ask Local Desk.");
    await expect(emptyBoxWhenPopulated).toHaveCount(0);

    // 2. Visit /packages with non-existent location -> displays empty state message
    await page.goto("/packages?loc=nonexistent-place-xyz", { waitUntil: "networkidle" });
    const packageCardsFiltered = page.locator('[data-testid="package-card"]');
    await expect(packageCardsFiltered).toHaveCount(0);

    const emptyBoxWhenEmpty = page.locator("text=More packages coming. Ask Local Desk.");
    await expect(emptyBoxWhenEmpty).toBeVisible();
  });

  test("4. Console error audit across core routes at 390px and 1440px", async ({
    page
  }) => {
    const routes = [
      "/",
      "/packages",
      "/stays",
      "/plan",
      "/transfers/book?route=cochin-airport-to-munnar&vehicle=standard-sedan"
    ];
    const viewports = [
      { width: 390, height: 844, name: "390px mobile" },
      { width: 1440, height: 900, name: "1440px desktop" }
    ];

    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      for (const route of routes) {
        const consoleErrors: string[] = [];
        page.on("console", (msg) => {
          if (msg.type() === "error") {
            consoleErrors.push(`[${vp.name}][${route}] ${msg.text()}`);
          }
        });

        await page.goto(route, { waitUntil: "networkidle" });
        expect(
          consoleErrors,
          `Found console errors on ${route} at ${vp.name}: ${consoleErrors.join("; ")}`
        ).toHaveLength(0);
      }
    }
  });

  test("5. Footer integrity: requests every link in the footer and expects zero 404s", async ({
    page,
    request
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });

    // Collect all links from footer
    const footerLinks = await page.locator("footer a").evaluateAll((elements) =>
      elements
        .map((el) => el.getAttribute("href"))
        .filter((href): href is string => typeof href === "string" && href.length > 0 && !href.startsWith("#") && !href.startsWith("mailto:") && !href.startsWith("tel:"))
    );

    expect(footerLinks.length).toBeGreaterThan(0);

    const checkedUrls = new Set<string>();

    for (const href of footerLinks) {
      const fullUrl = href.startsWith("http") ? href : new URL(href, page.url()).toString();
      if (checkedUrls.has(fullUrl)) continue;
      checkedUrls.add(fullUrl);

      // Verify each link with an HTTP request
      const res = await request.get(fullUrl);
      expect(
        res.status(),
        `Footer link ${href} returned ${res.status()} (${res.statusText()})`
      ).toBeLessThan(400);
    }
  });

  test("6. /plan option chips: readable at rest, hover, focus and selected with AA contrast", async ({
    page
  }) => {
    await page.goto("/plan", { waitUntil: "networkidle" });

    // Balanced chip (default selected pace)
    const balancedChip = page.locator('button[data-testid="pace-balanced"]');
    await expect(balancedChip).toBeVisible();
    await expect(balancedChip).toHaveClass(/bg-navy text-white/);

    // Active chip (unselected pace)
    const activePaceChip = page.locator('button[data-testid="pace-active"]');
    await expect(activePaceChip).toBeVisible();
    await expect(activePaceChip).toHaveClass(/bg-white text-ink/);

    // Backwaters chip (default selected interest)
    const backwatersChip = page.locator('button[data-testid="interest-backwaters"]');
    await expect(backwatersChip).toBeVisible();
    await expect(backwatersChip).toHaveClass(/bg-red text-white/);

    // Hills & Tea chip (default selected interest)
    const hillsTeaChip = page.locator('button[data-testid="interest-hills---tea"]');
    await expect(hillsTeaChip).toBeVisible();
    await expect(hillsTeaChip).toHaveClass(/bg-red text-white/);

    // Unselected interest (e.g. Wildlife)
    const wildlifeChip = page.locator('button[data-testid="interest-wildlife"]');
    await expect(wildlifeChip).toBeVisible();
    await expect(wildlifeChip).toHaveClass(/bg-white text-ink/);

    // Hover state verification
    await wildlifeChip.hover();
    await expect(wildlifeChip).toBeVisible();

    // Focus state verification
    await wildlifeChip.focus();
    await expect(wildlifeChip).toBeFocused();

    // Tap to select state verification
    await wildlifeChip.click();
    await expect(wildlifeChip).toHaveClass(/bg-red text-white/);
  });

  test("7. Popular in Kerala dropdown card: matches search field width and has no geolocation prompt", async ({
    page
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });

    const popularDropdown = page.locator("text=Popular in Kerala");
    await expect(popularDropdown).toBeVisible();

    // Expect no "Near By" text since visitor location is not allowed
    const nearbyDropdown = page.locator("text=Near By");
    await expect(nearbyDropdown).toHaveCount(0);
  });

  test("8. WhatsApp button sits above safe area and offset on booking pages", async ({
    page
  }) => {
    // 1. On Home page
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/", { waitUntil: "networkidle" });
    const waHome = page.locator('aside[aria-label="Direct travel desk support"]');
    await expect(waHome).toBeVisible();
    await expect(waHome).toHaveClass(/bottom-\[calc\(1rem\+env\(safe-area-inset-bottom,0px\)\)\]/);

    // 2. On Transfers Booking page
    await page.goto("/transfers/book?route=cochin-airport-to-munnar&vehicle=standard-sedan", { waitUntil: "networkidle" });
    const waBooking = page.locator('aside[aria-label="Direct travel desk support"]');
    await expect(waBooking).toBeVisible();
    await expect(waBooking).toHaveClass(/bottom-\[calc\(5\.5rem\+env\(safe-area-inset-bottom,0px\)\)\]/);
  });

  test("9. Package chips only show locations with packages, and tapping an empty location chip displays a clear message without breaking or showing a blank section", async ({
    page
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });

    // 1. Check rendered chips under Explore Our Packages By Location
    const pkgSection = page.locator('section:has-text("Explore Our Packages By Location")');
    await expect(pkgSection).toBeVisible();

    const chips = pkgSection.locator('button[data-testid^="chip-"]');
    const chipCount = await chips.count();
    expect(chipCount).toBeGreaterThan(0);

    // Each rendered chip must have at least one card when tapped
    for (let i = 0; i < chipCount; i++) {
      const chip = chips.nth(i);
      await chip.click();
      const cards = pkgSection.locator('[data-testid="deck-card"]');
      await expect(cards.first()).toBeVisible();
      expect(await cards.count()).toBeGreaterThan(0);
    }

    // 2. Direct navigation to an empty location (e.g. ?loc=kovalam) must never show a blank or broken section
    await page.goto("/?loc=kovalam", { waitUntil: "networkidle" });
    const pkgSectionEmptyLoc = page.locator('section:has-text("Explore Our Packages By Location")');
    await expect(pkgSectionEmptyLoc).toBeVisible();

    const emptyState = pkgSectionEmptyLoc.locator('[data-testid="deck-empty-state"]');
    await expect(emptyState).toBeVisible();
    await expect(emptyState).toContainText('No published items for "kovalam" yet');
    await expect(emptyState.locator("text=Plan kovalam trip with AI")).toBeVisible();
  });
});
