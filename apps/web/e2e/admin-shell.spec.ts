import fs from "fs";
import path from "path";
import { pathToFileURL } from "url";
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
          if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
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

const LEGACY_ADMIN_HTML = path.resolve(
  __dirname,
  "../../../legacy/letgetgoadmin/project.gtcsmartshop.com/admin/index.html"
);
const LEGACY_HOTEL_HTML = path.resolve(
  __dirname,
  "../../../legacy/letgetgoadmin/project.gtcsmartshop.com/admin/Hotel.html"
);
const LEGACY_SUPPLIER_HTML = path.resolve(
  __dirname,
  "../../../legacy/supplier/project.gtcsmartshop.com/supplier/index.html"
);

async function makeSideBySide(
  page: Page,
  legacyHtmlPath: string,
  liveScreenshotPath: string,
  outPath: string
) {
  if (!fs.existsSync(legacyHtmlPath) || !fs.existsSync(liveScreenshotPath)) return;
  const legacyPage = await page.context().newPage();
  await legacyPage.setViewportSize({ width: 1440, height: 900 });
  await legacyPage.goto(pathToFileURL(legacyHtmlPath).href);
  await legacyPage.waitForLoadState("load");
  const legacyBuf = await legacyPage.screenshot({ fullPage: false });
  await legacyPage.close();

  const liveBuf = fs.readFileSync(liveScreenshotPath);
  const panelWidth = 720;
  const panelHeight = 450;
  const [leftImg, rightImg] = await Promise.all([
    sharp(legacyBuf)
      .resize(panelWidth, panelHeight, { fit: "cover", position: "top" })
      .toBuffer(),
    sharp(liveBuf)
      .resize(panelWidth, panelHeight, { fit: "cover", position: "top" })
      .toBuffer()
  ]);

  await sharp({
    create: {
      width: panelWidth * 2 + 16,
      height: panelHeight,
      channels: 4,
      background: { r: 232, g: 237, b: 243, alpha: 1 }
    }
  })
    .composite([
      { input: leftImg, left: 0, top: 0 },
      { input: rightImg, left: panelWidth + 16, top: 0 }
    ])
    .png()
    .toFile(outPath);
}

function projectSlug(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

async function signInViaForm(page: Page, email: string, password: string) {
  await page.goto("/admin/login");
  await expect(page.getByRole("heading", { name: "Admin Sign In" })).toBeVisible();
  await page.getByLabel("Operational Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in to Admin" }).click();
}

async function openSidebarIfMobile(page: Page) {
  const openBtn = page.getByRole("button", { name: "Open navigation menu" });
  if (await openBtn.isVisible()) {
    await openBtn.click();
  }
}

function activeSidebar(page: Page) {
  return page.getByRole("dialog").or(page.locator("aside:visible")).first();
}

async function assertNoHorizontalOverflow(page: Page, label: string) {
  const overflow = await page.evaluate(() => {
    return document.documentElement.scrollWidth > document.documentElement.clientWidth;
  });
  expect(overflow, `Expected zero horizontal overflow for ${label}`).toBe(false);
}

test.describe("Slice D10: Legacy Admin & Supplier Shell, Roles, RLS & Responsive Flows", () => {
  const { url, serviceRoleKey } = loadAdminEnv();
  const isConfigured = Boolean(url && serviceRoleKey);

  let serviceClient: SupabaseClient<Database>;
  const password = "AdminE2E_123!Secure";

  let adminEmail = "";
  let editorEmail = "";
  let customerEmail = "";
  let targetEmail = "";
  let supplierAEmail = "";
  let supplierBEmail = "";

  let supplierAId = "";
  let supplierBId = "";
  let listingATitle = "";
  let listingBTitle = "";
  let listingAId = "";
  let listingBId = "";

  const createdUserIds: string[] = [];

  test.beforeAll(async () => {
    if (!isConfigured) {
      throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in apps/admin/.env.local");
    }

    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
    serviceClient = createSupabaseServiceClient({ url, serviceRoleKey });

    const runId = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    adminEmail = `e2e-d10-admin-${runId}@letgetgo-e2e.local`;
    editorEmail = `e2e-d10-editor-${runId}@letgetgo-e2e.local`;
    customerEmail = `e2e-d10-customer-${runId}@letgetgo-e2e.local`;
    targetEmail = `e2e-d10-target-${runId}@letgetgo-e2e.local`;
    supplierAEmail = `e2e-d10-supplier-a-${runId}@letgetgo-e2e.local`;
    supplierBEmail = `e2e-d10-supplier-b-${runId}@letgetgo-e2e.local`;
    listingATitle = `Munnar Tea Villa ${runId}`;
    listingBTitle = `Varkala Cliff House ${runId}`;

    async function createRoleUser(
      email: string,
      role: Database["public"]["Tables"]["user_roles"]["Row"]["role"]
    ): Promise<string> {
      const { data, error } = await serviceClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true
      });
      if (error || !data.user) {
        throw new Error(`Failed creating E2E user ${email}: ${error?.message}`);
      }
      createdUserIds.push(data.user.id);

      const { error: profileErr } = await serviceClient
        .from("profiles")
        .upsert({ user_id: data.user.id, display_name: email.split("@")[0] ?? "E2E User" });
      if (profileErr) {
        throw new Error(`Failed creating profile for ${email}: ${profileErr.message}`);
      }

      const { error: roleErr } = await serviceClient
        .from("user_roles")
        .upsert({ user_id: data.user.id, role });
      if (roleErr) {
        throw new Error(`Failed assigning role ${role}: ${roleErr.message}`);
      }

      return data.user.id;
    }

    await createRoleUser(adminEmail, "admin");
    await createRoleUser(editorEmail, "editor");
    await createRoleUser(customerEmail, "customer");
    await createRoleUser(targetEmail, "customer");
    supplierAId = await createRoleUser(supplierAEmail, "supplier");
    supplierBId = await createRoleUser(supplierBEmail, "supplier");

    const { data: rowsA, error: errA } = await serviceClient
      .from("supplier_listings")
      .insert({
        supplier_user_id: supplierAId,
        listing_type: "stay",
        title: listingATitle,
        status: "draft"
      })
      .select("id")
      .single();
    if (errA || !rowsA) {
      throw new Error(`Failed inserting supplier A listing: ${errA?.message}`);
    }
    listingAId = rowsA.id;

    const { data: rowsB, error: errB } = await serviceClient
      .from("supplier_listings")
      .insert({
        supplier_user_id: supplierBId,
        listing_type: "package",
        title: listingBTitle,
        status: "published"
      })
      .select("id")
      .single();
    if (errB || !rowsB) {
      throw new Error(`Failed inserting supplier B listing: ${errB?.message}`);
    }
    listingBId = rowsB.id;
  });

  test.afterAll(async () => {
    if (!serviceClient) return;

    if (listingAId || listingBId) {
      const ids = [listingAId, listingBId].filter(Boolean);
      if (ids.length > 0) {
        await serviceClient.from("supplier_listings").delete().in("id", ids);
      }
    }

    if (createdUserIds.length > 0) {
      await serviceClient.from("supplier_listings").delete().in("supplier_user_id", createdUserIds);
      await serviceClient.from("admin_audit_logs").delete().in("target_user_id", createdUserIds);
      await serviceClient.from("admin_audit_logs").delete().in("actor_user_id", createdUserIds);
      await serviceClient.from("user_roles").delete().in("user_id", createdUserIds);
      await serviceClient.from("profiles").delete().in("user_id", createdUserIds);

      for (const id of createdUserIds) {
        await serviceClient.auth.admin.deleteUser(id);
      }
    }
  });

  test("enforces role gates, legacy admin sidebar/dashboard/users flow, and responsive viewports", async ({
    page
  }, testInfo) => {
    test.setTimeout(120_000);
    const proj = projectSlug(testInfo.project.name);
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];

    page.on("console", (msg) => {
      if (msg.type() === "error") {
        consoleErrors.push(msg.text());
      }
    });
    page.on("pageerror", (err) => {
      pageErrors.push(err.message);
    });

    // 1. Unauthenticated /admin -> /admin/login, /supplier -> /supplier/login
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login/);
    await page.goto("/supplier");
    await expect(page).toHaveURL(/\/supplier\/login/);

    // 2. Normal user sees wrong-role message on /admin/login
    await signInViaForm(page, customerEmail, password);
    await expect(page.locator("p[role='alert']")).toContainText("does not have admin or editor access");

    // 3. Editor sees Hi Editor!, no Login Registration link, and wrong-role redirect from /admin/users & /supplier
    await signInViaForm(page, editorEmail, password);
    await expect(page).toHaveURL(/\/admin$/, { timeout: 15_000 });
    await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Hi Editor!" })).toBeVisible();
    await openSidebarIfMobile(page);
    await expect(activeSidebar(page).getByRole("link", { name: "Login Registration" })).toHaveCount(0);
    await expect(activeSidebar(page).getByRole("link", { name: "Destinations", exact: true })).toBeVisible();

    const closeBtnEditor = page.getByRole("button", { name: "Close navigation menu" });
    if (await closeBtnEditor.isVisible()) {
      await closeBtnEditor.click();
    }

    await expect(page.getByTestId("metric-count-destinations")).toBeVisible();

    await page.goto("/admin/users");
    await expect(page).toHaveURL(/\/admin\/login\?error=wrong_role/);
    await page.goto("/supplier");
    await expect(page).toHaveURL(/\/supplier\/login\?error=wrong_role/);
    await page.goto("/admin");
    await page.getByRole("button", { name: "Logout" }).click();
    await expect(page).toHaveURL(/\/admin\/login/);

    // 4. Full Admin signs in, checks legacy shell, collapsible groups, live counts, and screenshots
    await signInViaForm(page, adminEmail, password);
    await expect(page).toHaveURL(/\/admin$/, { timeout: 15_000 });
    await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Hi Admin!" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Management Tools" })).toBeVisible();

    // Top bar actions
    await expect(page.getByRole("link", { name: "View Website" })).toBeVisible();
    await page.getByRole("button", { name: "Account" }).click();
    await expect(page.getByRole("region", { name: "Signed-in account details" })).toContainText(adminEmail);
    await page.getByRole("button", { name: "Account" }).click();

    // All 5 real DB metric counts visible
    for (const key of [
      "destinations",
      "places",
      "photos-waiting",
      "reviews-waiting",
      "users"
    ]) {
      await expect(page.getByTestId(`metric-count-${key}`)).toBeVisible();
    }

    // Collapsible FLIGHTS group + zero "Coming soon" badges across legacy sidebar
    await openSidebarIfMobile(page);
    const sidebarAdmin = activeSidebar(page);
    await expect(sidebarAdmin.getByText("Coming soon")).toHaveCount(0);
    const flightsToggle = sidebarAdmin.getByRole("button", { name: "FLIGHTS" });
    await flightsToggle.click();
    await expect(sidebarAdmin.getByRole("link", { name: /Routes/ })).toBeVisible();
    await expect(sidebarAdmin.getByRole("link", { name: /Airports/ })).toBeVisible();
    await expect(sidebarAdmin.getByRole("link", { name: /Airlines/ })).toBeVisible();
    await expect(sidebarAdmin.getByRole("link", { name: "BOOKINGS" })).toBeVisible();

    const closeBtnAdmin = page.getByRole("button", { name: "Close navigation menu" });
    if (await closeBtnAdmin.isVisible()) {
      await closeBtnAdmin.click();
    }

    // Screenshots at 1440px, 768px, 360px
    await page.setViewportSize({ width: 1440, height: 900 });
    await assertNoHorizontalOverflow(page, `Admin Dashboard 1440px (${proj})`);
    const liveAdmin1440Path = path.join(SCREENSHOT_DIR, `d10-admin-dashboard-1440px-${proj}.png`);
    await page.screenshot({ path: liveAdmin1440Path, fullPage: true });

    // Generate side-by-side comparisons once on Desktop Chrome
    if (testInfo.project.name === "Desktop Chrome") {
      await makeSideBySide(
        page,
        LEGACY_ADMIN_HTML,
        liveAdmin1440Path,
        path.join(SCREENSHOT_DIR, "d14-admin-dashboard-side-by-side.png")
      );
    }

    await page.setViewportSize({ width: 768, height: 1024 });
    await assertNoHorizontalOverflow(page, `Admin Dashboard 768px (${proj})`);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `d10-admin-dashboard-768px-${proj}.png`),
      fullPage: true
    });

    await page.setViewportSize({ width: 360, height: 800 });
    await assertNoHorizontalOverflow(page, `Admin Dashboard 360px (${proj})`);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `d10-admin-dashboard-360px-${proj}.png`),
      fullPage: true
    });

    // Verify phone drawer opens cleanly at 360px
    await openSidebarIfMobile(page);
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `d10-admin-drawer-360px-${proj}.png`),
      fullPage: false
    });
    await page.getByRole("button", { name: "Close navigation menu" }).click();

    await page.setViewportSize(
      testInfo.project.name === "Desktop Chrome"
        ? { width: 1440, height: 900 }
        : { width: 393, height: 851 }
    );

    // Visit Hotels Management list page and capture Desktop side-by-side
    await openSidebarIfMobile(page);
    await activeSidebar(page).getByRole("button", { name: "HOTEL" }).click();
    await activeSidebar(page).getByRole("link", { name: "Hotels", exact: true }).click();
    await expect(page).toHaveURL(/\/admin\/hotels$/);
    await expect(page.getByRole("heading", { name: "Hotels Management" })).toBeVisible();
    if (testInfo.project.name === "Desktop Chrome") {
      const liveHotelsPath = path.join(SCREENSHOT_DIR, "d14-admin-hotels-1440px.png");
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.screenshot({ path: liveHotelsPath, fullPage: true });
      await makeSideBySide(
        page,
        LEGACY_HOTEL_HTML,
        liveHotelsPath,
        path.join(SCREENSHOT_DIR, "d14-admin-hotels-side-by-side.png")
      );
    }

    // Keyboard accessibility check on sidebar link under GENERAL -> Login Registration
    await openSidebarIfMobile(page);
    await activeSidebar(page).getByRole("button", { name: "GENERAL" }).click();
    const usersLink = activeSidebar(page).getByRole("link", { name: "Login Registration", exact: true });
    await usersLink.focus();
    await expect(usersLink).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/admin\/users/);
    await expect(page.getByRole("heading", { name: "Users" })).toBeVisible();

    // Responsive checks on /admin/users + desktop table mutations
    await page.setViewportSize({ width: 768, height: 1024 });
    await assertNoHorizontalOverflow(page, `Users 768px (${proj})`);
    await page.setViewportSize({ width: 360, height: 800 });
    await assertNoHorizontalOverflow(page, `Users 360px (${proj})`);
    await page.setViewportSize({ width: 1440, height: 900 });
    await assertNoHorizontalOverflow(page, `Users 1440px (${proj})`);

    // Search for target user and test role update + disable + re-enable
    await page.getByLabel("Search users by email, name, or role").fill(targetEmail);
    await page.getByRole("button", { name: "Search" }).click();
    await expect(page).toHaveURL(new RegExp(encodeURIComponent(targetEmail)), { timeout: 15_000 });

    const targetRow = page.getByTestId(`user-row-${targetEmail}`);
    await expect(targetRow).toBeVisible({ timeout: 15_000 });

    await targetRow.locator("select").selectOption("editor");
    await targetRow.getByRole("button", { name: "Save role" }).click();
    await expect(page.getByRole("status")).toContainText("Updated role from customer to editor");

    await targetRow.getByRole("button", { name: "Disable user" }).click();
    await page.getByLabel("Reason (optional, recorded in audit log)").fill("E2E verification check");
    await page.getByRole("button", { name: "Confirm disable user" }).click();
    await expect(page.getByRole("status")).toContainText("User account disabled.");

    await targetRow.getByRole("button", { name: "Enable user" }).click();
    await expect(page.getByRole("status")).toContainText("User account enabled.");

    // Logout clears session completely
    await page.getByRole("button", { name: "Logout" }).click();
    await expect(page).toHaveURL(/\/admin\/login/);
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login/);

    expect(consoleErrors, `Unexpected browser console errors: ${consoleErrors.join(" | ")}`).toEqual([]);
    expect(pageErrors, `Unexpected uncaught page errors: ${pageErrors.join(" | ")}`).toEqual([]);
  });

  test("supplier portal enforces RLS own-row isolation, blocks /admin, and supports responsive viewports", async ({
    page
  }, testInfo) => {
    const proj = projectSlug(testInfo.project.name);
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];

    page.on("console", (msg) => {
      if (msg.type() === "error") {
        consoleErrors.push(msg.text());
      }
    });
    page.on("pageerror", (err) => {
      pageErrors.push(err.message);
    });

    // 1. Supplier A signs in via /supplier/login -> routed to /supplier
    await page.goto("/supplier/login");
    await expect(page.getByRole("heading", { name: "Supplier Sign In" })).toBeVisible();
    if (testInfo.project.name === "Desktop Chrome") {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, "d14-supplier-login-1440px.png"),
        fullPage: false
      });
    }
    await page.getByLabel("Supplier Email").fill(supplierAEmail);
    await page.getByLabel("Password").fill(password);
    await page.getByRole("button", { name: "Sign in to Supplier Portal" }).click();
    await expect(page).toHaveURL(/\/supplier$/, { timeout: 15_000 });
    await expect(page.getByRole("heading", { name: "Hi Supplier!" })).toBeVisible();
    await expect(page.getByTestId("supplier-listing-count")).toHaveText("1");
    await expect(page.getByTestId("supplier-listings-section")).toContainText(listingATitle);
    await expect(page.getByTestId("supplier-listings-section")).not.toContainText(listingBTitle);

    // Supplier sidebar items have zero "Coming soon" placeholders and real links
    await openSidebarIfMobile(page);
    const sidebarSup = activeSidebar(page);
    await expect(sidebarSup.getByText("Coming soon")).toHaveCount(0);
    await expect(sidebarSup.getByRole("link", { name: "Manage Hotels" })).toBeVisible();
    await expect(sidebarSup.getByRole("link", { name: "BOOKINGS" })).toBeVisible();
    await expect(sidebarSup.getByRole("link", { name: "WIDGETS" })).toBeVisible();
    const closeSupMenu = page.getByRole("button", { name: "Close navigation menu" });
    if (await closeSupMenu.isVisible()) {
      await closeSupMenu.click();
    }

    // Supplier screenshots at 1440, 768, 360 + Desktop side-by-side
    await page.setViewportSize({ width: 1440, height: 900 });
    await assertNoHorizontalOverflow(page, `Supplier Dashboard 1440px (${proj})`);
    const liveSup1440Path = path.join(SCREENSHOT_DIR, `d10-supplier-dashboard-1440px-${proj}.png`);
    await page.screenshot({
      path: liveSup1440Path,
      fullPage: true
    });
    if (testInfo.project.name === "Desktop Chrome") {
      await makeSideBySide(
        page,
        LEGACY_SUPPLIER_HTML,
        liveSup1440Path,
        path.join(SCREENSHOT_DIR, "d14-supplier-dashboard-side-by-side.png")
      );
    }

    await page.setViewportSize({ width: 768, height: 1024 });
    await assertNoHorizontalOverflow(page, `Supplier Dashboard 768px (${proj})`);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `d10-supplier-dashboard-768px-${proj}.png`),
      fullPage: true
    });

    await page.setViewportSize({ width: 360, height: 800 });
    await assertNoHorizontalOverflow(page, `Supplier Dashboard 360px (${proj})`);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, `d10-supplier-dashboard-360px-${proj}.png`),
      fullPage: true
    });

    // Supplier cannot access /admin -> redirected to /admin/login?error=wrong_role
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login\?error=wrong_role/);
    await page.goto("/supplier");
    await page.getByRole("button", { name: "Logout" }).click();
    await expect(page).toHaveURL(/\/supplier\/login/);

    // 2. Supplier B signs in -> sees only Supplier B's row (RLS isolation)
    await page.getByLabel("Supplier Email").fill(supplierBEmail);
    await page.getByLabel("Password").fill(password);
    await page.getByRole("button", { name: "Sign in to Supplier Portal" }).click();
    await expect(page).toHaveURL(/\/supplier$/, { timeout: 15_000 });
    await expect(page.getByTestId("supplier-listing-count")).toHaveText("1");
    await expect(page.getByTestId("supplier-listings-section")).toContainText(listingBTitle);
    await expect(page.getByTestId("supplier-listings-section")).not.toContainText(listingATitle);

    await page.getByRole("button", { name: "Logout" }).click();
    await expect(page).toHaveURL(/\/supplier\/login/);

    expect(consoleErrors, `Unexpected browser console errors: ${consoleErrors.join(" | ")}`).toEqual([]);
    expect(pageErrors, `Unexpected uncaught page errors: ${pageErrors.join(" | ")}`).toEqual([]);
  });

  test("public sign-in links, /supplier/apply pending state, and admin Supplier Requests approval", async ({
    page
  }, testInfo) => {
    const proj = projectSlug(testInfo.project.name);
    const applicantEmail = `e2e-d15-apply-${Date.now()}-${Math.floor(Math.random() * 1000)}@letgetgo-e2e.local`;
    const applicantBusiness = `Munnar Cardamom Lodge ${Date.now()}`;

    try {
      // 1. Public /sign-in displays Admin, Supplier, and Become a supplier links (no public chat on admin/supplier)
      await page.goto("/sign-in");
      await expect(page.getByRole("link", { name: "Login as Admin" })).toHaveAttribute("href", "/admin/login");
      await expect(page.getByRole("link", { name: "Login as Supplier" })).toHaveAttribute("href", "/supplier/login");
      await expect(page.getByRole("link", { name: "Become a supplier" })).toHaveAttribute("href", "/supplier/apply");
      if (testInfo.project.name === "Desktop Chrome") {
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, `d15-public-signin-${proj}.png`),
          fullPage: true
        });
      }

      // 2. Submit /supplier/apply
      await page.getByRole("link", { name: "Become a supplier" }).click();
      await expect(page).toHaveURL(/\/supplier\/apply/);
      await page.getByLabel("Email").fill(applicantEmail);
      await page.getByLabel("Password").fill(password);
      await page.getByLabel("Business Name").fill(applicantBusiness);
      await page.getByLabel("Phone (E.164)").fill("+919876543210");
      await page.getByLabel("Business Type").selectOption("hotel");
      await page.getByLabel("Location").fill("Munnar, Kerala");
      await page.locator("#apply-consent").check();
      await page.getByRole("button", { name: "Submit Supplier Request" }).click();
      await expect(page.getByRole("status")).toContainText("Request sent. An admin will review it.");

      // 3. Pending applicant trying /supplier/login sees "Your request is pending."
      await page.goto("/supplier/login");
      await page.getByLabel("Supplier Email").fill(applicantEmail);
      await page.getByLabel("Password").fill(password);
      await page.getByRole("button", { name: "Sign in to Supplier Portal" }).click();
      await expect(page.locator("p[role='alert']")).toContainText("Your request is pending.");

      // 4. Admin opens Supplier Requests and approves the request
      await signInViaForm(page, adminEmail, password);
      await expect(page).toHaveURL(/\/admin$/, { timeout: 15_000 });
      if (testInfo.project.name === "Desktop Chrome") {
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, `d15-admin-dashboard-${proj}.png`),
          fullPage: true
        });
      }

      await openSidebarIfMobile(page);
      await activeSidebar(page).getByRole("button", { name: "GENERAL" }).click();
      await activeSidebar(page).getByRole("link", { name: "Supplier Requests" }).click();
      await expect(page).toHaveURL(/\/admin\/supplier-requests/);
      const appRow = page.locator("tr", { hasText: applicantBusiness });
      await expect(appRow).toBeVisible({ timeout: 10_000 });
      if (testInfo.project.name === "Desktop Chrome") {
        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, `d15-admin-supplier-requests-${proj}.png`),
          fullPage: true
        });
      }
      await appRow.getByRole("button", { name: "Approve" }).click();
      await expect(page.getByRole("status")).toContainText("Supplier request approved.");

      await page.getByRole("button", { name: "Logout" }).click();
      await expect(page).toHaveURL(/\/admin\/login/);

      // 5. Approved supplier logs in at /supplier/login -> lands on /supplier (zero public header/chat)
      await page.goto("/supplier/login");
      await page.getByLabel("Supplier Email").fill(applicantEmail);
      await page.getByLabel("Password").fill(password);
      await page.getByRole("button", { name: "Sign in to Supplier Portal" }).click();
      await expect(page).toHaveURL(/\/supplier$/, { timeout: 15_000 });
      await expect(page.getByRole("heading", { name: "Hi Supplier!" })).toBeVisible();
      await expect(page.getByRole("button", { name: /Open Kerala Assistant/i })).toHaveCount(0);
      if (testInfo.project.name === "Desktop Chrome") {
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, `d15-supplier-dashboard-${proj}.png`),
          fullPage: true
        });
      }
    } finally {
      if (serviceClient) {
        const { data: usersList } = await serviceClient.auth.admin.listUsers({ page: 1, perPage: 500 });
        const found = usersList?.users?.find((u) => u.email === applicantEmail);
        if (found) {
          await serviceClient.from("supplier_applications").delete().eq("user_id", found.id);
          await serviceClient.auth.admin.deleteUser(found.id);
        }
      }
    }
  });
});
