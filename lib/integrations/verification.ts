import "server-only"

import { hasSharedLimiter } from "@/lib/security/rate-limit"
import { commonMailProviders, domainFromEmail, hostFromWebsite, isPublicHost, registrableDomain } from "./domain"
import { checkDns } from "./dns"
import { checkRegistration } from "./rdap"
import type { VerificationInput } from "@/lib/validation/forms"
import type { EvidenceCheck } from "@/lib/risk/types"

export type VerificationResult = {
  website: string
  emailDomain: string | null
  comparison: "match" | "different" | "free-email" | "not-provided"
  checks: EvidenceCheck[]
  registrationDate: string | null
}

let inFlight = 0

export function domainChecksEnabled() {
  return process.env.NODE_ENV === "development" || hasSharedLimiter()
}

export async function lookupDomain(input: VerificationInput, now = new Date()): Promise<VerificationResult | null> {
  const website = hostFromWebsite(input.website)
  if (!website) return null
  const websiteDomain = registrableDomain(website)
  const emailHost = domainFromEmail(input.recruiterEmail)
  const emailDomain = emailHost && registrableDomain(emailHost)
  const comparison = !emailDomain || !websiteDomain ? "not-provided" :
    emailDomain === websiteDomain ? "match" : commonMailProviders.has(emailDomain) ? "free-email" : "different"
  const checkedAt = now.toISOString()
  const publicHost = isPublicHost(website)
  const canQuery = publicHost && domainChecksEnabled() && inFlight < 8
  const checks: EvidenceCheck[] = []
  let registrationDate = null

  if (canQuery) {
    inFlight += 1
    try {
      const deadline = AbortSignal.timeout(3_000)
      const [dns, registration] = await Promise.all([
        checkDns(website, checkedAt, deadline),
        input.registrationConsent ? checkRegistration(website, checkedAt, deadline) : null,
      ])
      checks.push(...dns)
      if (registration) {
        checks.push(registration.check)
        registrationDate = registration.registrationDate
      }
    } finally {
      inFlight -= 1
    }
  } else {
    const status = publicHost ? "unavailable" : "not_applicable"
    const detail = publicHost ? "Live DNS is unavailable or busy in this environment." : "Live DNS is only checked for public domains."
    for (const id of ["A", "AAAA", "MX"]) checks.push({ id, source: "DNS", checkedAt, status, detail })
    if (input.registrationConsent) checks.push({ id: "registration", source: "RDAP", checkedAt, status, detail: "Registration lookup is unavailable for this domain or environment." })
  }
  if (!input.registrationConsent) {
    checks.push({ id: "registration", source: "RDAP", checkedAt, status: "not_applicable", detail: "Registration lookup was not requested." })
  }
  return { website, emailDomain, comparison, checks, registrationDate }
}
