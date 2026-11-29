import { existsSync } from "node:fs"
import { loadEnvFile } from "node:process"
import { defineConfig } from "@playwright/test"

const envFile = process.env.JOBTRUST_APP_ENV_FILE ?? ".env.local"
if (existsSync(envFile)) loadEnvFile(envFile)

const port = process.env.JOBTRUST_SUPABASE_TEST_PORT ?? "3000"
if (!/^[0-9]{4,5}$/.test(port) || Number(port) > 65535) throw new Error("Invalid Supabase test port")
const baseURL = "http://localhost:" + port

export default defineConfig({
  testDir: "./tests/supabase",
  timeout: 180_000,
  workers: 1,
  expect: { timeout: 20_000 },
  use: { baseURL, trace: "off", actionTimeout: 20_000 },
  webServer: {
    command: "npm run dev -- --hostname localhost --port " + port,
    url: baseURL + "/api/health",
    timeout: 120_000,
    env: { APP_BASE_URL: baseURL },
  },
})
