import { describe, expect, it } from "vitest"
import { sampleOffer } from "@/lib/fixtures"
import { domainFromEmail, hostFromWebsite, isPublicHost, registrableDomain } from "@/lib/integrations/domain"
import { screenOffer } from "@/lib/risk/engine"
import { scanSchema } from "@/lib/validation/forms"

describe("offer screening", () => {
  it("scores the fictional sample at the recruitment fee minimum", () => {
    const result = screenOffer(sampleOffer)
    expect(result.score).toBe(50)
    expect(result.riskLevel).toBe("high")
    expect(result.findings).toHaveLength(2)
    expect(result.override).toBe(true)
  })

  it("distinguishes detailed neutral text and insufficient evidence", () => {
    expect(screenOffer({ offer: "The interview takes place on Tuesday. We have a published salary range and a two-step interview process." }).score).toBe(0)
    expect(screenOffer({ offer: "Hello" }).score).toBeNull()
  })

  it("recognizes requests while ignoring a negated request", () => {
    expect(screenOffer({ offer: "We will never ask you to send your OTP. Contact our careers department for the interview time." }).findings).toEqual([])
    expect(screenOffer({ offer: "Please send your OTP now." }).score).toBe(50)
  })

  it("deduplicates repeated signals and recognizes the tested Tamil fee wording", () => {
    const line = "பதிவு கட்டணம் உடனடியாக செலுத்த வேண்டும்."
    expect(screenOffer({ offer: line + " " + line }).findings.map(({ id }) => id)).toEqual(["payment-request"])
  })

  it("only returns recognized cues when a finding contains personal details", () => {
    const result = screenOffer({ offer: "Please share Alice Example's PIN 123456 and OTP now." })
    expect(result.findings[0]?.evidence).toBe("share … OTP")
    expect(JSON.stringify(result)).not.toContain("Alice Example")
    expect(JSON.stringify(result)).not.toContain("123456")
  })

  it("compares recruiter domains without returning the email local part", () => {
    const result = screenOffer({ offer: "I am an official recruiter for a remote internship.", website: "northstar.example", recruiterEmail: "private-name@gmail.com" })
    expect(result.findings.map(({ id }) => id)).toEqual(["email-domain-mismatch"])
    expect(JSON.stringify(result)).not.toContain("private-name")
  })
})

describe("input bounds and domain parsing", () => {
  it("validates blank and oversized offers", () => {
    expect(scanSchema.safeParse({ offer: " " }).success).toBe(false)
    expect(scanSchema.safeParse({ offer: "x".repeat(12001) }).success).toBe(false)
  })

  it("uses registrable domains and excludes IP addresses and reserved sample hosts", () => {
    expect(registrableDomain("careers.example.co.uk")).toBe("example.co.uk")
    expect(domainFromEmail("recruiter@job.example")).toBe("job.example")
    expect(hostFromWebsite("http://127.0.0.1/")).toBeNull()
    expect(hostFromWebsite("https://user@job.example")).toBeNull()
    expect(isPublicHost("northstar.example")).toBe(false)
  })
})
