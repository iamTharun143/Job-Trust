import { z } from "zod"
import { serviceClient } from "@/lib/auth/service"
import { staffAccount } from "@/lib/db/reports"
import { acceptsOrigin, failure, readJson, success } from "@/lib/http"
import { redactReport } from "@/lib/privacy/reports"
import { moderationSchema } from "@/lib/validation/forms"

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!acceptsOrigin(request)) return failure("ORIGIN_REJECTED", "Open JobTrust and try again.", 403)
  const { account, authorized } = await staffAccount()
  if (!account) return failure("SESSION_REQUIRED", "Sign in to review reports.", 401)
  if (!authorized) return failure("STAFF_REQUIRED", "Moderation access is required.", 403)
  const id = z.uuid().safeParse((await params).id)
  if (!id.success) return failure("REPORT_NOT_FOUND", "Report not found.", 404)
  const input = moderationSchema.safeParse(await readJson(request, 12_000))
  if (!input.success) return failure("INVALID_REVIEW", "Enter a reason and confirm an anonymous summary before publishing.", 400)

  const service = serviceClient()
  if (!service) return failure("STORAGE_UNAVAILABLE", "Moderation updates are temporarily unavailable.", 503)
  const { action, reason, summary } = input.data
  const safeReason = redactReport(reason).trim()
  const safeSummary = action === "approve" ? redactReport(summary ?? "").trim() : null
  if (!safeReason || safeReason.length > 500 || (safeSummary !== null && (safeSummary.length < 30 || safeSummary.length > 1200))) {
    return failure("INVALID_REVIEW", "Revise the reason or anonymous summary and try again.", 400)
  }
  const { data, error } = await service.rpc("moderate_jobtrust_report", {
    p_actor: account.user.id, p_report: id.data, p_action: action, p_reason: safeReason, p_summary: safeSummary,
  })
  if (error?.code === "42501") return failure("STAFF_REQUIRED", "Moderation access is required.", 403)
  if (error?.code === "22023") return failure("REPORT_CHANGED", "The report changed. Refresh and check its status.", 409)
  if (error) return failure("STORAGE_UNAVAILABLE", "The decision could not be saved. Try again.", 503)
  return data ? success({ status: data }) : failure("REPORT_NOT_FOUND", "Report not found.", 404)
}
