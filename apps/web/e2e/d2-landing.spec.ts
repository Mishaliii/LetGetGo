import fs from "fs";
import path from "path";
import { test, expect } from "@playwright/test";

const SCREENSHOT_DIR = path.resolve(
  "C:/Users/muham/.gemini/antigravity/brain/cab4c9d5-6068-46eb-a1e2-cd38ef0eb1e8/screenshots"
);

test.describe("Slice D2 / D2c: Legacy Home Page, Top Corner Pill, Tab Stability & Skeleton", () => {
  test("1. First screen: white hero, shared Logo, top corner 'Create Trip with AI' + INR/EN/Login, 'Where to?', round 'go'", async ({
    page
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error" && !msg.text().includes("favicon.ico")) {
        consoleErrors.push(msg.text());
      }
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "networkidle" });

    // Shared Logo loaded cleanly
    const heroLogo = page.locator('section[aria-label="Home search"] img[src="/images/logo.png"]');
    await expect(heroLogo).toBeVisible();
    expect(await heroLogo.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);

    // Search input and go SVG image button across widths
    await expect(page.getByPlaceholder("Where to?")).toBeVisible();
    for (const width of [360, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const searchBtn = page.getByRole("button", { name: "Search", exact: true });
      await expect(searchBtn).toBeVisible();
      const goImg = searchBtn.locator('img[src="/brand/go-button.svg"]');
      await expect(goImg).toBeVisible();
      expect(await goImg.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
    }
    await page.setViewportSize({ width: 1440, height: 900 });

    // Removed elements per D2 item 1
    await expect(page.getByText("Plan Kerala trips and book fixed-price transfers in one place.")).toHaveCount(0);
    await expect(page.getByText("Popular in Kerala")).toHaveCount(0);

    // D2c item 1: Create Trip with AI pill on the left; INR, EN, Login on the right without overlap across widths
    for (const width of [360, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const topPill = page.getByRole("link", { name: "Create Trip with AI" }).first();
      await expect(topPill).toBeVisible();
      await expect(topPill).toHaveAttribute("href", "/plan");

      const inr = page.getByText("INR", { exact: true }).first();
      const en = page.getByText("EN", { exact: true }).first();
      const login = page.getByRole("link", { name: "Login", exact: true }).first();
      await expect(inr).toBeVisible();
      await expect(en).toBeVisible();
      await expect(login).toBeVisible();

      const pillBox = await topPill.boundingBox();
      const inrBox = await inr.boundingBox();
      const enBox = await en.boundingBox();
      const loginBox = await login.boundingBox();
      expect(pillBox).not.toBeNull();
      expect(inrBox).not.toBeNull();
      expect(enBox).not.toBeNull();
      expect(loginBox).not.toBeNull();
      expect(pillBox!.x + pillBox!.width, `Pill overlaps INR at ${width}px`).toBeLessThanOrEqual(inrBox!.x);
      expect(inrBox!.x + inrBox!.width).toBeLessThanOrEqual(enBox!.x);
      expect(enBox!.x + enBox!.width).toBeLessThanOrEqual(loginBox!.x);
      expect(loginBox!.x + loginBox!.width, `Login overflows viewport at ${width}px`).toBeLessThanOrEqual(width);
    }

    // Fixed grammar & removed unprovable claims
    await expect(page.getByText("Experience Flights and Hotel Booking with")).toBeVisible();
    await expect(page.getByText(/instant ops verification/i)).toHaveCount(0);
    await expect(page.getByText(/24\/7 hot water/i)).toHaveCount(0);
    await expect(page.getByText(/within 400m/i)).toHaveCount(0);

    expect(consoleErrors).toEqual([]);
  });

  test("2. Voice search hides mic when unsupported", async ({ page }) => {
    await page.addInitScript(() => {
      delete (window as unknown as Record<string, unknown>).SpeechRecognition;
      delete (window as unknown as Record<string, unknown>).webkitSpeechRecognition;
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "networkidle" });

    await expect(page.getByRole("button", { name: "Voice search", exact: true })).toHaveCount(0);
  });

  test("3. Voice search covers idle, EN/ML language switch, listening, no-speech, denied, and transcript submission", async ({
    page
  }) => {
    await page.addInitScript(() => {
      const w = window as unknown as {
        SpeechRecognition?: unknown;
        __nextSpeechMode?: string;
        __lastLang?: string;
      };
      w.__nextSpeechMode = "no-speech";

      class MockSpeechRecognition {
        lang = "en-IN";
        interimResults = false;
        maxAlternatives = 1;
        continuous = false;
        onstart: (() => void) | null = null;
        onresult: ((e: unknown) => void) | null = null;
        onerror: ((e: { error: string }) => void) | null = null;
        onend: (() => void) | null = null;

        start() {
          w.__lastLang = this.lang;
          this.onstart?.();
          const mode = w.__nextSpeechMode || "no-speech";
          if (mode === "hold-listening") {
            return;
          }
          setTimeout(() => {
            if (mode === "no-speech") {
              this.onerror?.({ error: "no-speech" });
              this.onend?.();
            } else if (mode === "denied") {
              this.onerror?.({ error: "not-allowed" });
              this.onend?.();
            } else if (mode === "transcript") {
              this.onresult?.({
                results: [[{ transcript: "Taxi from Kochi to Munnar" }]]
              });
              this.onend?.();
            }
          }, 80);
        }
        stop() {
          this.onend?.();
        }
        abort() {}
      }

      w.SpeechRecognition = MockSpeechRecognition;
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "networkidle" });

    const micBtn = page.getByRole("button", { name: "Voice search", exact: true });
    await expect(micBtn).toBeVisible();
    await expect(micBtn).toHaveAttribute("data-voice-state", "idle");

    // Language switch English <-> Malayalam
    const langBtn = page.getByRole("button", { name: /Voice search language/i });
    await expect(langBtn).toContainText("EN");
    await langBtn.click();
    await expect(langBtn).toContainText("ML");

    // Listening state visible indicator
    await page.evaluate(() => {
      (window as unknown as { __nextSpeechMode?: string }).__nextSpeechMode = "hold-listening";
    });
    await micBtn.click();
    await expect(micBtn).toHaveAttribute("data-voice-state", "listening");
    await expect(page.getByTestId("voice-status")).toContainText("Listening (Malayalam");
    const usedLang = await page.evaluate(() => (window as unknown as { __lastLang?: string }).__lastLang);
    expect(usedLang).toBe("ml-IN");

    // Stop listening cleanly
    await micBtn.click();

    // No speech heard state
    await page.evaluate(() => {
      (window as unknown as { __nextSpeechMode?: string }).__nextSpeechMode = "no-speech";
    });
    await micBtn.click();
    await expect(page.getByTestId("voice-status")).toContainText("No speech heard");

    // Permission denied state
    await page.evaluate(() => {
      (window as unknown as { __nextSpeechMode?: string }).__nextSpeechMode = "denied";
    });
    await micBtn.click();
    await expect(page.getByTestId("voice-status")).toContainText("Microphone permission denied");

    // Spoken transcript routes through search handler to /transfers
    await langBtn.click(); // switch back to EN
    await page.evaluate(() => {
      (window as unknown as { __nextSpeechMode?: string }).__nextSpeechMode = "transcript";
    });
    await micBtn.click();
    await page.waitForURL(/\/transfers/, { timeout: 10000 });
    expect(page.url()).toContain("/transfers");
  });

  test("4. Nearby shows nothing & no error when permission refused; Recently viewed hides when empty and populates from visited pages", async ({
    page
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });

    // Refuse geolocation in browser
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "geolocation", {
        value: {
          getCurrentPosition: (_ok: unknown, err: (e: { code: number; message: string }) => void) => {
            err({ code: 1, message: "Permission denied" });
          }
        },
        configurable: true
      });
    });

    await page.goto("/", { waitUntil: "networkidle" });

    // Recently viewed hidden when localStorage empty
    await expect(page.getByTestId("recently-viewed-section")).toHaveCount(0);

    // Click Nearby with permission refused -> nothing shown and no error
    await page.getByRole("button", { name: "Nearby" }).click();
    await expect(page.getByTestId("nearby-results")).toHaveCount(0);
    await expect(page.getByTestId("nearby-recent-panel").getByRole("alert")).toHaveCount(0);

    // Visit a real destination page so localStorage records browser history
    await page.goto("/destinations/munnar", { waitUntil: "networkidle" });
    await page.goto("/", { waitUntil: "networkidle" });

    const recentSection = page.getByTestId("recently-viewed-section");
    await expect(recentSection).toBeVisible();
    await expect(recentSection).toContainText("Munnar");
    // Ensure fixed legacy hotel names never appear
    await expect(recentSection).not.toContainText("Ritz-Carlton");
  });

  test("5. Carousel rows have working Prev/Next arrows, non-empty images, and zero duplicate photos inside any visible row", async ({
    page
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "networkidle" });

    const sectionTitles = [
      "Explore Our Packages from Thrillworth.com",
      "Explore Our Hotel By Category",
      "Explore Our Medical Packages"
    ];

    for (const title of sectionTitles) {
      const section = page.locator(`section:has(h2:text-is("${title}"))`);
      await expect(section).toBeVisible();

      // Arrows appear ONLY when row overflows horizontally
      const rail = section.getByTestId("carousel-rail");
      const canScroll = await rail.evaluate((el) => el.scrollWidth - el.clientWidth > 2);
      const nextBtn = section.getByRole("button", { name: `Next items in ${title}` });
      const prevBtn = section.getByRole("button", { name: `Previous items in ${title}` });
      if (canScroll) {
        await expect(nextBtn).toBeVisible();
        await expect(prevBtn).toBeVisible();
        await expect(prevBtn).toBeDisabled();
      } else {
        await expect(nextBtn).toHaveCount(0);
        await expect(prevBtn).toHaveCount(0);
      }

      // Verify images inside row have no duplicates and loaded cleanly
      const imgs = section.locator('[data-testid="deck-card"] img');
      const count = await imgs.count();
      expect(count).toBeGreaterThanOrEqual(title === "Explore Our Medical Packages" ? 1 : 4);
      const srcs: string[] = [];
      for (let i = 0; i < count; i++) {
        const src = (await imgs.nth(i).getAttribute("src")) || "";
        srcs.push(src);
        const ok = await imgs.nth(i).evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0);
        expect(ok, `Broken image in ${title}: ${src}`).toBe(true);
      }
      expect(new Set(srcs).size, `Repeated photo in row ${title}`).toBe(srcs.length);

      // Click every chip inside the section and check uniqueness too
      const chips = section.locator('button[data-testid^="chip-"]');
      const chipCount = await chips.count();
      for (let c = 0; c < chipCount; c++) {
        await chips.nth(c).click();
        const chipImgs = section.locator('[data-testid="deck-card"] img');
        const chipImgCount = await chipImgs.count();
        const chipSrcs: string[] = [];
        for (let k = 0; k < chipImgCount; k++) {
          chipSrcs.push((await chipImgs.nth(k).getAttribute("src")) || "");
        }
        expect(new Set(chipSrcs).size, `Repeated photo on chip ${c} of ${title}`).toBe(chipSrcs.length);
      }
    }

    // Verify Next/Prev triggers horizontal scroll on Hotel Honeymoon (5 cards)
    const hotelsSection = page.locator('section:has(h2:text-is("Explore Our Hotel By Category"))');
    await hotelsSection.getByTestId("chip-honeymoon").click();
    const rail = hotelsSection.getByTestId("carousel-rail");
    const beforeScroll = await rail.evaluate((el) => el.scrollLeft);
    await hotelsSection.getByRole("button", { name: "Next items in Explore Our Hotel By Category" }).click();
    await page.waitForTimeout(450);
    const afterScroll = await rail.evaluate((el) => el.scrollLeft);
    expect(afterScroll).toBeGreaterThan(beforeScroll);
  });

  test("6. Home responsive check and full-load screenshots at 360px, 768px, and 1440px with zero horizontal overflow", async ({
    page
  }, testInfo) => {
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
    const browserTag = testInfo.project.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

    for (const vp of [
      { width: 360, height: 800 },
      { width: 768, height: 1024 },
      { width: 1440, height: 900 }
    ]) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/", { waitUntil: "networkidle" });
      await expect
        .poll(
          () =>
            page.evaluate(() => {
              const vh = window.innerHeight;
              const imgs = (Array.from(document.querySelectorAll("img")) as HTMLImageElement[]).filter(
                (img) => {
                  const r = img.getBoundingClientRect();
                  return r.width > 0 && r.height > 0 && r.top < vh + 100;
                }
              );
              return imgs.length > 0 && imgs.every((img) => img.complete && img.naturalWidth > 0);
            }),
          { timeout: 15000 }
        )
        .toBe(true);

      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      expect(overflow, `Overflow at ${vp.width}px`).toBe(false);

      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, `d2c-home-${vp.width}px-${browserTag}.png`),
        fullPage: false
      });
    }
  });

  test("7. D2c: Hotel category tabs keep section and tab group left edge fixed across Honeymoon, Group, and Pilgrim", async ({
    page
  }) => {
    for (const width of [360, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/", { waitUntil: "networkidle" });

      const section = page.locator('section:has(h2:text-is("Explore Our Hotel By Category"))');
      await expect(section).toBeVisible();

      const measureEdges = async () =>
        section.evaluate((el) => {
          const secRect = el.getBoundingClientRect();
          const containerRect = el.querySelector(".max-w-7xl")!.getBoundingClientRect();
          const h2Rect = el.querySelector("h2")!.getBoundingClientRect();
          const chipsWrapRect = el
            .querySelector('button[data-testid^="chip-"]')!
            .parentElement!.getBoundingClientRect();
          const viewMoreRect = el.querySelector("a")!.getBoundingClientRect();
          const railRect = el.querySelector('[data-testid="carousel-rail"]')!.getBoundingClientRect();
          return {
            secLeft: secRect.left,
            containerLeft: containerRect.left,
            h2Left: h2Rect.left,
            chipsLeft: chipsWrapRect.left,
            viewMoreLeft: viewMoreRect.left,
            railLeft: railRect.left
          };
        });

      const baseline = await measureEdges();

      for (const chipId of ["chip-group", "chip-pilgrim", "chip-honeymoon"]) {
        await section.getByTestId(chipId).click();
        await page.waitForTimeout(150);
        const after = await measureEdges();
        expect(after.secLeft, `Section left shifted after ${chipId} at ${width}px`).toBe(baseline.secLeft);
        expect(after.containerLeft, `Container left shifted after ${chipId} at ${width}px`).toBe(
          baseline.containerLeft
        );
        expect(after.h2Left, `Heading left shifted after ${chipId} at ${width}px`).toBe(baseline.h2Left);
        expect(after.chipsLeft, `Chips group left shifted after ${chipId} at ${width}px`).toBe(
          baseline.chipsLeft
        );
        expect(after.viewMoreLeft, `View more left shifted after ${chipId} at ${width}px`).toBe(
          baseline.viewMoreLeft
        );
        expect(after.railLeft, `Rail left shifted after ${chipId} at ${width}px`).toBe(baseline.railLeft);
      }
    }
  });

  test("8. D2c: Switching carousel tabs renders a darker loading skeleton than --color-ground before photos finish loading", async ({
    page
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "networkidle" });

    // Hold new image requests cleanly so the loading skeleton is captured deterministically
    const releaseHold: Array<() => void> = [];
    await page.route(
      (url) => url.pathname.startsWith("/_next/image") || url.pathname.startsWith("/photos/"),
      async (route) => {
        await new Promise<void>((resolve) => {
          releaseHold.push(resolve);
        });
        await route.continue();
      }
    );

    const hotelsSection = page.locator('section:has(h2:text-is("Explore Our Hotel By Category"))');
    await hotelsSection.getByTestId("chip-group").click();

    const skeleton = hotelsSection.getByTestId("photo-skeleton").first();
    await expect(skeleton).toBeVisible({ timeout: 5000 });

    const skelBg = await skeleton.evaluate((el) => getComputedStyle(el).backgroundColor);
    const groundBg = await page.evaluate(() => {
      const rootStyles = getComputedStyle(document.documentElement);
      const probe = document.createElement("div");
      probe.style.backgroundColor = rootStyles.getPropertyValue("--color-ground").trim();
      document.body.appendChild(probe);
      const bg = getComputedStyle(probe).backgroundColor;
      document.body.removeChild(probe);
      return bg;
    });
    const colors = { skelBg, groundBg };

    const parseRgbLum = (rgb: string) => {
      const m = rgb.match(/\d+/g)?.map(Number) || [255, 255, 255];
      return 0.2126 * (m[0] || 0) + 0.7152 * (m[1] || 0) + 0.0722 * (m[2] || 0);
    };
    expect(parseRgbLum(colors.skelBg), `Skeleton (${colors.skelBg}) must be darker than ground (${colors.groundBg})`).toBeLessThan(
      parseRgbLum(colors.groundBg)
    );

    // Release intercepted image requests & verify loaded photos unmount the skeleton
    await page.unrouteAll({ behavior: "ignoreErrors" });
    while (releaseHold.length > 0) {
      releaseHold.pop()?.();
    }
    await expect(hotelsSection.getByTestId("photo-skeleton")).toHaveCount(0, { timeout: 10000 });
  });

  test("9. D13: Packages header aligns chips vertically with heading at 360, 768, and 1440 px matching Hotel header", async ({
    page
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });

    const pkgSection = page.locator('section:has(h2:text-is("Explore Our Packages from Thrillworth.com"))');
    const hotelSection = page.locator('section:has(h2:text-is("Explore Our Hotel By Category"))');

    for (const width of [360, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await expect(pkgSection).toBeVisible();

      const pkgH2 = pkgSection.locator("h2");
      const pkgChips = pkgSection.getByTestId("section-chips");
      const hotelH2 = hotelSection.locator("h2");
      const hotelChips = hotelSection.getByTestId("section-chips");

      const pkgH2Box = await pkgH2.boundingBox();
      const pkgChipsBox = await pkgChips.boundingBox();
      const hotelH2Box = await hotelH2.boundingBox();
      const hotelChipsBox = await hotelChips.boundingBox();

      expect(pkgH2Box && pkgChipsBox && hotelH2Box && hotelChipsBox).toBeTruthy();

      const pkgChipCenters = await pkgChips.locator("button").evaluateAll((els) =>
        els.map((el) => {
          const r = el.getBoundingClientRect();
          return r.top + r.height / 2;
        })
      );
      const maxChipSpread = Math.max(...pkgChipCenters) - Math.min(...pkgChipCenters);
      expect(maxChipSpread, `Packages chips wrapped onto multiple rows at ${width}px`).toBeLessThanOrEqual(2);

      if (width >= 768) {
        const pkgH2Center = pkgH2Box!.y + pkgH2Box!.height / 2;
        const pkgChipsCenter = pkgChipsBox!.y + pkgChipsBox!.height / 2;
        const hotelH2Center = hotelH2Box!.y + hotelH2Box!.height / 2;
        const hotelChipsCenter = hotelChipsBox!.y + hotelChipsBox!.height / 2;

        expect(
          Math.abs(pkgH2Center - pkgChipsCenter),
          `Packages h2 & chips not vertically centered at ${width}px`
        ).toBeLessThanOrEqual(6);
        expect(
          Math.abs(hotelH2Center - hotelChipsCenter),
          `Hotel h2 & chips not vertically centered at ${width}px`
        ).toBeLessThanOrEqual(6);
      } else {
        // At 360px stacked mobile, chips and View more remain vertically centered in the same row matching Hotel
        const viewMoreBox = await pkgSection.getByRole("link", { name: /View more/i }).boundingBox();
        expect(viewMoreBox).not.toBeNull();
        const pkgChipsCenter = pkgChipsBox!.y + pkgChipsBox!.height / 2;
        const viewMoreCenter = viewMoreBox!.y + viewMoreBox!.height / 2;
        expect(Math.abs(pkgChipsCenter - viewMoreCenter)).toBeLessThanOrEqual(6);
      }
    }
  });

  test("10. D13: Medical Packages section has Health Checkup, Ayurveda, Wellness Stay tabs, 4 Sample cards each, INR prices, and Enquire WhatsApp links", async ({
    page
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "networkidle" });

    const medicalSection = page.locator('section:has(h2:text-is("Explore Our Medical Packages"))');
    await expect(medicalSection).toBeVisible();

    for (const tab of ["Health Checkup", "Ayurveda", "Wellness Stay"]) {
      const chip = medicalSection.getByTestId(`chip-${tab.toLowerCase()}`);
      await expect(chip).toBeVisible();
      await chip.click();

      const cards = medicalSection.getByTestId("deck-card");
      await expect(cards).toHaveCount(4);

      for (let i = 0; i < 4; i++) {
        const card = cards.nth(i);
        await expect(card).toContainText("Sample");
        await expect(card).toContainText("₹");
        const enquireLink = card.getByRole("link", { name: "Enquire" });
        await expect(enquireLink).toBeVisible();
        const href = (await enquireLink.getAttribute("href")) || "";
        expect(href).toContain("https://wa.me/");
      }
      // Cards 2-4 use neutral labelled placeholder (no reused hotel/destination photos)
      await expect(cards.nth(1)).toContainText("Photo coming soon");
    }
  });

  test("11. D14: Collage renders clickable Explore letgethome.com pill buttons and sign-in clears on signedOut=1", async ({
    page
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "networkidle" });

    const collageLinks = page.getByRole("link", { name: "Explore letgethome.com" });
    await expect(collageLinks.first()).toBeVisible();
    expect(await collageLinks.count()).toBeGreaterThanOrEqual(3);
    const href = (await collageLinks.first().getAttribute("href")) || "";
    expect(href).toMatch(/^https?:\/\//);

    await page.goto("/sign-in?signedOut=1", { waitUntil: "domcontentloaded" });
    await expect(page.locator("#signin-email")).toHaveValue("");
    await expect(page.locator("#signin-password")).toHaveValue("");
    await expect(page.locator("#signin-email")).toHaveAttribute("autocomplete", "email");
    await expect(page.locator("#signin-password")).toHaveAttribute("autocomplete", "current-password");
  });
});
