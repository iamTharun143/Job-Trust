import { listStaffReports, recentAudit, staffAccount } from "@/lib/db/reports"
import { failure, success } from "@/lib/http"
import { reportPageSchema, reportStatusSchema } from "@/lib/validation/forms"

export async function GET(request: Request) {
  const { account, authorized } = await staffAccount()
  if (!account) return failure("SESSION_REQUIRED", "Sign in to view the review queue.", 401)
  if (!authorized) return failure("STAFF_REQUIRED", "Moderation access is required.", 403)
  const query = new URL(request.url).searchParams
  const status = reportStatusSchema.safeParse(query.get("status") ?? "pending")
  const page = reportPageSchema.safeParse(query.get("page") ?? 1)
  if (!status.success || !page.success) return failure("INVALID_FILTER", "Choose a valid status and page.", 400)
  const [reports, audit] = await Promise.all([listStaffReports(account.client, status.data, page.data), recentAudit(account.client)])
  if (reports.error || audit.error) return failure("STORAGE_UNAVAILABLE", "The moderation queue is temporarily unavailable.", 503)
  return success({ reports: reports.data, count: reports.count, page: page.data, audit: audit.data })
}
