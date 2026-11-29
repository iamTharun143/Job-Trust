import { randomUUID } from "node:crypto"
import { createClient } from "@supabase/supabase-js"
import { expect, test } from "@playwright/test"

const cases = [
  {
    offer: "Software QA role. Responsibilities include testing the customer portal and documenting defects. The job description includes the salary range and an interview with the hiring team.",
    language: "en",
    score: 0,
    category: "none-observed",
  },
  {
    offer: "Recruiter message. Please share your OTP before the interview so we can confirm your application.",
    language: "en",
    score: 50,
    category: "credential-theft",
  },
  {
    offer: "இந்த பயிற்சி வாய்ப்பைப் பெற பதிவு கட்டணம் உடனடியாக செலுத்த வேண்டும்.",
    language: "ta",
    score: 50,
    category: "upfront-fee",
  },
] as const

test("renders live Groq explanations for fictional English offers and a Tamil internship message", async ({ page, request }) => {
  test.skip(process.env.JOBTRUST_LIVE_GROQ !== "1" || !process.env.GROQ_API_KEY, "Opt in to live Groq testing with a configured Free-plan key.")
  const apiUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  const ref = process.env.JOBTRUST_TEST_PROJECT_REF
  test.skip(!ref || !/^[a-z]{20}$/.test(ref) || apiUrl !== "https://" + ref + ".supabase.co" || !key, "Requires an explicitly selected Supabase test project.")
  const service = createClient(apiUrl!, key!, { auth: { persistSession: false, autoRefreshToken: false } })
  const email = "jobtrust-groq-" + randomUUID() + "@example.com"
  const password = "Fictional-Groq-account!" + randomUUID()
  const { data, error } = await service.auth.admin.createUser({ email, password, email_confirm: true })
  expect(error).toBeNull()
  try {
    const origin = "http://localhost:" + (process.env.JOBTRUST_GROQ_TEST_PORT ?? "3000")
    expect((await request.post("/api/scan", { headers: { origin }, data: { aiConsent: true } })).status()).toBe(401)
    expect((await page.request.post("/api/auth/login", { headers: { origin }, data: { email, password } })).status()).toBe(200)
    const health = await request.get("/api/health")
    expect((await health.json()).data.scanner.ai).toBe(true)
    await page.setViewportSize({ width: 360, height: 820 })

    for (const scenario of cases) {
      await test.step(scenario.language + " " + scenario.category, async () => {
        await page.goto("/scan")
        await page.getByLabel("Offer text").fill(scenario.offer)
        await page.getByRole("checkbox", { name: "Add an optional Groq AI explanation" }).check()
        await page.getByLabel("Explanation language").selectOption(scenario.language)
        const completed = page.waitForResponse((response) => response.url().endsWith("/api/scan") && response.request().method() === "POST")
        await page.getByRole("button", { name: "Analyze offer" }).click()
        const response = await completed
        expect(response.status()).toBe(200)
        const { data } = await response.json()
        expect(data.score).toBe(scenario.score)
        expect(data.ai.status).toBe("enhanced")
        expect(data.ai.analysis).toMatchObject({ language: scenario.language, category: scenario.category })
        const section = page.getByRole("region", { name: "AI-enhanced explanation" })
        await expect(section).toBeVisible()
        await expect(section.locator('div[lang="' + scenario.language + '"]')).toContainText(data.ai.analysis.summary)
        if (scenario.category !== "none-observed") await expect(section.getByText(/Matched evidence|பொருந்திய ஆதாரம்/)).toBeVisible()
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
      })
    }
  } finally {
    if (data.user) expect((await service.auth.admin.deleteUser(data.user.id)).error).toBeNull()
  }
})
