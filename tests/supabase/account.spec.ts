import { randomUUID } from "node:crypto"
import { createClient } from "@supabase/supabase-js"
import { expect, test, type Page } from "@playwright/test"

const origin = "http://localhost:" + (process.env.JOBTRUST_SUPABASE_TEST_PORT ?? "3000")
const headers = { origin }
const apiUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
const target = apiUrl ? new URL(apiUrl) : null
const local = target && ["localhost", "127.0.0.1", "[::1]"].includes(target.hostname)
const ref = process.env.JOBTRUST_TEST_PROJECT_REF
const hostedTestTarget = Boolean(ref && /^[a-z]{20}$/.test(ref) && target?.origin === "https://" + ref + ".supabase.co")
const configured = Boolean((local || hostedTestTarget) && serviceKey && publishableKey)
const password = "Fictional-test-only!" + randomUUID()

type User = { id: string; email: string }

async function signIn(page: Page, user: User, destination = "/dashboard") {
  await page.getByLabel("Email address").fill(user.email)
  await page.getByLabel("Password", { exact: true }).fill(password)
  const login = page.waitForResponse((response) => response.url() === origin + "/api/auth/login" && response.request().method() === "POST")
  await page.getByRole("main").getByRole("button", { name: "Sign in", exact: true }).click()
  const response = await login
  expect(response.status()).toBe(200)
  await expect(page).toHaveURL(origin + destination, { timeout: 20_000 })
}

test("uses real Supabase sessions, owner permissions, and transactional moderation", async ({ browser, page }) => {
  test.skip(!configured, "Requires an isolated Supabase test target and both API keys.")
  test.setTimeout(240_000)
  const service = createClient(apiUrl!, serviceKey!, { auth: { persistSession: false, autoRefreshToken: false } })
  const actors: User[] = []
  const guest = await browser.newContext({ baseURL: origin })
  const other = await browser.newContext({ baseURL: origin })
  const reviewer = await browser.newContext({ baseURL: origin })
  const label = "Fictional test " + randomUUID().replaceAll("-", "").replace(/\d/g, (digit) => String.fromCharCode(97 + Number(digit)))

  async function createUser(role?: "admin", confirmed = true) {
    const email = "jobtrust-test-" + randomUUID() + "@example.com"
    const { data, error } = await service.auth.admin.createUser({ email, password, email_confirm: confirmed, user_metadata: { display_name: "Fictional Applicant" } })
    if (error || !data.user) throw new Error("Could not create the test account. Verify the service key, Auth endpoint and migrations.")
    const actor = { email, id: data.user.id }
    actors.push(actor)
    if (role) {
      const { error } = await service.from("user_roles").update({ role }).eq("user_id", actor.id)
      if (error) throw new Error("Could not assign the test administrator. Verify the migrations.")
    }
    return actor
  }

  try {
    const owner = await createUser()
    const stranger = await createUser()
    const moderator = await createUser("admin")
    expect((await guest.request.post("/api/scan", { headers, data: { aiConsent: true } })).status()).toBe(401)
    expect((await guest.request.get("/api/reports")).status()).toBe(401)
    const unconfirmed = await createUser(undefined, false)
    const unconfirmedLogin = await guest.request.post("/api/auth/login", { headers, data: { email: unconfirmed.email, password } })
    expect(unconfirmedLogin.status()).toBe(403)
    expect((await unconfirmedLogin.json()).error.code).toBe("EMAIL_UNCONFIRMED")
    expect((await guest.request.get("/api/scans")).status()).toBe(401)
    await page.goto("/")
    await expect(page).toHaveURL(origin + "/login")
    await page.getByLabel("Email address").fill(owner.email)
    await page.getByLabel("Password", { exact: true }).fill("Fictional wrong password")
    await page.getByRole("button", { name: "Sign in", exact: true }).click()
    await expect(page.getByRole("main").getByRole("alert")).toHaveText("The email or password is incorrect.")
    await signIn(page, owner)
    await page.goto("/")
    await expect(page).toHaveURL(origin + "/dashboard")
    await page.reload()
    await expect(page.getByText("Welcome, Fictional Applicant")).toBeVisible()
    await page.goto("/scan")
    await page.getByLabel("Offer text").fill("This fictional vacancy asks you to pay a registration fee before an interview.")
    const liveGroq = process.env.JOBTRUST_LIVE_GROQ === "1"
    if (liveGroq) await page.getByRole("checkbox", { name: "Add an optional Groq AI explanation" }).check()
    const ownerScan = page.waitForResponse((response) => response.url() === origin + "/api/scan" && response.request().method() === "POST")
    await page.getByRole("button", { name: "Analyze offer", exact: true }).click()
    const scanned = await ownerScan
    expect(scanned.status()).toBe(200)
    const { data: scanResult } = await scanned.json()
    expect(scanResult).toMatchObject({ signedIn: true, score: 50 })
    if (liveGroq) {
      expect(scanResult.ai.status).toBe("enhanced")
      await expect(page.getByRole("region", { name: "AI-enhanced explanation" })).toBeVisible()
    }
    await expect(page).toHaveURL(origin + "/scan/result")
    await page.getByRole("button", { name: "Save redacted scan" }).click()
    await expect(page.getByRole("heading", { name: "Saved scan", exact: true })).toBeVisible()
    const scanPath = "/api/scans/" + page.url().split("/").at(-1)
    expect((await page.request.get(scanPath)).status()).toBe(200)
    expect((await guest.request.get(scanPath)).status()).toBe(401)
    await page.goto("/dashboard")
    await expect(page.getByRole("link", { name: /High risk/ })).toBeVisible()
    const initialViewport = page.viewportSize()
    if (initialViewport) {
      for (const width of [768, 390]) {
        await page.setViewportSize({ width, height: initialViewport.height })
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
        const history = page.getByRole("table", { name: "Scan history" })
        await expect(history.getByText("50 / 100")).toBeVisible()
        await expect(history.getByRole("button", { name: "Delete scan" })).toBeVisible()
      }
      await page.setViewportSize(initialViewport)
    }

    if (liveGroq) {
      await page.goto("/scan")
      await page.getByLabel("Offer text").fill("Please send your OTP before the interview to confirm this fictional application.")
      await page.getByRole("checkbox", { name: "Add an optional Groq AI explanation" }).check()
      const scanned = page.waitForResponse((response) => response.url() === origin + "/api/scan" && response.request().method() === "POST")
      await page.getByRole("button", { name: "Analyze offer", exact: true }).click()
      const response = await scanned
      expect(response.status()).toBe(200)
      expect((await response.json()).data).toMatchObject({ signedIn: true, score: 50, ai: { status: "enhanced" } })
      await expect(page.getByRole("region", { name: "AI-enhanced explanation" })).toBeVisible()
    }

    const otherPage = await other.newPage()
    await otherPage.goto("/reports/new")
    await expect(otherPage).toHaveURL(origin + "/login?next=%2Freports%2Fnew")
    await signIn(otherPage, stranger, "/reports/new")
    expect((await other.request.get(scanPath)).status()).toBe(404)
    expect((await other.request.delete(scanPath, { headers })).status()).toBe(404)
    expect((await other.request.get("/api/admin/reports")).status()).toBe(403)
    await otherPage.goto("/admin", { waitUntil: "domcontentloaded" })
    await expect(otherPage.getByRole("main").getByRole("heading", { name: "Page not found" })).toBeVisible()

    await page.goto("/reports/new")
    await page.getByLabel("Category", { exact: true }).selectOption("Upfront fee")
    await page.getByLabel("What happened?").fill(label + " describes a registration fee request.")
    await page.getByRole("checkbox").check()
    const report = page.waitForResponse((response) => response.url() === origin + "/api/reports" && response.request().method() === "POST")
    await page.getByRole("button", { name: "Submit private report" }).click()
    expect((await report).status()).toBe(201)
    const own = await (await page.request.get("/api/me/reports")).json()
    const reportId = own.data.reports[0].id
    expect(own.data.reports[0].status).toBe("pending")

    const ordinary = createClient(apiUrl!, publishableKey!, { auth: { persistSession: false, autoRefreshToken: false } })
    try {
      const login = await ordinary.auth.signInWithPassword({ email: stranger.email, password })
      expect(login.error).toBeNull()
      expect(await ordinary.from("scans").select("id").eq("id", scanPath.split("/").at(-1))).toMatchObject({ data: [], error: null })
      expect(await ordinary.from("reports").select("id").eq("id", reportId)).toMatchObject({ data: [], error: null })
      expect((await ordinary.from("user_roles").update({ role: "admin" }).eq("user_id", stranger.id)).error?.code).toBe("42501")
    } finally {
      await ordinary.auth.signOut({ scope: "local" })
    }
    const publicPage = await (await other.request.get("/api/reports")).text()
    expect(publicPage).not.toContain(label)
    expect(publicPage).not.toContain(reportId)

    const reviewerPage = await reviewer.newPage()
    await reviewerPage.goto("/login")
    await signIn(reviewerPage, moderator)
    await reviewerPage.goto("/admin")
    const review = reviewerPage.locator("details").filter({ hasText: label + " describes a registration fee request." })
    await review.locator("summary").click()
    await review.getByLabel("Review reason").fill("Fictional quality review.")
    await review.getByLabel("Public summary").fill(label + " was charged a fee. Private address test-contact@example.com was removed.")
    await review.getByRole("checkbox").check()
    const approved = reviewerPage.waitForResponse((response) => response.url() === origin + "/api/admin/reports/" + reportId && response.request().method() === "PATCH")
    await review.getByRole("button", { name: "Publish summary" }).click()
    expect((await approved).status()).toBe(200)
    const published = await (await other.request.get("/api/reports")).text()
    expect(published).toContain(label)
    expect(published).not.toContain("test-contact@example.com")
    expect(published).not.toContain(reportId)

    const withdrawn = await page.request.post("/api/reports/" + reportId + "/withdraw", { headers, data: {} })
    expect(withdrawn.status()).toBe(200)
    expect(await (await other.request.get("/api/reports")).text()).not.toContain(label)
    const audit = await (await reviewer.request.get("/api/admin/reports")).json()
    expect(audit.data.audit.some((row: { report_id: string; action: string }) => row.report_id === reportId && row.action === "withdraw")).toBe(true)

    const otherLabel = label + " second report"
    expect((await page.request.post("/api/reports", {
      headers, data: { category: "Upfront fee", narrative: otherLabel + " is a fictional report for moderation.", consent: true },
    })).status()).toBe(201)
    const second = (await (await page.request.get("/api/me/reports")).json()).data.reports.find((row: { id: string }) => row.id !== reportId)
    await reviewerPage.reload()
    const rejection = reviewerPage.locator("details").filter({ hasText: otherLabel })
    await rejection.locator("summary").click()
    await rejection.getByLabel("Decision").selectOption("reject")
    await rejection.getByLabel("Review reason").fill("Fictional rejection for verification.")
    const rejected = reviewerPage.waitForResponse((response) => response.url() === origin + "/api/admin/reports/" + second.id && response.request().method() === "PATCH")
    await rejection.getByRole("button", { name: "Reject report" }).click()
    expect((await rejected).status()).toBe(200)
    await page.goto("/dashboard/reports")
    await expect(page.getByText(/Rejected/)).toBeVisible()
    expect(await (await other.request.get("/api/reports")).text()).not.toContain(otherLabel)
    expect((await page.request.delete(scanPath, { headers })).status()).toBe(200)
    expect((await page.request.get(scanPath)).status()).toBe(404)
    await otherPage.goto("/settings")
    await otherPage.getByRole("button", { name: "Sign out", exact: true }).click()
    await expect(otherPage).toHaveURL(origin + "/login", { timeout: 20_000 })
    expect((await other.request.get("/api/scans")).status()).toBe(401)

    const deleted = await page.request.delete("/api/me", { headers, data: { confirmation: "DELETE", password } })
    expect(deleted.status()).toBe(200)
    actors.splice(actors.indexOf(owner), 1)
    expect((await page.request.get("/api/scans")).status()).toBe(401)
    await page.goto("/dashboard")
    await expect(page).toHaveURL(origin + "/login?next=%2Fdashboard")
  } finally {
    const cleanup = await Promise.all(actors.map(({ id }) => service.auth.admin.deleteUser(id)))
    await Promise.allSettled([guest.close(), other.close(), reviewer.close()])
    if (cleanup.some(({ error }) => error && error.status !== 404)) throw new Error("Could not remove a hosted test account.")
  }
})
test("returns a Retry-After header when concurrent authenticated checks exhaust the shared bucket", async ({ request }) => {
  test.skip(!configured, "Requires an isolated Supabase test target and both API keys.")
  const service = createClient(apiUrl!, serviceKey!, { auth: { persistSession: false, autoRefreshToken: false } })
  const email = "jobtrust-limit-" + randomUUID() + "@example.com"
  const { data, error } = await service.auth.admin.createUser({ email, password, email_confirm: true })
  expect(error).toBeNull()
  try {
    const login = await request.post("/api/auth/login", { headers, data: { email, password } })
    expect(login.status()).toBe(200)
    const check = () => request.post("/api/verify", { headers, data: { website: "northstar.example" } })
    expect((await check()).status()).toBe(200)
    const responses = await Promise.all(Array.from({ length: 32 }, check))
    expect(responses.every((response) => [200, 429].includes(response.status()))).toBe(true)
    const limited = responses.filter((response) => response.status() === 429)
    expect(limited.length).toBeGreaterThan(0)
    for (const response of limited) {
      const retry = Number(response.headers()["retry-after"])
      expect(retry).toBeGreaterThan(0)
      expect(retry).toBeLessThanOrEqual(60)
    }
  } finally {
    if (data.user) expect((await service.auth.admin.deleteUser(data.user.id)).error).toBeNull()
  }
})


test("confirms a registration, signs out, and resets the password through Supabase email", async ({ page }) => {
  test.skip(!configured || !local, "Requires the local Supabase Auth service and Mailpit.")
  const email = "jobtrust-auth-" + randomUUID() + "@example.com"
  const newPassword = "Fictional-recovery-only!" + randomUUID()
  const service = createClient(apiUrl!, serviceKey!, { auth: { persistSession: false, autoRefreshToken: false } })

  async function openEmail(type: "signup" | "recovery") {
    const inbox = new URL("http://127.0.0.1:54324/view/latest.html")
    inbox.searchParams.set("query", "to:" + email)
    let link: string | undefined
    await expect.poll(async () => {
      const response = await fetch(inbox, { signal: AbortSignal.timeout(3_000) }).catch(() => null)
      if (!response?.ok) return false
      for (const match of (await response.text()).matchAll(/href\s*=\s*["']([^"']+)["']/gi)) {
        const url = URL.parse(match[1].replaceAll("&amp;", "&"))
        if (url?.pathname === "/auth/v1/verify" && url.searchParams.get("type") === type &&
          url.port === target?.port && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)) {
          link = url.href
          return true
        }
      }
      return false
    }, { timeout: 15_000 }).toBe(true)
    await page.goto(link!)
  }

  try {
    await page.goto("/register")
    await page.getByLabel("Full name").fill("Fictional Local Applicant")
    await page.getByRole("checkbox").check()
    await page.getByLabel("Email address").fill(email)
    await page.getByLabel("Password", { exact: true }).fill(password)
    await page.getByLabel("Confirm password").fill(password)
    await page.getByRole("button", { name: "Create account", exact: true }).click()
    await expect(page.getByRole("heading", { name: "Verify your email" })).toBeVisible()
    expect((await page.request.get("/api/scans")).status()).toBe(401)
    await openEmail("signup")
    await expect(page).toHaveURL(origin + "/dashboard")

    await page.goto("/settings")
    await page.getByRole("button", { name: "Sign out", exact: true }).click()
    await expect(page).toHaveURL(origin + "/login")
    expect((await page.request.get("/api/scans")).status()).toBe(401)

    await page.goto("/forgot-password")
    await page.getByLabel("Email address").fill(email)
    await page.getByRole("button", { name: "Send reset link" }).click()
    await expect(page.getByText("If an account exists, a password reset link will be sent to that address. Open it in this browser.")).toBeVisible()
    await openEmail("recovery")
    await expect(page).toHaveURL(origin + "/reset-password")
    await page.getByLabel("New password", { exact: true }).fill(newPassword)
    await page.getByLabel("Confirm password").fill(newPassword)
    await page.getByRole("button", { name: "Set new password", exact: true }).click()
    await expect(page).toHaveURL(origin + "/password-reset-success")
    expect((await page.request.get("/api/scans")).status()).toBe(401)

    const auth = createClient(apiUrl!, publishableKey!, { auth: { persistSession: false, autoRefreshToken: false } }).auth
    expect((await auth.signInWithPassword({ email, password })).error).toBeTruthy()
    const updated = await auth.signInWithPassword({ email, password: newPassword })
    expect(updated.error).toBeNull()
    await auth.signOut({ scope: "local" })
  } finally {
    const { data } = await service.auth.admin.listUsers({ page: 1, perPage: 50 })
    const fixture = data?.users.find((user) => user.email === email)
    if (fixture) await service.auth.admin.deleteUser(fixture.id)
  }
})
