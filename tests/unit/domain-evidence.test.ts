import { beforeEach, describe, expect, it, vi } from "vitest"
import { lookupDomain } from "@/lib/integrations/verification"
import { screenOffer } from "@/lib/risk/engine"
import { verificationSchema } from "@/lib/validation/forms"

const dns = vi.hoisted(() => ({
  resolve4: vi.fn(),
  resolve6: vi.fn(),
  resolveMx: vi.fn(),
  cancel: vi.fn(),
}))

vi.mock("node:dns/promises", () => ({
  Resolver: class {
    resolve4 = dns.resolve4
    resolve6 = dns.resolve6
    resolveMx = dns.resolveMx
    cancel = dns.cancel
  },
}))

const checkedAt = new Date("2026-11-27T01:00:00.000Z")
const offer = "Thank you for your application. An engineer will call to schedule a first interview."

beforeEach(() => {
  vi.resetAllMocks()
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  vi.stubEnv("NODE_ENV", "development")
})

describe("provider evidence", () => {
  it("distinguishes DNS records, absent records and timeouts with no score change", async () => {
    dns.resolve4.mockResolvedValue(["192.0.2.1"])
    dns.resolve6.mockRejectedValue({ code: "ENODATA" })
    dns.resolveMx.mockRejectedValue({ code: "ETIMEOUT" })
    const result = await lookupDomain({ website: "https://www.iana.org/private?token=sample" }, checkedAt)
    expect(dns.resolve4).toHaveBeenCalledWith("www.iana.org.")
    expect(result?.checks.map(({ id, status }) => [id, status])).toEqual([
      ["A", "observed"], ["AAAA", "not_observed"], ["MX", "unavailable"], ["registration", "not_applicable"],
    ])
    const scan = screenOffer({ offer, website: "www.iana.org" }, result!, checkedAt)
    expect(scan.score).toBe(0)
    expect(scan.checks.find(({ id }) => id === "MX")?.checkedAt).toBe(checkedAt.toISOString())
    expect(JSON.stringify(scan)).not.toContain("token=sample")
  })

  it("never queries special-use or invalid domains", async () => {
    const fetch = vi.fn()
    vi.stubGlobal("fetch", fetch)
    for (const website of ["http://127.0.0.1/", "http://[::1]/", "https://user@iana.org", "file:///iana.org"]) {
      expect(verificationSchema.safeParse({ website }).success).toBe(false)
      expect(await lookupDomain({ website, registrationConsent: true })).toBeNull()
    }
    for (const website of ["server.local", "northstar.example", "www.example.com", "router.internal"]) {
      const result = await lookupDomain({ website, registrationConsent: true })
      expect(result?.checks.every(({ status }) => status === "not_applicable")).toBe(true)
    }
    expect(dns.resolve4).not.toHaveBeenCalled()
    expect(dns.resolve6).not.toHaveBeenCalled()
    expect(dns.resolveMx).not.toHaveBeenCalled()
    expect(fetch).not.toHaveBeenCalled()
  })

  it("sends only the opt-in registrable name to the fixed registry and scores a recent date", async () => {
    vi.stubEnv("JOBTRUST_RDAP_ENABLED", "true")
    const fetch = vi.fn(async () => Response.json({
      objectClassName: "domain",
      ldhName: "fictional-recruiting.com",
      entities: [{ handle: "PRIVATE-REGISTRANT" }],
      events: [{ eventAction: "registration", eventDate: "2026-11-01T00:00:00Z" }],
    }))
    vi.stubGlobal("fetch", fetch)
    const website = "https://careers.fictional-recruiting.com/private?token=sample"
    await lookupDomain({ website }, checkedAt)
    expect(fetch).not.toHaveBeenCalled()
    const result = await lookupDomain({ website, registrationConsent: true }, checkedAt)
    expect(fetch).toHaveBeenCalledWith("https://rdap.verisign.com/com/v1/domain/fictional-recruiting.com", expect.objectContaining({
      redirect: "error", cache: "no-store",
    }))
    expect(JSON.stringify(result)).not.toContain("PRIVATE-REGISTRANT")
    const scan = screenOffer({ offer, website }, result!, checkedAt)
    expect(scan.score).toBe(10)
    expect(scan.findings[0]?.id).toBe("young-company-domain")
  })

  it("treats registry failure and oversized responses as unavailable", async () => {
    vi.stubEnv("JOBTRUST_RDAP_ENABLED", "true")
    const fetch = vi.fn()
      .mockRejectedValueOnce(new DOMException("Timed out", "TimeoutError"))
      .mockResolvedValueOnce(Response.json({ body: "x".repeat(97_000) }))
    vi.stubGlobal("fetch", fetch)
    for (let attempt = 0; attempt < 2; attempt++) {
      const result = await lookupDomain({ website: "registry-test.net", registrationConsent: true }, checkedAt)
      expect(result?.registrationDate).toBeNull()
      expect(result?.checks.find(({ id }) => id === "registration")?.status).toBe("unavailable")
      expect(screenOffer({ offer }, result!, checkedAt).score).toBe(0)
    }
  })
})
