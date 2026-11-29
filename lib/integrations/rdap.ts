import "server-only"

import { z } from "zod"
import { isPublicHost, registrableDomain } from "./domain"
import type { EvidenceCheck } from "@/lib/risk/types"
import { readBoundedJson } from "@/lib/bounded-json"

const registryRoots: ReadonlyMap<string, string> = new Map([
  ["com", "https://rdap.verisign.com/com/v1/domain/"],
  ["net", "https://rdap.verisign.com/net/v1/domain/"],
])
const domainRecord = z.object({
  objectClassName: z.literal("domain"),
  ldhName: z.string(),
  events: z.array(z.object({ eventAction: z.string(), eventDate: z.string() })).optional(),
})

export function rdapEnabled() {
  return process.env.JOBTRUST_RDAP_ENABLED === "true"
}

export async function checkRegistration(host: string, checkedAt: string, signal: AbortSignal) {
  const check = { id: "registration", source: "RDAP", checkedAt }
  const result = (status: EvidenceCheck["status"], detail: string, registrationDate: string | null = null) => ({
    check: { ...check, status, detail }, registrationDate,
  })
  const domain = registrableDomain(host)
  const root = registryRoots.get(domain?.split(".").at(-1) ?? "")
  if (!domain || !isPublicHost(host) || !root || domain.split(".").length !== 2) {
    return result("not_applicable", "Registration lookup is available for supported public .com and .net domains.")
  }
  if (!rdapEnabled()) return result("unavailable", "The registration provider is disabled.")

  try {
    check.source = "Verisign RDAP"
    const response = await fetch(root + encodeURIComponent(domain), {
      redirect: "error",
      cache: "no-store",
      headers: { accept: "application/rdap+json" },
      signal: AbortSignal.any([signal, AbortSignal.timeout(2_500)]),
    })
    if (!response.ok) {
      await response.body?.cancel()
      return response.status === 404
        ? result("not_observed", "The registry returned no matching domain record.")
        : result("unavailable", "The registry query could not complete.")
    }
    const data = domainRecord.safeParse(await readBoundedJson(response, 96_000))
    if (!data.success || data.data.ldhName.toLowerCase() !== domain) {
      return result("unavailable", "The registry response could not be verified.")
    }
    const dates = data.data.events?.filter((event) => event.eventAction === "registration").map((event) =>
      z.iso.datetime({ offset: true }).safeParse(event.eventDate).success ? Date.parse(event.eventDate) : NaN,
    ) ?? []
    const [date] = dates
    if (date === undefined) return result("not_observed", "The registry supplied no registration date.")
    if (!Number.isFinite(date) || date > Date.parse(checkedAt) || dates.some((candidate) => candidate !== date)) {
      return result("unavailable", "The registry supplied an inconsistent registration date.")
    }
    return result("observed", "The registry supplied a registration date.", new Date(date).toISOString())
  } catch {
    return result("unavailable", "The registry query could not complete.")
  }
}
