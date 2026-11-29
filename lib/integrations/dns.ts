import "server-only"

import { Resolver } from "node:dns/promises"
import type { EvidenceCheck } from "@/lib/risk/types"

const records = ["A", "AAAA", "MX"] as const

export async function checkDns(host: string, checkedAt: string, signal: AbortSignal): Promise<EvidenceCheck[]> {
  const resolver = new Resolver({ timeout: 1_500, tries: 1 })
  const cancel = () => resolver.cancel()
  const deadline = AbortSignal.any([signal, AbortSignal.timeout(2_000)])
  deadline.addEventListener("abort", cancel, { once: true })
  const absoluteHost = host + "."

  try {
    return await Promise.all(records.map(async (record): Promise<EvidenceCheck> => {
      const check = { id: record, source: "DNS", checkedAt }
      try {
        deadline.throwIfAborted()
        const answers = record === "MX"
          ? (await resolver.resolveMx(absoluteHost)).filter(({ exchange }) => exchange !== "" && exchange !== ".")
          : record === "A" ? await resolver.resolve4(absoluteHost) : await resolver.resolve6(absoluteHost)
        return answers.length
          ? { ...check, status: "observed", detail: "Record found." }
          : { ...check, status: "not_observed", detail: "No record found." }
      } catch (error) {
        const code = (error as NodeJS.ErrnoException)?.code
        return code === "ENODATA" || code === "ENOTFOUND"
          ? { ...check, status: "not_observed", detail: "No record found." }
          : { ...check, status: "unavailable", detail: "The DNS query could not complete." }
      }
    }))
  } finally {
    deadline.removeEventListener("abort", cancel)
  }
}
