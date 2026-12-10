import fs from "fs";
import path from "path";
import sharp from "sharp";
import { test, expect, type Page } from "@playwright/test";
import { createSupabaseServiceClient, type SupabaseClient, type Database } from "@letgetgo/db";

function loadAdminEnv() {
  const possiblePaths = [
    path.resolve(process.cwd(), ".env.local"),
    path.resolve(__dirname, "../.env.local"),
    path.resolve(__dirname, "../../../.env.local")
  ];

  const env: Record<string, string> = { ...(process.env as Record<string, string>) };

  for (const envPath of possiblePaths) {
    if (fs.existsSync(envPath)) {
      const content = fs.readFileSync(envPath, "utf8");
      for (const line of content.split("\n")) {
        const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
        if (match && match[1]) {
          let val = match[2] || "";
          if (
            (val.startsWith('"') && val.endsWith('"')) ||
            (val.startsWith("'") && val.endsWith("'"))
          ) {
            val = val.slice(1, -1);
          }
          env[match[1]] = val.trim();
        }
      }
      break;
    }
  }

  return {
    url: env["NEXT_PUBLIC_SUPABASE_URL"] || "",
    serviceRoleKey: env["SUPABASE_SERVICE_ROLE_KEY"] || ""
  };
}

const SCREENSHOT_DIR = path.resolve(
  "C:/Users/muham/.gemini/antigravity/brain/cab4c9d5-6068-46eb-a1e2-cd38ef0eb1e8/screenshots"
);

async function clickSidebarLink(page: Page, name: string) {
  const openMenu = page.getByRole("button", { name: "Open navigation menu" });
  if (await openMenu.isVisible()) {
    await openMenu.click();
  }
  const link = page.getByRole("link", { name, exact: true });
  await expect(link).toBeVisible();
  await link.click();
}

async function signInViaForm(page: Page, email: string, password: string) {
  await page.goto("/admin/login");
  await expect(page.getByRole("heading", { name: "Admin Sign In" })).toBeVisible();
  await page.getByLabel("Operational Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in to Admin" }).click();
  await expect(page).toHaveURL(/\/admin$/, { timeout: 15_000 });
}

async function assertNoHorizontalOverflow(page: Page, label: string) {
  const overflow = await page.evaluate(() => {
    return document.documentElement.scrollWidth > document.documentElement.clientWidth;
  });
  expect(overflow, `Expected zero horizontal overflow for ${label}`).toBe(false);
}

async function captureResponsiveScreenshots(page: Page, prefix: string) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  for (const vp of [
    { width: 1440, height: 900, tag: "1440px" },
    { width: 768, height: 1024, tag: "768px" },
    { width: 360, height: 800, tag: "360px" }
  ]) {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await assertNoHorizontalOverflow(page, `${prefix} ${vp.tag}`);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `${prefix}-${vp.tag}.png`),
      fullPage: true
    });
  }
  await page.setViewportSize({ width: 1440, height: 900 });
}

test.describe("Slice C12b: Admin Destinations, Places, Photos & Reviews E2E", () => {
  const { url, serviceRoleKey } = loadAdminEnv();
  const isConfigured = Boolean(url && serviceRoleKey);

  let serviceClient: SupabaseClient<Database>;
  const stamp = Date.now();
  const password = "C12bAdminTest_123!Secure";

  const editorEmail = `e2e-c12b-editor-${stamp}@letgetgo-test.local`;
  const adminEmail = `e2e-c12b-admin-${stamp}@letgetgo-test.local`;
  const customerEmail = `e2e-c12b-traveller-${stamp}@letgetgo-test.local`;

  let editorId = "";
  let adminId = "";
  let customerId = "";
  let createdDestId = "";
  let createdPlaceId = "";
  let uploadedMediaPath = "";

  const destSlug = `e2e-cove-${stamp}`;
  const placeSlug = `e2e-toddy-${stamp}`;

  async function createUserWithRole(
    email: string,
    role: "admin" | "editor" | "customer"
  ): Promise<string> {
    const { data, error } = await serviceClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true
    });
    if (error || !data.user) {
      throw new Error(`Failed creating test user ${email}: ${error?.message}`);
    }
    const { error: roleErr } = await serviceClient
      .from("user_roles")
      .upsert({ user_id: data.user.id, role });
    if (roleErr) {
      throw new Error(`Failed assigning role ${role}: ${roleErr.message}`);
    }
    return data.user.id;
  }

  test.beforeAll(async () => {
    if (!isConfigured) return;
    serviceClient = createSupabaseServiceClient({ url, serviceRoleKey });
    editorId = await createUserWithRole(editorEmail, "editor");
    adminId = await createUserWithRole(adminEmail, "admin");
    customerId = await createUserWithRole(customerEmail, "customer");
  });

  test.afterAll(async () => {
    if (!isConfigured || !serviceClient) return;

    if (createdPlaceId) {
      await serviceClient.from("reviews").delete().eq("place_id", createdPlaceId);
      await serviceClient.from("place_media").delete().eq("place_id", createdPlaceId);
      await serviceClient.from("places").delete().eq("id", createdPlaceId);
    }
    if (createdDestId) {
      await serviceClient.from("place_media").delete().eq("destination_id", createdDestId);
      await serviceClient.from("destinations").delete().eq("id", createdDestId);
    }
    if (uploadedMediaPath) {
      await serviceClient.storage.from("place-media-pending").remove([uploadedMediaPath]);
      await serviceClient.storage.from("place-media").remove([uploadedMediaPath]);
    }

    const staffIds = [editorId, adminId, customerId].filter(Boolean);
    if (staffIds.length > 0) {
      await serviceClient.from("admin_audit_logs").delete().in("actor_user_id", staffIds);
    }
    for (const uid of staffIds) {
      await serviceClient.auth.admin.deleteUser(uid);
    }
  });

  test("covers editor content workflow, EXIF photo upload/publish, review moderation, audit logs, and admin-only takedown/delete", async ({
    page
  }) => {
    test.setTimeout(120_000);
    test.skip(!isConfigured, "Live Supabase env vars missing in apps/admin/.env.local");

    const consoleErrors: string[] = [];
    page.on("pageerror", (err) => consoleErrors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        consoleErrors.push(msg.text());
      }
    });

    // 1. Editor signs in & navigates to Destinations
    await signInViaForm(page, editorEmail, password);
    const openMenu = page.getByRole("button", { name: "Open navigation menu" });
    if (await openMenu.isVisible()) {
      await openMenu.click();
    }
    await expect(page.getByRole("link", { name: "Destinations", exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: "Photos", exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: "Reviews", exact: true })).toBeVisible();

    await page.getByRole("link", { name: "Destinations", exact: true }).click();
    await expect(page).toHaveURL(/\/admin\/destinations$/);

    // Editor cannot see Delete buttons
    await expect(page.getByRole("button", { name: /^Delete$/ })).toHaveCount(0);

    // Create a destination leaving optional description blank -> verifies honest empty note
    await page.getByRole("button", { name: "New destination" }).click();
    await page.getByLabel("Name (English) *").fill("E2E Kumarakom Point");
    await page.getByLabel("Malayalam name").fill("കുമരകം പോയിന്റ്");
    await page.getByLabel("Slug *").fill(destSlug);
    await page.getByLabel("Region / District *").fill("Kottayam");
    await page.getByLabel("Map latitude (optional)").fill("9.6175");
    await page.getByLabel("Map longitude (optional)").fill("76.4301");
    await page.getByRole("button", { name: "Create destination" }).click();

    await expect(page.getByRole("status")).toContainText(/created/i);

    const { data: destDb } = await serviceClient
      .from("destinations")
      .select("id")
      .eq("slug", destSlug)
      .single();
    expect(destDb?.id).toBeTruthy();
    createdDestId = destDb!.id;

    // Filter search to find created destination card cleanly
    await page.getByLabel("Search destinations").fill(destSlug);
    await page.getByRole("button", { name: "Search" }).click();
    const destCard = page.getByTestId(`destination-card-${destSlug}`);
    await expect(destCard).toBeVisible();
    await expect(destCard).toContainText("Details coming soon");

    // Edit & Publish
    await destCard.getByRole("button", { name: "Edit" }).click();
    await page.getByLabel("Short description (English)").fill("Quiet lakeside watchpoint.");
    await page.getByRole("button", { name: "Save destination" }).click();
    await expect(destCard).toContainText("Quiet lakeside watchpoint.");

    await destCard.getByRole("button", { name: "Publish" }).click();
    await expect(destCard).toContainText("Published");

    // Capture responsive screenshots of Destinations
    await captureResponsiveScreenshots(page, "c12b-destinations");

    // 2. Inline photo upload (JPEG with fake EXIF metadata -> server strips EXIF and uploads pending)
    await destCard.getByRole("button", { name: "Photo" }).click();
    const dirtyJpeg = await sharp({
      create: { width: 40, height: 30, channels: 3, background: { r: 20, g: 80, b: 140 } }
    })
      .jpeg()
      .withExif({ IFD0: { Make: "E2ECam", ImageDescription: "PrivateGPS" } })
      .toBuffer();

    const uploadForm = page.getByRole("form", {
      name: /Upload photo for E2E Kumarakom Point/i
    });
    await uploadForm.locator('input[type="file"]').setInputFiles({
      name: "jetty-test.jpg",
      mimeType: "image/jpeg",
      buffer: dirtyJpeg
    });
    await uploadForm.getByLabel("Alt text (required) *").fill("Wooden boat jetty in backwaters");
    await uploadForm.getByLabel("I own the rights to this photo or have a licence").check();
    await uploadForm.getByRole("button", { name: "Upload photo as pending" }).click();
    await expect(uploadForm.getByRole("status")).toContainText(/EXIF stripped/i, {
      timeout: 20_000
    });

    const { data: uploadedMediaRow } = await serviceClient
      .from("place_media")
      .select("id, storage_path, status, exif_stripped")
      .eq("destination_id", createdDestId)
      .single();
    expect(uploadedMediaRow?.status).toBe("pending");
    expect(uploadedMediaRow?.exif_stripped).toBe(true);
    uploadedMediaPath = uploadedMediaRow!.storage_path;

    // 3. Navigate to Places under destination
    await destCard.getByRole("link", { name: /Places/ }).click();
    await expect(page).toHaveURL(new RegExp(`/admin/destinations/${createdDestId}/places$`));

    await page.getByRole("button", { name: "New place" }).click();
    await page.getByLabel("Place type *").selectOption("food_spot");
    await page.getByLabel("Name (English) *").fill("E2E Backwater Toddy");
    await page.getByLabel("Slug *").fill(placeSlug);
    await page.getByLabel("Latitude *").fill("9.618");
    await page.getByLabel("Longitude *").fill("76.431");
    await page.getByLabel("Cuisine").fill("Kerala backwater cuisine");
    await page.getByLabel("Price band (shown as Editor estimate)").fill("INR 350 - 650");

    // Try opening hours WITHOUT verification date -> validation must reject
    await page.getByLabel("Opening hours (only if verified)").fill("11:30 - 21:30 IST");
    await page.getByRole("button", { name: "Create place" }).click();
    await expect(
      page.getByRole("alert").filter({ hasText: /verification date/i })
    ).toBeVisible();

    // Fill verification date and submit
    await page.getByLabel("Opening hours verification date").fill("2026-12-01");
    await page.getByRole("button", { name: "Create place" }).click();
    await expect(page.getByRole("status")).toContainText(/created/i, { timeout: 15_000 });

    const { data: placeDb } = await serviceClient
      .from("places")
      .select("id")
      .eq("slug", placeSlug)
      .single();
    expect(placeDb?.id).toBeTruthy();
    createdPlaceId = placeDb!.id;

    // Editor still sees no Delete buttons on places
    await expect(page.getByRole("button", { name: /^Delete$/ })).toHaveCount(0);
    await expect(page.getByTestId(`place-card-${placeSlug}`)).toContainText("Editor estimate");

    await captureResponsiveScreenshots(page, "c12b-places");

    // 4. Photos moderation queue as editor: verify pending -> Publish
    await clickSidebarLink(page, "Photos");
    await expect(page).toHaveURL(/\/admin\/photos/);
    await expect(page.getByRole("heading", { name: "Photos" })).toBeVisible();
    await captureResponsiveScreenshots(page, "c12b-photos");

    const photoCard = page.getByTestId(`photo-card-${uploadedMediaRow!.id}`);
    await expect(photoCard).toBeVisible();
    await expect(photoCard).toContainText("pending");
    await photoCard.getByRole("button", { name: "Publish" }).click();
    await expect(photoCard).toContainText("published", { timeout: 15_000 });

    // 5. Seed a customer review -> Editor moderates cleanly on /admin/reviews without editable text/rating
    const { data: revSeed, error: revSeedErr } = await serviceClient
      .from("reviews")
      .insert({
        place_id: createdPlaceId,
        user_id: customerId,
        rating: 5,
        title: "Fresh fish curry",
        body: "Served hot at lunch with printed menu prices.",
        visited_on: "2026-11-30",
        verified_visit: true,
        status: "pending"
      })
      .select("id")
      .single();
    expect(revSeedErr).toBeNull();

    await clickSidebarLink(page, "Reviews");
    await expect(page).toHaveURL(/\/admin\/reviews/);
    const reviewCard = page.getByTestId(`review-row-${revSeed!.id}`);
    await expect(reviewCard).toBeVisible();
    await expect(reviewCard).toContainText("Visited through LetGetGo");
    await captureResponsiveScreenshots(page, "c12b-reviews");

    // Reject with reason
    await reviewCard.getByRole("button", { name: "Reject" }).click();
    await page.getByLabel(/Reason for rejection/i).fill("Automated test verification reject");
    await page.getByRole("button", { name: "Confirm rejection" }).click();
    await expect(page.getByRole("status")).toContainText(/rejected/i, { timeout: 15_000 });

    await page.getByRole("tab", { name: /Rejected/i }).click();
    await expect(page.getByTestId(`review-row-${revSeed!.id}`)).toContainText(
      "Automated test verification reject"
    );

    // Check audit logs recorded editor actions
    const { data: logs } = await serviceClient
      .from("admin_audit_logs")
      .select("action")
      .eq("actor_user_id", editorId);
    const recordedActions = new Set((logs ?? []).map((l) => l.action));
    expect(recordedActions.has("destination_created")).toBe(true);
    expect(recordedActions.has("destination_updated")).toBe(true);
    expect(recordedActions.has("destination_published")).toBe(true);
    expect(recordedActions.has("media_uploaded")).toBe(true);
    expect(recordedActions.has("media_published")).toBe(true);
    expect(recordedActions.has("place_created")).toBe(true);
    expect(recordedActions.has("review_rejected")).toBe(true);

    // 6. Sign out and sign in as Full Admin -> Takedown photo + Delete test rows from UI
    await page.getByRole("button", { name: "Logout" }).click();
    await expect(page).toHaveURL(/\/admin\/login$/);
    await signInViaForm(page, adminEmail, password);

    await clickSidebarLink(page, "Photos");
    const adminPhotoCard = page.getByTestId(`photo-card-${uploadedMediaRow!.id}`);
    await expect(adminPhotoCard).toBeVisible();
    await adminPhotoCard.getByRole("button", { name: "Takedown" }).click();
    await page.getByLabel("Reason *").fill("Immediate E2E takedown check");
    await page.getByRole("button", { name: "Confirm" }).click();
    await expect(adminPhotoCard).toContainText("taken_down", { timeout: 15_000 });

    // Delete photo permanently (admin-only)
    await adminPhotoCard.getByRole("button", { name: "Delete" }).click();
    await adminPhotoCard.getByRole("button", { name: "Confirm delete" }).click();
    await expect(adminPhotoCard).toHaveCount(0, { timeout: 15_000 });

    // Delete destination cleanly (cascade deletes place + reviews, or delete review first)
    await clickSidebarLink(page, "Reviews");
    await page.getByRole("tab", { name: /Rejected/i }).click();
    const adminRevCard = page.getByTestId(`review-row-${revSeed!.id}`);
    await adminRevCard.getByRole("button", { name: /Delete review/i }).click();
    await page.getByRole("button", { name: "Delete review", exact: true }).click();
    await expect(adminRevCard).toHaveCount(0, { timeout: 15_000 });

    await page.goto(`/admin/destinations?q=${encodeURIComponent(destSlug)}`);
    const adminDestCard = page.getByTestId(`destination-card-${destSlug}`);
    await adminDestCard.getByRole("button", { name: "Delete" }).click();
    await adminDestCard.getByRole("button", { name: "Confirm delete" }).click();
    await expect(adminDestCard).toHaveCount(0, { timeout: 15_000 });

    expect(consoleErrors, `Unexpected browser console/page errors: ${consoleErrors.join("; ")}`).toEqual([]);
  });
});
