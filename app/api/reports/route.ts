import { accountContext } from "@/lib/auth/server"
import { serviceClient } from "@/lib/auth/service"
import { listPublicReports } from "@/lib/db/reports"
import { acceptsOrigin, failure, readJson, success } from "@/lib/http"
import { redactReport } from "@/lib/privacy/reports"
import { reportCategorySchema, reportPageSchema, reportSchema } from "@/lib/validation/forms"

export async function GET(request: Request) {
  const client = (await accountContext())?.client
  if (!client) return failure("SESSION_REQUIRED", "Sign in to continue.", 401)
  const query = new URL(request.url).searchParams
  const page = reportPageSchema.safeParse(query.get("page") ?? 1)
  const filter = query.get("category")
  const category = filter ? reportCategorySchema.safeParse(filter) : null
  if (!page.success || category?.success === false) return failure("INVALID_FILTER", "Choose a valid category and page.", 400)
  const { data, count, error } = await listPublicReports(client, page.data, category?.data)
  if (error) return failure("STORAGE_UNAVAILABLE", "Community summaries are temporarily unavailable.", 503)
  return success({ reports: data, count, page: page.data })
}

export async function POST(request: Request) {
  if (!acceptsOrigin(request)) return failure("ORIGIN_REJECTED", "Open JobTrust and try again.", 403)
  const account = await accountContext()
  if (!account) return failure("SESSION_REQUIRED", "Sign in to submit a report.", 401)
  if (!account.user.email_confirmed_at) return failure("EMAIL_UNCONFIRMED", "Confirm your email before submitting a report.", 403)
  const input = reportSchema.safeParse(await readJson(request, 15_000))
  if (!input.success) return failure("INVALID_REPORT", "Check the fields and remove private details before submitting.", 400)
  const client = serviceClient()
  if (!client) return failure("STORAGE_UNAVAILABLE", "Report submission is temporarily unavailable.", 503)

  const narrative = redactReport(input.data.narrative).trim()
  if (narrative.length < 30 || narrative.length > 2_000) return failure("INVALID_NARRATIVE", "Describe what happened in 30 to 2,000 characters without identifying details.", 400)
  const { error } = await client.from("reports").insert({
    reporter_id: account.user.id, category: input.data.category, redacted_narrative: narrative,
    claimed_company_private: input.data.claimedCompany ? redactReport(input.data.claimedCompany).slice(0, 120) : null,
  })
  return error ? failure("STORAGE_UNAVAILABLE", "The report could not be submitted. Try again.", 503) : success({ status: "pending" }, 201)
}
