import fs from "fs";
import path from "path";
import { test, expect, type Page, type Locator } from "@playwright/test";

const SCREENSHOT_DIR = path.resolve(
  "C:/Users/muham/.gemini/antigravity/brain/cab4c9d5-6068-46eb-a1e2-cd38ef0eb1e8/screenshots"
);

function getKolkataTodayIso(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(new Date());
}

async function assertContainerImagesLoaded(
  container: Page | Locator,
  contextLabel: string
) {
  const imgs = container.locator("img");
  const count = await imgs.count();
  expect(count, `Expected <img> elements in ${contextLabel}`).toBeGreaterThan(0);

  for (let i = 0; i < count; i++) {
    const img = imgs.nth(i);
    await img.scrollIntoViewIfNeeded();
    await expect(img, `Image #${i} in ${contextLabel} not visible`).toBeVisible();
    await expect
      .poll(
        async () =>
          img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0),
        {
          timeout: 15000,
          message: `Image #${i} failed to load (naturalWidth === 0) in ${contextLabel}`
        }
      )
      .toBe(true);
  }
}

async function runStrictThrottledImageCheck(page: Page, baseOrigin?: string) {
  const trackedImageRequests: Array<{ url: string; status: number }> = [];
  const failedRequests: Array<{ url: string; errorText: string }> = [];
  let inFlightImages = 0;

  const isTrackedImage = (url: string) =>
    url.includes("/_next/image") || url.includes("/photos/");

  page.on("request", (req) => {
    if (isTrackedImage(req.url())) {
      inFlightImages += 1;
    }
  });
  page.on("response", (res) => {
    if (isTrackedImage(res.url())) {
      trackedImageRequests.push({ url: res.url(), status: res.status() });
    }
  });
  page.on("requestfinished", (req) => {
    if (isTrackedImage(req.url())) {
      inFlightImages = Math.max(0, inFlightImages - 1);
    }
  });
  page.on("requestfailed", (req) => {
    if (isTrackedImage(req.url())) {
      inFlightImages = Math.max(0, inFlightImages - 1);
      failedRequests.push({
        url: req.url(),
        errorText: req.failure()?.errorText || "unknown"
      });
    }
  });

  // Throttle network & disable browser HTTP cache via Chromium CDP when available
  // so every /_next/image fetch completes cleanly with a fresh 200 over Fast 3G.
  const cdp = await page.context().newCDPSession(page).catch(() => null);
  if (cdp) {
    await cdp.send("Network.enable");
    await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
    await cdp.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: 120,
      downloadThroughput: Math.floor((1.6 * 1024 * 1024) / 8), // Fast 3G (~1.6 Mbps)
      uploadThroughput: Math.floor((750 * 1024) / 8)
    });
  }

  const gotoTarget = (route: string) => (baseOrigin ? `${baseOrigin}${route}` : route);
  const waitForInFlightImages = async () => {
    await expect.poll(() => inFlightImages, { timeout: 25000 }).toBe(0);
  };

  try {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(gotoTarget("/"), { waitUntil: "domcontentloaded" });

    // Every tab of every home carousel
    const sectionTitles = [
      "Explore Our Packages from Thrillworth.com",
      "Explore Our Hotel By Category",
      "Explore Our Medical Packages"
    ];

    for (const title of sectionTitles) {
      const section = page.locator(`section:has(h2:text-is("${title}"))`);
      await expect(section).toBeVisible();
      const chips = section.locator('button[data-testid^="chip-"]');
      const chipCount = await chips.count();
      expect(chipCount).toBeGreaterThan(0);

      for (let i = 0; i < chipCount; i++) {
        const chip = chips.nth(i);
        const chipLabel = (await chip.innerText()).trim();
        await chip.click();
        const cards = section.locator('[data-testid="deck-card"]');
        const cardCount = await cards.count();
        expect(cardCount).toBeGreaterThan(0);
        for (let c = 0; c < cardCount; c++) {
          const cardLoc = cards.nth(c);
          if ((await cardLoc.locator("img").count()) > 0) {
            await assertContainerImagesLoaded(
              cardLoc,
              `${title} [${chipLabel}] card #${c}`
            );
          }
        }
        await waitForInFlightImages();
      }
    }

    // Home LandingCollage
    await assertContainerImagesLoaded(
      page.locator("section:has-text('Kumarakom Houseboat Journeys')"),
      "Home LandingCollage"
    );
    await waitForInFlightImages();

    // /packages
    await page.goto(gotoTarget("/packages"), { waitUntil: "domcontentloaded" });
    const pkgCards = page.locator('[data-testid="package-card"]');
    const pkgCount = await pkgCards.count();
    expect(pkgCount).toBeGreaterThanOrEqual(28);
    for (let i = 0; i < pkgCount; i++) {
      await assertContainerImagesLoaded(pkgCards.nth(i), `/packages card #${i}`);
    }
    await waitForInFlightImages();

    // /stays
    await page.goto(gotoTarget("/stays"), { waitUntil: "domcontentloaded" });
    const stayCards = page.locator('[data-testid="stay-card"]');
    const stayCount = await stayCards.count();
    expect(stayCount).toBeGreaterThanOrEqual(4);
    for (let i = 0; i < stayCount; i++) {
      await assertContainerImagesLoaded(stayCards.nth(i), `/stays card #${i}`);
    }
    const firstStayHref = await stayCards.first().locator("a[href^='/stays/']").first().getAttribute("href");
    await waitForInFlightImages();

    // /stays/[hotel] & /stays/[hotel]/photos
    if (firstStayHref) {
      const cleanStayPath = firstStayHref.split("?")[0]!;
      await page.goto(gotoTarget(cleanStayPath), { waitUntil: "domcontentloaded" });
      await assertContainerImagesLoaded(page.locator("main"), `${cleanStayPath} detail`);
      await waitForInFlightImages();

      await page.goto(gotoTarget(`${cleanStayPath}/photos`), { waitUntil: "domcontentloaded" });
      await assertContainerImagesLoaded(page.locator("main"), `${cleanStayPath}/photos`);
      await waitForInFlightImages();
    }

    // /flights ("Explore Kerala" section)
    await page.goto(gotoTarget("/flights"), { waitUntil: "domcontentloaded" });
    const exploreKeralaSection = page.locator("section:has(h2:has-text('Explore Kerala'))");
    await expect(exploreKeralaSection).toBeVisible();
    await assertContainerImagesLoaded(exploreKeralaSection, `/flights Explore Kerala`);
    await waitForInFlightImages();

    // /destinations
    await page.goto(gotoTarget("/destinations"), { waitUntil: "domcontentloaded" });
    await assertContainerImagesLoaded(page.locator("main"), `/destinations`);
    await waitForInFlightImages();

    // All 7 pilot /destinations/[slug] pages
    const pilotSlugs = [
      "kochi",
      "munnar",
      "alappuzha",
      "wayanad",
      "varkala",
      "kumarakom",
      "kovalam"
    ];
    for (const slug of pilotSlugs) {
      await page.goto(gotoTarget(`/destinations/${slug}`), {
        waitUntil: "domcontentloaded"
      });
      await assertContainerImagesLoaded(page.locator("main"), `/destinations/${slug}`);
      await waitForInFlightImages();
    }

    // Published place detail pages
    const placePaths = [
      "/destinations/munnar/places/eravikulam-national-park",
      "/destinations/munnar/places/mattupetty-dam-lake",
      "/destinations/munnar/places/saravana-bhavan-munnar"
    ];
    for (const placePath of placePaths) {
      await page.goto(gotoTarget(placePath), { waitUntil: "domcontentloaded" });
      await assertContainerImagesLoaded(page.locator("main"), placePath);
      await waitForInFlightImages();
    }

    // Wait for every tracked /_next/image response to finish cleanly
    await waitForInFlightImages();
    expect(failedRequests, `Image requests failed: ${JSON.stringify(failedRequests)}`).toEqual([]);
    const non200 = trackedImageRequests.filter((r) => r.status !== 200);
    expect(non200, `Non-200 image responses: ${JSON.stringify(non200)}`).toEqual([]);
    const oversized3840 = trackedImageRequests.filter((r) => r.url.includes("w=3840"));
    expect(oversized3840, `Unexpected 3840px image requests: ${JSON.stringify(oversized3840)}`).toEqual([]);
    expect(trackedImageRequests.length).toBeGreaterThan(0);
  } finally {
    if (cdp) {
      await cdp.send("Network.setCacheDisabled", { cacheDisabled: false }).catch(() => {});
      await cdp
        .send("Network.emulateNetworkConditions", {
          offline: false,
          latency: 0,
          downloadThroughput: -1,
          uploadThroughput: -1
        })
        .catch(() => {});
    }
  }
}

test.describe("Slice D6c / D9b: Photo Loading, Fare Calendar Dates & Plan Sample Labels", () => {
  test("D6c.1: Throttled network /_next/image 200 + naturalWidth > 0 across carousels, /packages, /stays, /stays/[hotel], /stays/[hotel]/photos, /flights, /destinations, and /destinations/[slug]", async ({
    page
  }) => {
    test.setTimeout(360000);
    await runStrictThrottledImageCheck(page);
  });

    const deployedPreviewUrl = process.env.DEPLOYED_PREVIEW_URL;
  if (deployedPreviewUrl) {
    test("D6c.1b: Deployed preview URL throttled /_next/image check", async ({ page }) => {
      test.setTimeout(120000);
      await runStrictThrottledImageCheck(
        page,
        deployedPreviewUrl.replace(/\/$/, "")
      );
    });
  }

  test("D13.1b: Clicking through every home carousel tab and destination gallery slide under throttled network loads all photos within 4s", async ({
    page
  }) => {
    test.setTimeout(120000);
    const cdp = await page.context().newCDPSession(page).catch(() => null);
    if (cdp) {
      await cdp.send("Network.enable");
      await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
      await cdp.send("Network.emulateNetworkConditions", {
        offline: false,
        latency: 80,
        downloadThroughput: Math.floor((4 * 1024 * 1024) / 8), // Throttled 4G
        uploadThroughput: Math.floor((1.5 * 1024 * 1024) / 8)
      });
    }

    try {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto("/", { waitUntil: "load" });

      const titles = [
        "Explore Our Packages from Thrillworth.com",
        "Explore Our Hotel By Category",
        "Explore Our Medical Packages"
      ];
      for (const title of titles) {
        const sec = page.locator(`section:has(h2:text-is("${title}"))`);
        await sec.scrollIntoViewIfNeeded();
        const chips = sec.locator('button[data-testid^="chip-"]');
        const chipCount = await chips.count();
        for (let i = 0; i < chipCount; i++) {
          await chips.nth(i).click();
          await expect
            .poll(
              async () =>
                sec.locator("img").evaluateAll((imgs) =>
                  imgs.length > 0 && imgs.every((el) => (el as HTMLImageElement).complete && (el as HTMLImageElement).naturalWidth > 0)
                ),
              { timeout: 4000, message: `Home tab #${i} in ${title} had image naturalWidth === 0 after 4s` }
            )
            .toBe(true);
        }
      }

      // Destination gallery slides 1..N on /destinations/munnar
      await page.goto("/destinations/munnar", { waitUntil: "load" });
      const gallery = page.getByTestId("destination-hero-gallery");
      await expect(gallery).toBeVisible();
      const dotsCount = await gallery.getByTestId("gallery-dots").locator("button").count();
      expect(dotsCount).toBeGreaterThanOrEqual(6);

      const nextBtn = gallery.getByTestId("gallery-next");
      for (let s = 0; s < dotsCount; s++) {
        await expect
          .poll(
            async () =>
              gallery.locator("img").first().evaluate(
                (el) => (el as HTMLImageElement).complete && (el as HTMLImageElement).naturalWidth > 0
              ),
            { timeout: 4000, message: `Gallery slide #${s + 1} had naturalWidth === 0 after 4s` }
          )
          .toBe(true);
        if (s < dotsCount - 1) {
          await nextBtn.click();
        }
      }
    } finally {
      if (cdp) {
        await cdp.send("Network.setCacheDisabled", { cacheDisabled: false }).catch(() => {});
        await cdp
          .send("Network.emulateNetworkConditions", {
            offline: false,
            latency: 0,
            downloadThroughput: -1,
            uploadThroughput: -1
          })
          .catch(() => {});
      }
    }
  });

  test("D6c.2: Fare calendar never shows a date before today (Asia/Kolkata) and renders 7 days from max(selected, today)", async ({
    page
  }) => {
    const todayIso = getKolkataTodayIso();

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/flights/results?from=DEL&to=COK&date=2025-01-01&pax=1&trip=oneway", {
      waitUntil: "domcontentloaded"
    });

    const calendar = page.locator('section[aria-label="Fare Calendar"]');
    await expect(calendar).toBeVisible();
    const pastWindowButtons = calendar.locator("button[data-date]");
    await expect(pastWindowButtons).toHaveCount(7);

    const renderedDatesPastInput = await pastWindowButtons.evaluateAll((els) =>
      els.map((el) => el.getAttribute("data-date") || "")
    );
    expect(renderedDatesPastInput[0]).toBe(todayIso);
    for (const d of renderedDatesPastInput) {
      expect(d >= todayIso, `Date ${d} precedes today ${todayIso}`).toBe(true);
    }

    // Future date starts window at selectedDate
    await page.goto("/flights/results?from=DEL&to=COK&date=2027-01-15&pax=1&trip=oneway", {
      waitUntil: "domcontentloaded"
    });
    const futureButtons = calendar.locator("button[data-date]");
    await expect(futureButtons).toHaveCount(7);
    const firstFuture = await futureButtons.first().getAttribute("data-date");
    expect(firstFuture).toBe("2027-01-15");
  });

  test("D6c.3: Results header and booking pages display readable 'Tue 8 Dec' dates instead of raw ISO dates", async ({
    page
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/flights/results?from=DEL&to=COK&date=2026-12-08&pax=1&trip=oneway", {
      waitUntil: "domcontentloaded"
    });

    const headerLine = page.locator("h1", { hasText: "DEL" });
    await expect(headerLine).toContainText("Tue 8 Dec");
    await expect(headerLine).not.toContainText("2026-12-08");

    await page.locator('[data-testid="flight-offer-book"]').first().click();
    await page.waitForURL(/\/flights\/.*\/book/, { timeout: 10000 });

    const ticketCard = page.locator('section[aria-label="Ticket Details"]');
    await expect(ticketCard).toBeVisible();
    await expect(ticketCard).toContainText("Tue 8 Dec");
    await expect(ticketCard).not.toContainText("2026-12-08");
  });

  test("D6c.4: /plan labels sample prices as Sample and never Editor estimate", async ({
    page
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/plan", { waitUntil: "domcontentloaded" });

    await expect(page.getByText(/Total Estimated Cost:/i)).toBeVisible();
    await expect(page.getByText("Sample").first()).toBeVisible();
    await expect(page.getByText(/Editor estimate/i)).toHaveCount(0);
  });

  test("D6c.5: Responsive 360px, 768px, and 1440px checks & screenshots for home, /packages, /stays, /flights/results, and /plan", async ({
    page
  }) => {
    test.setTimeout(120000);
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

    const targets = [
      ["home", "/"],
      ["packages", "/packages"],
      ["stays", "/stays"],
      ["flights-results", "/flights/results?from=DEL&to=COK&date=2026-12-08&pax=1"],
      ["plan", "/plan"]
    ] as const;

    for (const [label, url] of targets) {
      for (const vp of [
        { width: 360, height: 800 },
        { width: 768, height: 1024 },
        { width: 1440, height: 900 }
      ]) {
        await page.setViewportSize(vp);
        await page.goto(url, { waitUntil: "domcontentloaded" });
        await page.waitForTimeout(350);

        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > document.documentElement.clientWidth
        );
        expect(overflow, `Horizontal overflow on ${url} at ${vp.width}px`).toBe(false);

        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, `d6c-${label}-${vp.width}px.png`),
          fullPage: vp.width === 1440 && (label === "flights-results" || label === "plan")
        });
      }
    }
  });
});
