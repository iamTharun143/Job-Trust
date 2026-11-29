import { accountContext } from "@/lib/auth/server"
import { listOwnReports } from "@/lib/db/reports"
import { failure, success } from "@/lib/http"
import { reportPageSchema } from "@/lib/validation/forms"

export async function GET(request: Request) {
  const account = await accountContext()
  if (!account) return failure("SESSION_REQUIRED", "Sign in to view your reports.", 401)
  const page = reportPageSchema.safeParse(new URL(request.url).searchParams.get("page") ?? 1)
  if (!page.success) return failure("INVALID_PAGE", "Choose a valid page.", 400)
  const { data, count, error } = await listOwnReports(account.client, account.user.id, page.data)
  if (error) return failure("STORAGE_UNAVAILABLE", "Your reports are temporarily unavailable.", 503)
  return success({ reports: data, count, page: page.data })
}
