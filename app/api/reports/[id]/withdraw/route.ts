import { z } from "zod"
import { accountContext } from "@/lib/auth/server"
import { acceptsOrigin, failure, success } from "@/lib/http"

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!acceptsOrigin(request)) return failure("ORIGIN_REJECTED", "Open JobTrust and try again.", 403)
  const account = await accountContext()
  if (!account) return failure("SESSION_REQUIRED", "Sign in to withdraw a report.", 401)
  const input = z.uuid().safeParse((await params).id)
  if (!input.success) return failure("REPORT_NOT_FOUND", "Report not found.", 404)
  const { data, error } = await account.client.rpc("withdraw_jobtrust_report", { p_report: input.data })
  if (error) return failure("STORAGE_UNAVAILABLE", "The report could not be withdrawn. Try again.", 503)
  return data ? success({ status: "withdrawn" }) : failure("REPORT_NOT_FOUND", "Report not found.", 404)
}
