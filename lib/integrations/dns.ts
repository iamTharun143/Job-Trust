import "server-only"

import { lookup, Resolver } from "node:dns/promises"
import { setTimeout as wait } from "node:timers/promises"
import { commonMailProviders, domainFromEmail, hostFromWebsite, isPublicHost, registrableDomain } from "./domain"
import type { VerificationInput } from "@/lib/validation/forms"

const records = ["A", "AAAA", "MX"] as const
type Status = "observed" | "not_observed" | "unavailable" | "not_applicable"

export type VerificationResult = {
  website: string
  emailDomain: string | null
  comparison: "match" | "different" | "free-email" | "not-provided"
  checks: { record: typeof records[number]; status: Status; source?: "dns" | "system" }[]
  checkedAt: string
  live: boolean
}

let inFlight = 0

export async function lookupDomain(input: VerificationInput): Promise<VerificationResult | null> {
  const website = hostFromWebsite(input.website)
  const emailHost = domainFromEmail(input.recruiterEmail)
  if (!website || (input.recruiterEmail && !emailHost)) return null

  const emailDomain = emailHost && registrableDomain(emailHost)
  const websiteDomain = registrableDomain(website)
  const publicHost = isPublicHost(website)
  const live = publicHost && process.env.NODE_ENV === "development" && inFlight < 8
  let checks: VerificationResult["checks"]

  if (live) {
    const resolver = new Resolver({ timeout: 1500, tries: 1 })
    inFlight += 1
    try {
      checks = await Promise.all(records.map(async (record): Promise<VerificationResult["checks"][number]> => {
        try {
          const answers = record === "MX"
            ? (await resolver.resolveMx(website)).filter(({ exchange }) => exchange !== "" && exchange !== ".")
            : record === "A" ? await resolver.resolve4(website) : await resolver.resolve6(website)
          return { record, status: answers.length ? "observed" : "not_observed", source: "dns" }
        } catch (error) {
          const code = (error as NodeJS.ErrnoException).code
          return { record, status: code === "ENODATA" || code === "ENOTFOUND" ? "not_observed" : "unavailable" }
        }
      }))
      if (checks.some((check) => check.record !== "MX" && check.status === "unavailable")) {
        // Windows can resolve addresses through its system resolver even when direct DNS queries fail.
        const addresses = await Promise.race([
          lookup(website + ".", { all: true }).catch(() => []),
          wait(800, [], { ref: false }),
        ])
        checks = checks.map((check) => {
          const family = check.record === "A" ? 4 : check.record === "AAAA" ? 6 : null
          if (!family || check.status !== "unavailable" || !addresses.some((address) => address.family === family)) return check
          return { ...check, status: "observed", source: "system" }
        })
      }
    } finally {
      inFlight -= 1
    }
  } else {
    checks = records.map((record) => ({ record, status: publicHost ? "unavailable" : "not_applicable" }))
  }

  const comparison = !emailDomain || !websiteDomain ? "not-provided" :
    commonMailProviders.has(emailDomain) ? "free-email" :
      emailDomain === websiteDomain ? "match" : "different"
  return { website, emailDomain, comparison, checks, checkedAt: new Date().toISOString(), live }
}
