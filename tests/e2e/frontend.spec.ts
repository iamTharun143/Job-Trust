import { expect, test } from "@playwright/test"
import AxeBuilder from "@axe-core/playwright"

test("starts with sign-in and protects every application route", async ({ page, request }) => {
  await page.goto("/")
  await expect(page).toHaveURL(/\/login$/)
  await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible()

  for (const path of ["/scan", "/scan/result", "/verify", "/recruiter", "/reports", "/reports/new", "/dashboard", "/dashboard/reports", "/settings", "/admin", "/help"]) {
    const response = await request.get(path, { maxRedirects: 0 })
    expect(response.status(), path).toBe(307)
    const redirect = new URL(response.headers().location, response.url())
    expect(redirect.pathname).toBe("/login")
    expect(redirect.searchParams.get("next")).toBe(path)
  }
})

test("denies direct unauthenticated feature API requests without leaking content", async ({ request }) => {
  const attempts = [
    ["POST", "/api/scan"], ["POST", "/api/verify"], ["GET", "/api/reports"], ["POST", "/api/reports"],
    ["POST", "/api/reports/example/withdraw"], ["POST", "/api/scans/handoff"], ["GET", "/api/scans"],
    ["POST", "/api/scans"], ["GET", "/api/scans/example"], ["DELETE", "/api/scans/example"],
    ["GET", "/api/me/reports"], ["DELETE", "/api/me"], ["GET", "/api/admin/stats"],
    ["GET", "/api/admin/reports"], ["PATCH", "/api/admin/reports/example"],
  ] as const
  for (const [method, path] of attempts) {
    const response = await request.fetch(path, { method })
    expect(response.status(), method + " " + path).toBe(401)
    expect(response.headers()["cache-control"]).toContain("no-store")
    expect(await response.json()).toMatchObject({ data: null, error: { code: "SESSION_REQUIRED" } })
  }
})

test("rejects an invalid session cookie", async ({ request }) => {
  const response = await request.get("/dashboard", { maxRedirects: 0, headers: { Cookie: "sb-fixture-auth-token=invalid" } })
  expect(response.status()).toBe(307)
  expect(new URL(response.headers().location, response.url()).pathname).toBe("/login")
})

test("keeps authentication callbacks out of caches and referrers and handles a stale recovery link", async ({ request, page }) => {
  const response = await request.get("/auth/callback", { maxRedirects: 0 })
  expect(response.status()).toBe(307)
  expect(response.headers()["cache-control"]).toBe("no-store")
  expect(response.headers()["referrer-policy"]).toBe("no-referrer")
  expect(new URL(response.headers().location, response.url()).pathname).toBe("/login")

  await page.goto("/auth/callback?flow=recovery")
  await expect(page).toHaveURL(/\/forgot-password\?callback=failed$/)
  await expect(page.getByRole("main").getByRole("alert")).toContainText("Request a new link")
  await page.goto("/reset-password")
  await expect(page.getByRole("heading", { name: "Recovery session required" })).toBeVisible()
  await expect(page.getByLabel("New password", { exact: true })).toHaveCount(0)
})

test("renders a POST-only sign-in form with password submission disabled before hydration", async ({ request }) => {
  const response = await request.get("/login")
  expect(response.status()).toBe(200)
  const html = await response.text()
  expect(/<form\b[^>]*>/u.exec(html)?.[0]).toContain('method="post"')
  expect(/<input\b(?=[^>]*\bid="auth-password")[^>]*>/u.exec(html)?.[0]).toContain('disabled=""')
})

test("validates registration, exposes password visibility control, and links to recovery", async ({ page }) => {
  await page.goto("/register")
  const main = page.getByRole("main")
  await main.getByRole("button", { name: "Create account" }).click()
  await expect(main.getByText("Enter a valid email address.")).toBeVisible()
  await expect(main.getByText("Enter your full name.")).toBeVisible()
  await expect(main.getByText("Accept the terms and privacy policy to continue.")).toBeVisible()
  await main.getByLabel("Full name").fill("Fictional Applicant")
  await main.getByLabel("Email address").fill("tester@example.com")
  await main.getByLabel("Password", { exact: true }).fill("Sample-password-only")
  await expect(main.getByText("Long password")).toBeVisible()
  await main.getByLabel("Confirm password").fill("mismatch")
  await main.getByRole("button", { name: "Create account" }).click()
  await expect(main.getByText("Passwords must match.")).toBeVisible()
  await main.getByRole("link", { name: "Already have an account? Sign in" }).click()
  await expect(page).toHaveURL(/\/login$/)
  await main.getByRole("button", { name: "Show password" }).click()
  await expect(main.getByLabel("Password", { exact: true })).toHaveAttribute("type", "text")
  await main.getByRole("link", { name: "Forgot your password?" }).click()
  await expect(main.getByRole("heading", { name: "Reset your password" })).toBeVisible()
})

test("keeps the marketing site available and requires sign-in for its feature links", async ({ page }) => {
  await page.goto("/about")
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Verify before.*you apply/s)
  await expect(page.getByText("Fictional example", { exact: true })).toBeVisible()
  await page.getByRole("button", { name: "Do I need an account to scan an offer?" }).click()
  await expect(page.getByText(/Sign in with a confirmed email/)).toBeVisible()
  await page.getByRole("link", { name: "Scan a Job Offer", exact: true }).click()
  await expect(page).toHaveURL(/\/login\?next=%2Fscan$/)
})

test("preserves Tamil and theme preferences on the sign-in journey", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 820 })
  await page.goto("/login")
  await page.getByRole("button", { name: "Switch to Tamil" }).click()
  await expect(page.locator("html")).toHaveAttribute("lang", "ta")
  await expect(page.getByRole("heading", { name: "மீண்டும் வரவேற்கிறோம்" })).toBeVisible()
  await page.reload()
  await expect(page.locator("html")).toHaveAttribute("lang", "ta")
  await page.getByRole("button", { name: "Switch to English" }).click()
  await expect(page.locator("html")).toHaveAttribute("lang", "en")
  await page.getByRole("button", { name: "Toggle color theme" }).click()
  await expect(page.locator("html")).toHaveClass(/dark/)
})

test("checks authentication layouts and captures screenshots at four viewport widths", async ({ page }, testInfo) => {
  test.setTimeout(120_000)
  for (const width of [375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    for (const route of ["/login", "/register", "/verify-email", "/forgot-password", "/check-email", "/reset-password", "/password-reset-success"]) {
      const response = await page.goto(route)
      expect(response?.status(), route).toBe(200)
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth), route + " at " + width + "px").toBeLessThanOrEqual(width)
      if (route === "/login" || route === "/register") await page.screenshot({ path: testInfo.outputPath(route.slice(1) + "-" + width + ".png"), fullPage: true, animations: "disabled" })
    }
  }
})

test("checks public authentication pages against automated WCAG A and AA rules", async ({ page }) => {
  for (const path of ["/login", "/register", "/verify-email", "/forgot-password", "/reset-password"]) {
    await page.goto(path)
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()
    expect(violations.map(({ id, nodes }) => ({ id, nodes: nodes.map(({ target }) => target) })), path).toEqual([])
  }
})
