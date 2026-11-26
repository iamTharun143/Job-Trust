import { expect, test } from "@playwright/test"
import AxeBuilder from "@axe-core/playwright"

test("renders the landing page and loads a fictional offer", async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Verify before.*you apply/s)
  await expect(page.getByText("Fictional example", { exact: true })).toBeVisible()
  await page.getByRole("button", { name: "Do I need an account to scan an offer?" }).click()
  await expect(page.getByText(/You can scan as a guest/)).toBeVisible()
  await page.getByRole("link", { name: "Try a sample" }).click()
  await expect(page.getByRole("status")).toHaveText("Fictional sample loaded")
  await expect(page.getByLabel("Offer text")).toHaveValue(/registration fee/)
  await page.getByRole("button", { name: "Analyze offer" }).click()
  await expect(page).toHaveURL(/\/scan\/result$/)
  await expect(page.getByText("High risk", { exact: true })).toBeVisible()
  await expect(page.getByText("Upfront recruitment fee", { exact: true })).toBeVisible()
  await expect(page.getByText("50 / 100")).toBeVisible()
  await page.reload()
  await expect(page.getByRole("heading", { name: "No active result" })).toBeVisible()
})

test("validates scanner input and recovers from a failed request", async ({ page }) => {
  await page.goto("/scan")
  await page.getByRole("button", { name: "Analyze offer" }).click()
  await expect(page.getByText("Paste the job offer to start a scan.")).toBeVisible()
  await page.getByLabel("Offer text").fill("Please share your OTP to continue the interview process.")
  await page.getByRole("button", { name: "Add company and recruiter details" }).click()
  await page.getByLabel("Recruiter email").fill("not an email")
  await page.getByRole("button", { name: "Analyze offer" }).click()
  await expect(page.getByRole("alert").filter({ hasText: "Enter a valid recruiter email." })).toBeVisible()
  await page.getByLabel("Recruiter email").clear()

  let release: () => void = () => undefined
  const pending = new Promise<void>((resolve) => { release = resolve })
  await page.route("**/api/scan", async (route) => {
    await pending
    await route.fulfill({ status: 503, json: { data: null, error: { code: "TEST", message: "The scanner could not finish." } } })
  }, { times: 1 })
  await page.getByRole("button", { name: "Analyze offer" }).click()
  try {
    await expect(page.getByRole("button", { name: "Analyzing offer" })).toBeDisabled()
  } finally {
    release()
  }
  await expect(page.getByRole("alert").filter({ hasText: "The scanner could not finish." })).toBeVisible()
  await page.getByRole("button", { name: "Analyze offer" }).click()
  await expect(page.getByText("Request for credentials", { exact: true })).toBeVisible()
})

test("shows domain evidence and recruiter domain mismatch", async ({ page }) => {
  await page.goto("/verify")
  await page.getByRole("button", { name: "Check company domain" }).click()
  await expect(page.getByText("Enter the company website.")).toBeVisible()
  await page.getByLabel("Company website").fill("iana.org")
  await page.getByRole("button", { name: "Check company domain" }).click()
  await expect(page.getByRole("heading", { name: "Domain evidence" })).toBeVisible()
  await expect(page.getByText("A record", { exact: true })).toBeVisible()
  await page.getByRole("link", { name: "Compare a recruiter email" }).click()
  await expect(page).toHaveURL(/\/recruiter$/)
  await expect(page.getByRole("heading", { name: "Recruiter checker" })).toBeVisible()
  await page.getByRole("button", { name: "Use sample domains" }).click()
  await expect(page.getByLabel("Company website")).toHaveValue("northstar.example")
  await expect(page.getByLabel("Recruiter email")).toHaveValue("recruiter@outreach.example")
  await page.getByRole("button", { name: "Compare domains" }).click()
  await expect(page.getByText("Registrable domains differ")).toBeVisible()
  await expect(page.getByText("Fictional sample result")).toBeVisible()
  await expect(page.getByText("Not applicable", { exact: true })).toHaveCount(3)
})

test("validates registration and presents the disconnected account state", async ({ page }) => {
  await page.goto("/register")
  const main = page.getByRole("main")
  await main.getByRole("button", { name: "Create account" }).click()
  await expect(main.getByText("Enter a valid email address.")).toBeVisible()
  await expect(main.getByText("Use at least 8 characters.")).toBeVisible()
  await main.getByLabel("Email address").fill("tester@example.com")
  await main.getByLabel("Password", { exact: true }).fill("Sample-password-only")
  await main.getByLabel("Confirm password").fill("mismatch")
  await main.getByRole("button", { name: "Create account" }).click()
  await expect(main.getByText("Passwords must match.")).toBeVisible()
  await main.getByRole("link", { name: "Sign in", exact: true }).click()
  await expect(main.getByRole("heading", { name: "Sign in" })).toBeVisible()
  await main.getByLabel("Email address").fill("tester@example.com")
  await main.getByLabel("Password", { exact: true }).fill("Sample-password-only")
  await main.getByRole("button", { name: "Show password" }).click()
  await expect(main.getByLabel("Password", { exact: true })).toHaveAttribute("type", "text")
  await main.getByRole("button", { name: "Sign in" }).click()
  await expect(main.getByRole("alert")).toHaveText("Account services are unavailable until Supabase is configured.")
  await main.getByRole("link", { name: "Forgot your password?" }).click()
  await expect(main.getByRole("heading", { name: "Reset your password" })).toBeVisible()
})

test("keeps dashboards and reports distinct from opt-in fictional data", async ({ page }) => {
  await page.goto("/dashboard")
  await expect(page.getByRole("heading", { name: "Your private workspace" })).toBeVisible()
  await page.getByRole("link", { name: "View fictional dashboard" }).click()
  await expect(page.getByText("Fictional dashboard preview")).toBeVisible()
  await expect(page.getByRole("heading", { name: "Recent sample scans" })).toBeVisible()

  await page.goto("/reports")
  await expect(page.getByRole("heading", { name: "Live reports are unavailable" })).toBeVisible()
  await page.getByRole("button", { name: "View fictional reports" }).click()
  await page.getByLabel("Filter by category").selectOption("Other")
  await expect(page.getByRole("heading", { name: "No matching sample reports" })).toBeVisible()
  await page.getByRole("button", { name: "Clear filter" }).click()
  await expect(page.getByText("Fictional example", { exact: true })).toHaveCount(3)
  await page.getByRole("link", { name: "Report an offer" }).click()
  await expect(page.getByRole("heading", { name: "Sign in to report an offer" })).toBeVisible()
  await page.getByRole("link", { name: "Try the fictional report form" }).click()
  await page.getByRole("button", { name: "Use sample text" }).click()
  await page.getByRole("button", { name: "Validate sample report" }).click()
  await expect(page.getByText("Confirm that you removed personal and financial information.")).toBeVisible()
  await page.getByRole("checkbox").check()
  await page.getByRole("button", { name: "Validate sample report" }).click()
  await expect(page.getByText("Sample passed validation")).toBeVisible()

  await page.goto("/admin")
  await expect(page.getByRole("heading", { name: "Staff access required" })).toBeVisible()
  await page.getByRole("link", { name: "View fictional moderation queue" }).click()
  await page.getByRole("button", { name: "Approved", exact: true }).click()
  await page.getByRole("button", { name: /Recruiter contacted from an unrelated domain/ }).click()
  await expect(page.getByText(/An applicant received an offer/)).toBeVisible()
})

test("supports a keyboard-operated mobile drawer and persistent dark mode", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto("/")
  const trigger = page.getByRole("button", { name: "Open navigation" })
  await trigger.focus()
  await page.keyboard.press("Enter")
  await expect(page.getByRole("dialog")).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(page.getByRole("dialog")).toBeHidden()
  await expect(trigger).toBeFocused()
  await trigger.click()
  await page.getByRole("dialog").getByRole("link", { name: "Settings" }).click()
  await page.getByRole("radio", { name: "Dark" }).check()
  await expect(page.locator("html")).toHaveClass(/dark/)
  await page.reload()
  await expect(page.getByRole("radio", { name: "Dark" })).toBeChecked()
  await page.getByRole("button", { name: "Workspace menu" }).click()
  await page.getByRole("dialog").getByRole("link", { name: "Overview" }).click()
  await expect(page.getByRole("heading", { name: "Dashboard", exact: true })).toBeVisible()
})

test("checks mobile, tablet and desktop layouts and captures screenshots", async ({ page }, testInfo) => {
  for (const width of [360, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    for (const route of ["/", "/scan", "/verify", "/recruiter", "/login", "/register", "/reports", "/dashboard", "/settings", "/admin"]) {
      const response = await page.goto(route)
      expect(response?.status(), route).toBe(200)
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth), route + " at " + width + "px").toBeLessThanOrEqual(width)
      if (route === "/" || (route === "/scan" && width === 1440)) {
        await page.screenshot({ path: testInfo.outputPath((route === "/" ? "landing" : "scanner") + "-" + width + ".png"), animations: "disabled" })
      }
    }
  }
})

test("checks WCAG A/AA rules on the landing and scanner", async ({ page }) => {
  for (const route of ["/", "/scan"]) {
    await page.goto(route)
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()
    expect(violations.map(({ id, nodes }) => ({ id, nodes: nodes.map(({ target }) => target) })), route).toEqual([])
  }
})
