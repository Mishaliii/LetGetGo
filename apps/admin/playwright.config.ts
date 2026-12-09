import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: "list",
  timeout: 60000,
  use: {
    baseURL: process.env.ADMIN_PLAYWRIGHT_BASE_URL || "http://localhost:3001",
    channel: "chrome",
    trace: "on-first-retry"
  },
  projects: [
    {
      name: "Desktop Chrome",
      use: {
        ...devices["Desktop Chrome"],
        channel: "chrome",
        viewport: { width: 1440, height: 900 }
      }
    },
    {
      name: "Mobile Chrome",
      use: {
        ...devices["Pixel 5"],
        channel: "chrome"
      }
    }
  ],
  webServer: {
    command: "pnpm --filter @letgetgo/admin start -p 3001",
    url: "http://localhost:3001/login",
    reuseExistingServer: !process.env.CI,
    timeout: 60000
  }
});
