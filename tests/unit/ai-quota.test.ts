import { afterEach, expect, it, vi } from "vitest"
import { guardRate, reserveAiRequest } from "@/lib/security/rate-limit"

const serviceClient = vi.hoisted(() => vi.fn())
vi.mock("@/lib/auth/service", () => ({ serviceClient }))

afterEach(() => {
  serviceClient.mockReset()
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

it("uses a bounded development quota when the configured database limiter is unavailable", async () => {
  vi.stubEnv("NODE_ENV", "development")
  vi.stubEnv("RATE_LIMIT_KEY_SECRET", "fictional-test-limiter-secret-only")
  const single = vi.fn(async () => ({ data: null, error: { code: "PGRST202" } }))
  const abortSignal = vi.fn()
  serviceClient.mockReturnValue({ rpc: () => ({ single, abortSignal }) })
  const clock = vi.spyOn(Date, "now").mockReturnValue(120_000)
  const signal = new AbortController().signal

  expect(await guardRate(new Request("http://localhost:3000/api/scan"), "scan")).toBeNull()
  for (let attempt = 0; attempt < 3; attempt++) expect(await reserveAiRequest(signal)).toBe("allowed")
  expect(await reserveAiRequest(signal)).toBe("rate_limited")
  expect(abortSignal).toHaveBeenCalledWith(signal)
  clock.mockReturnValue(180_000)
  expect(await reserveAiRequest(signal)).toBe("allowed")
})

it("requires the shared limiter for production scans and Groq calls", async () => {
  vi.stubEnv("NODE_ENV", "production")
  serviceClient.mockReturnValue(null)

  const blocked = await guardRate(new Request("https://jobtrust.example/api/scan"), "scan")
  expect(blocked?.status).toBe(503)
  expect(await reserveAiRequest(new AbortController().signal)).toBe("unconfigured")
})
