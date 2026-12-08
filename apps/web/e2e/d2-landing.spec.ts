import { test, expect } from "@playwright/test";

test.describe("Slice D2: Legacy Home Page, Voice Search, Nearby/Recently Viewed & Carousel Hygiene", () => {
  test("1. First screen: white hero, shared Logo, 'Where to?', round 'go', no tagline, no Popular in Kerala, no AI top pill", async ({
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

    // Search input and round go button
    await expect(page.getByPlaceholder("Where to?")).toBeVisible();
    await expect(page.getByRole("button", { name: "Go - submit search" })).toContainText("go");

    // Removed elements per D2 item 1
    await expect(page.getByRole("link", { name: "Create Trip with AI" })).toHaveCount(0);
    await expect(page.getByText("Plan Kerala trips and book fixed-price transfers in one place.")).toHaveCount(0);
    await expect(page.getByText("Popular in Kerala")).toHaveCount(0);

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
      "Explore Our Packages By Location",
      "Explore Our Hotel By Category",
      "Explore Our Car Services"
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
      expect(count).toBeGreaterThanOrEqual(4);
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

  test("6. Home responsive check at 360px, 768px, and 1440px with zero horizontal overflow", async ({
    page
  }) => {
    for (const vp of [
      { width: 360, height: 800 },
      { width: 768, height: 1024 },
      { width: 1440, height: 900 }
    ]) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/", { waitUntil: "networkidle" });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      expect(overflow, `Overflow at ${vp.width}px`).toBe(false);
    }
  });
});
