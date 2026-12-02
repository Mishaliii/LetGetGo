import fs from "fs";
import path from "path";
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

async function signInViaForm(page: Page, email: string, password: string) {
  await page.goto("/login");
  await expect(page.getByRole("heading", { name: "Admin Sign In" })).toBeVisible();
  await page.getByLabel("Operational Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in to Admin" }).click();
}

async function assertNoHorizontalOverflow(page: Page, label: string) {
  const overflow = await page.evaluate(() => {
    return document.documentElement.scrollWidth > document.documentElement.clientWidth;
  });
  expect(overflow, `Expected zero horizontal overflow for ${label}`).toBe(false);
}

test.describe("Slice C12a: Admin Shell, Roles & Users Management", () => {
  const { url, serviceRoleKey } = loadAdminEnv();
  const isConfigured = Boolean(url && serviceRoleKey);

  let serviceClient: SupabaseClient<Database>;
  const stamp = Date.now();
  const password = "AdminE2E_123!Secure";

  const adminEmail = `e2e-c12a-admin-${stamp}@letgetgo-e2e.local`;
  const editorEmail = `e2e-c12a-editor-${stamp}@letgetgo-e2e.local`;
  const customerEmail = `e2e-c12a-customer-${stamp}@letgetgo-e2e.local`;
  const targetEmail = `e2e-c12a-target-${stamp}@letgetgo-e2e.local`;

  const createdUserIds: string[] = [];

  test.beforeAll(async () => {
    if (!isConfigured) {
      throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in apps/admin/.env.local");
    }

    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

    serviceClient = createSupabaseServiceClient({ url, serviceRoleKey });

    async function createRoleUser(
      email: string,
      role: Database["public"]["Tables"]["user_roles"]["Row"]["role"]
    ) {
      const { data, error } = await serviceClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true
      });
      if (error || !data.user) {
        throw new Error(`Failed creating E2E user ${email}: ${error?.message}`);
      }
      createdUserIds.push(data.user.id);
      const { error: roleErr } = await serviceClient
        .from("user_roles")
        .upsert({ user_id: data.user.id, role });
      if (roleErr) {
        throw new Error(`Failed assigning role ${role}: ${roleErr.message}`);
      }
    }

    await createRoleUser(adminEmail, "admin");
    await createRoleUser(editorEmail, "editor");
    await createRoleUser(customerEmail, "customer");
    await createRoleUser(targetEmail, "customer");
  });

  test.afterAll(async () => {
    if (!serviceClient || createdUserIds.length === 0) return;

    await serviceClient.from("admin_audit_logs").delete().in("target_user_id", createdUserIds);
    await serviceClient.from("admin_audit_logs").delete().in("actor_user_id", createdUserIds);
    await serviceClient.from("user_roles").delete().in("user_id", createdUserIds);
    await serviceClient.from("profiles").delete().in("user_id", createdUserIds);

    for (const id of createdUserIds) {
      await serviceClient.auth.admin.deleteUser(id);
    }
  });

  test("unauthenticated, normal user, editor, and admin flows with Users mutations, audit log, and responsive screenshots", async ({
    page
  }) => {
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

    // 1. Unauthenticated access redirects to /login
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/login/);

    // 2. Normal user sees "No access" and can sign out cleanly
    await signInViaForm(page, customerEmail, password);
    await expect(page).toHaveURL(/\/unauthorized/);
    await expect(page.getByRole("heading", { name: "No access" })).toBeVisible();
    await page.getByRole("button", { name: "Sign out and switch account" }).click();
    await expect(page).toHaveURL(/\/login/);

    // 3. Editor sees Dashboard without Users link and is blocked from /admin/users
    await signInViaForm(page, editorEmail, password);
    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Users" })).toHaveCount(0);
    await expect(page.getByTestId("metric-count-destinations")).toBeVisible();

    await page.goto("/admin/users");
    await expect(page).toHaveURL(/\/unauthorized/);
    await expect(page.getByRole("heading", { name: "No access" })).toBeVisible();

    await page.getByRole("button", { name: "Sign out and switch account" }).click();
    await expect(page).toHaveURL(/\/login/);

    // 4. Full Admin signs in, inspects Dashboard, Coming-Soon routes, and Users management
    await signInViaForm(page, adminEmail, password);
    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();

    // Real DB metric cards visible
    for (const key of ["users", "destinations", "packages", "stays", "routes", "bookings"]) {
      await expect(page.getByTestId(`metric-count-${key}`)).toBeVisible();
    }

    // Check 1440px, 768px, 360px Dashboard layout & screenshots
    await page.setViewportSize({ width: 1440, height: 900 });
    await assertNoHorizontalOverflow(page, "Dashboard 1440px");
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "admin-dashboard-1440px.png"), fullPage: true });

    await page.setViewportSize({ width: 768, height: 1024 });
    await assertNoHorizontalOverflow(page, "Dashboard 768px");
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "admin-dashboard-768px.png"), fullPage: true });

    await page.setViewportSize({ width: 360, height: 800 });
    await assertNoHorizontalOverflow(page, "Dashboard 360px");
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "admin-dashboard-360px.png"), fullPage: true });

    await page.setViewportSize({ width: 1440, height: 900 });

    // Keyboard accessibility check on sidebar link
    await page.getByRole("link", { name: "Destinations and places" }).focus();
    await expect(page.getByRole("link", { name: "Destinations and places" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/admin\/section\/destinations/);
    await expect(page.getByRole("heading", { name: "Coming in the next slice" })).toBeVisible();

    // Navigate to Users page
    await page.getByRole("link", { name: "Users" }).click();
    await expect(page).toHaveURL(/\/admin\/users/);
    await expect(page.getByRole("heading", { name: "Users" })).toBeVisible();

    // Search for target user
    await page.getByLabel("Search users by email, name, or role").fill(targetEmail);
    await page.getByRole("button", { name: "Search" }).click();
    await expect(page).toHaveURL(new RegExp(encodeURIComponent(targetEmail)));

    const targetRow = page.getByTestId(`user-row-${targetEmail}`);
    await expect(targetRow).toBeVisible();

    // Responsive screenshots of Users page across 1440px, 768px, 360px
    await page.setViewportSize({ width: 1440, height: 900 });
    await assertNoHorizontalOverflow(page, "Users 1440px");
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "admin-users-1440px.png"), fullPage: true });

    await page.setViewportSize({ width: 768, height: 1024 });
    await assertNoHorizontalOverflow(page, "Users 768px");
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "admin-users-768px.png"), fullPage: true });

    await page.setViewportSize({ width: 360, height: 800 });
    await assertNoHorizontalOverflow(page, "Users 360px");
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "admin-users-360px.png"), fullPage: true });

    await page.setViewportSize({ width: 1440, height: 900 });

    // Change role to editor -> verify status message and audit log
    await targetRow.locator("select").selectOption("editor");
    await targetRow.getByRole("button", { name: "Save role" }).click();
    await expect(page.getByRole("status")).toContainText("Updated role from customer to editor");
    await expect(page.getByText("customer -> editor").first()).toBeVisible();

    // Disable user -> confirm dialog with reason -> verify status + audit log
    await targetRow.getByRole("button", { name: "Disable user" }).click();
    await page.getByLabel("Reason (optional, recorded in audit log)").fill("E2E verification check");
    await page.getByRole("button", { name: "Confirm disable user" }).click();
    await expect(page.getByRole("status")).toContainText("User account disabled.");
    await expect(targetRow.getByText("Disabled")).toBeVisible();
    await expect(page.getByText("E2E verification check").first()).toBeVisible();

    // Re-enable user -> verify Active badge + audit log
    await targetRow.getByRole("button", { name: "Enable user" }).click();
    await expect(page.getByRole("status")).toContainText("User account enabled.");
    await expect(targetRow.getByText("Active")).toBeVisible();

    // Sign out clears session completely
    await page.getByRole("button", { name: "Sign Out" }).click();
    await expect(page).toHaveURL(/\/login/);
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/login/);

    expect(consoleErrors, `Unexpected browser console errors: ${consoleErrors.join(" | ")}`).toEqual([]);
    expect(pageErrors, `Unexpected uncaught page errors: ${pageErrors.join(" | ")}`).toEqual([]);
  });
});
