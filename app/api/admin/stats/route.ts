import { groqEnabled } from "@/lib/ai/config"
import { countReports, staffAccount } from "@/lib/db/reports"
import { domainChecksEnabled } from "@/lib/integrations/verification"
import { rdapEnabled } from "@/lib/integrations/rdap"
import { failure, success } from "@/lib/http"
import { reportStatuses } from "@/lib/validation/forms"

export async function GET() {
  const { account, authorized } = await staffAccount()
  if (!account) return failure("SESSION_REQUIRED", "Sign in to view moderation metrics.", 401)
  if (!authorized) return failure("STAFF_REQUIRED", "Moderation access is required.", 403)
  const counts = await Promise.all(reportStatuses.map((status) => countReports(account.client, status)))
  if (counts.some(({ error }) => error)) return failure("STORAGE_UNAVAILABLE", "Moderation metrics are temporarily unavailable.", 503)
  const dns = domainChecksEnabled()
  return success({
    reports: Object.fromEntries(reportStatuses.map((status, index) => [status, counts[index].count])),
    integrations: { dns, rdap: dns && rdapEnabled(), ai: groqEnabled() },
  })
}
