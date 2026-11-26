import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: "list",
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL || "http://localhost:3000",
    channel: "chrome",
    trace: "on-first-retry"
  },
  projects: [
    {
      name: "Desktop Chrome",
      use: { ...devices["Desktop Chrome"], channel: "chrome", viewport: { width: 1440, height: 900 } }
    },
    {
      name: "Mobile Chrome",
      use: { ...devices["Pixel 5"], channel: "chrome", viewport: { width: 390, height: 844 } }
    }
  ],
  webServer: {
    command: "pnpm --filter @letgetgo/web start -p 3000",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 60000,
    env: {
      ALLOW_DEMO_IN_PRODUCTION: "true",
      FLIGHT_PROVIDER: "demo",
      HOTEL_PROVIDER: "demo",
      TRANSFER_PROVIDER: "demo"
    }
  }
});
