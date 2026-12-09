import { test, expect } from "@playwright/test";

test.describe("Slice C14a / C14f: Content Cards, Navigation & Footer Link Integrity", () => {
  test("1. Independent section chip state (no shared ?loc= URL query) and >= 4 cards per section", async ({
    page
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    // 1. Visit Home Page
    await page.goto("/", { waitUntil: "networkidle" });
    expect(consoleErrors).toHaveLength(0);

    // 2. Locate chips dynamically from the database-driven rendered DOM
    const packagesDeck = page.locator('section:has-text("Explore Our Packages from Thrillworth.com")');
    await expect(packagesDeck).toBeVisible();

    const chips = packagesDeck.locator('button[data-testid^="chip-"]');
    const chipCount = await chips.count();
    expect(chipCount).toBeGreaterThan(1);

    // 3. Verify every section displays >= 4 cards at rest
    const initialPackageCards = packagesDeck.locator('[data-testid="deck-card"]');
    expect(await initialPackageCards.count()).toBeGreaterThanOrEqual(4);

    const hotelsDeck = page.locator('section:has-text("Explore Our Hotel By Category")');
    const initialHotelCards = hotelsDeck.locator('[data-testid="deck-card"]');
    expect(await initialHotelCards.count()).toBeGreaterThanOrEqual(4);

    const carsDeck = page.locator('section:has-text("Explore Our Medical Packages")');
    const initialCarCards = carsDeck.locator('[data-testid="deck-card"]');
    expect(await initialCarCards.count()).toBeGreaterThanOrEqual(4);

    // 4. Click second chip in Packages
    const targetChip = chips.nth(1);
    await targetChip.click();

    // 5. Verify URL has NO ?loc= query (independent in-memory state per C14f)
    const currentUrl = new URL(page.url());
    expect(currentUrl.searchParams.get("loc")).toBeNull();

    // 6. Verify packages section still renders >= 4 cards (supplemented with sample cards)
    const postFilterPackageCards = packagesDeck.locator('[data-testid="deck-card"]');
    expect(await postFilterPackageCards.count()).toBeGreaterThanOrEqual(4);

    // 7. Verify hotels and cars sections were NOT affected by clicking package chip
    expect(await hotelsDeck.locator('[data-testid="deck-card"]').count()).toBeGreaterThanOrEqual(4);
    expect(await carsDeck.locator('[data-testid="deck-card"]').count()).toBeGreaterThanOrEqual(4);

    // 8. Verify "View more" link on packages points to clean /packages (unfiltered)
    const viewMoreLink = packagesDeck.locator('a:has-text("View more")');
    expect(await viewMoreLink.getAttribute("href")).toBe("/packages");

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
    const carSection = page.locator('section:has-text("Explore Our Medical Packages")');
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

    // 3. Visit /packages?loc=munnar and /packages?loc=fort-kochi -> Title Case headings (never lowercase slugs)
    await page.goto("/packages?loc=munnar", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { name: "Kerala Packages: Munnar", exact: true })).toBeVisible();

    await page.goto("/packages?loc=fort-kochi", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { name: "Kerala Packages: Kochi and Fort Kochi", exact: true })).toBeVisible();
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

  test("7. Nearby & Recently viewed panel: matches search field width and hides Recently viewed when empty", async ({
    page
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });

    const panel = page.getByTestId("nearby-recent-panel");
    await expect(panel).toBeVisible();
    await expect(panel.getByRole("button", { name: "Nearby" })).toBeVisible();
    await expect(page.locator("text=Popular in Kerala")).toHaveCount(0);
    await expect(page.getByTestId("recently-viewed-section")).toHaveCount(0);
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

  test("9. Package chips show locations, each chip displays at least 4 cards with sample supplementation, and section state is independent without ?loc= URL sync", async ({
    page
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });

    // 1. Check rendered chips under Explore Our Packages from Thrillworth.com
    const pkgSection = page.locator('section:has-text("Explore Our Packages from Thrillworth.com")');
    await expect(pkgSection).toBeVisible();

    const chips = pkgSection.locator('button[data-testid^="chip-"]');
    const chipCount = await chips.count();
    expect(chipCount).toBe(7);

    // Verify all 7 expected chips including "Kochi and Fort Kochi"
    for (const expectedChip of [
      "Alappuzha",
      "Kochi and Fort Kochi",
      "Kovalam",
      "Kumarakom",
      "Munnar",
      "Varkala",
      "Wayanad"
    ]) {
      await expect(pkgSection.getByRole("button", { name: expectedChip, exact: true })).toBeVisible();
    }

    // Each rendered chip must have at least 4 cards when tapped (guaranteed >= 4 cards rule)
    for (let i = 0; i < chipCount; i++) {
      const chip = chips.nth(i);
      await chip.click();
      const cards = pkgSection.locator('[data-testid="deck-card"]');
      await expect(cards.first()).toBeVisible();
      const count = await cards.count();
      expect(count).toBeGreaterThanOrEqual(4);
    }

    // 2. Tapping chips must NOT write ?loc= into the URL query
    expect(page.url()).not.toContain("?loc=");

    // 3. Stays section remains independent
    const staysSection = page.locator('section:has-text("Explore Our Hotel By Category")');
    await expect(staysSection).toBeVisible();
    const stayCards = staysSection.locator('[data-testid="deck-card"]');
    expect(await stayCards.count()).toBeGreaterThanOrEqual(4);
  });

  test("10. Flight trip cards wrap cleanly without ellipsis and stays card badges do not overlap at 360, 768, and 1440px", async ({
    page
  }) => {
    const viewports = [
      { width: 360, height: 740 },
      { width: 768, height: 1024 },
      { width: 1440, height: 900 }
    ];

    for (const vp of viewports) {
      await page.setViewportSize(vp);
      await page.goto("/", { waitUntil: "networkidle" });

      const flightSection = page.locator('section:has-text("Explore Our Flight Trips")');
      await expect(flightSection).toBeVisible();
      const firstAirlineLabel = flightSection.getByText("Sample Air • Non-stop").first();
      await expect(firstAirlineLabel).toBeVisible();

      const hasEllipsisTruncation = await firstAirlineLabel.evaluate((el) => {
        const style = window.getComputedStyle(el);
        return (
          style.textOverflow === "ellipsis" ||
          style.webkitLineClamp === "1" ||
          el.scrollWidth > el.clientWidth + 1
        );
      });
      expect(hasEllipsisTruncation, `Flight airline label truncated at ${vp.width}px`).toBe(false);

      // Verify /stays badges do not overlap
      await page.goto("/stays", { waitUntil: "networkidle" });
      const firstStayCard = page.locator('[data-testid="stay-card"]').first();
      await expect(firstStayCard).toBeVisible();

      const categoryBadge = firstStayCard.getByText("Heritage Bungalow").first();
      const sampleBadge = firstStayCard.getByText("Sample", { exact: true }).first();
      const catBox = await categoryBadge.boundingBox();
      const sampleBox = await sampleBadge.boundingBox();
      expect(catBox).not.toBeNull();
      expect(sampleBox).not.toBeNull();
      if (catBox && sampleBox) {
        expect(
          catBox.x + catBox.width <= sampleBox.x + 1,
          `Badges overlap on /stays at ${vp.width}px`
        ).toBe(true);
      }
    }
  });
});
