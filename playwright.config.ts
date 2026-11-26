import { defineConfig } from "@playwright/test"

const baseURL = process.env.JOBTRUST_TEST_URL || "http://localhost:3000"

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 60_000,
  expect: { timeout: 10_000 },
  workers: 2,
  use: { baseURL, channel: process.env.JOBTRUST_BROWSER === "edge" ? "msedge" : undefined, trace: "retain-on-failure" },
  webServer: {
    command: "npm run dev -- --hostname localhost --port 3000",
    url: baseURL + "/api/health",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
})
