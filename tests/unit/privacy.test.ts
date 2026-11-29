import { afterEach, describe, expect, it, vi } from "vitest"
import { redactReport } from "@/lib/privacy/reports"
import { screenOffer } from "@/lib/risk/engine"
import { issueScanToken, readScanToken } from "@/lib/security/scan-token"

afterEach(() => vi.unstubAllEnvs())

describe("redacted save tokens", () => {
  it("encrypts the result, removes domain identifiers and rejects tampering, expiry, and a second signed-in account", () => {
    vi.stubEnv("SCAN_RESULT_SIGNING_SECRET", "test-secret-only-00000000000000000")
    const result = screenOffer({ offer: "Please send your OTP 123456 before the screening call.", website: "northstar.example", recruiterEmail: "contact@other.example" })
    const original = issueScanToken(result, "user-a", 1000)!
    const index = 20
    const tampered = original.slice(0, index) + (original[index] === "a" ? "b" : "a") + original.slice(index + 1)
    const read = readScanToken(original, "user-a", 2000)
    expect(read?.result.score).toBe(60)
    expect(JSON.stringify(read)).not.toMatch(/123456|northstar\.example|other\.example/)
    expect(readScanToken(tampered, "user-a", 2000)).toBeNull()
    expect(readScanToken(original, "user-b", 2000)).toBeNull()
    expect(readScanToken(original, "user-a", 1_201_000)).toBeNull()
  })

  it("issues a guest token for authenticated handoff and disables issuance without a secret", () => {
    const result = screenOffer({ offer: "The first interview will be held over video on Wednesday." })
    vi.stubEnv("SCAN_RESULT_SIGNING_SECRET", "")
    expect(issueScanToken(result)).toBeNull()
    vi.stubEnv("SCAN_RESULT_SIGNING_SECRET", "test-secret-only-00000000000000000")
    const token = issueScanToken(result)!
    expect(readScanToken(token, "verified-user")?.result.findings).toEqual([])
  })
})

describe("moderation redaction", () => {
  it("removes common contact, identity and credential formats", () => {
    const text = "They sent person@example.com, https://fraud.example/secret, +91 98765 43210, ABCDE1234F, and OTP: 123456."
    expect(redactReport(text)).toBe("They sent [contact removed], [link removed] [number removed], [ID removed], and [credential removed]")
  })
})
