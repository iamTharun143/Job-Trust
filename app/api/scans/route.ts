import { z } from "zod"
import { cookies } from "next/headers"
import { accountContext } from "@/lib/auth/server"
import { serviceClient } from "@/lib/auth/service"
import { listScans } from "@/lib/db/scans"
import { acceptsOrigin, failure, readJson, success } from "@/lib/http"
import { maxScanTokenLength, readScanToken, scanHandoffCookie } from "@/lib/security/scan-token"

const requestSchema = z.object({ token: z.string().min(1).max(maxScanTokenLength) })
const pageSchema = z.coerce.number().int().min(1).max(1000)

export async function GET(request: Request) {
  const account = await accountContext()
  if (!account) return failure("SESSION_REQUIRED", "Sign in to view saved scans.", 401)
  const page = pageSchema.safeParse(new URL(request.url).searchParams.get("page") ?? 1)
  if (!page.success) return failure("INVALID_PAGE", "Choose a valid page.", 400)
  const { data, count, error } = await listScans(account.client, account.user.id, page.data)
  if (error) return failure("STORAGE_UNAVAILABLE", "Saved scans are temporarily unavailable.", 503)
  return success({ scans: data, count, page: page.data })
}

export async function POST(request: Request) {
  if (!acceptsOrigin(request)) return failure("ORIGIN_REJECTED", "Open JobTrust and try again.", 403)
  const account = await accountContext()
  if (!account) return failure("SESSION_REQUIRED", "Sign in to save the scan.", 401)
  if (!account.user.email_confirmed_at) return failure("EMAIL_UNCONFIRMED", "Confirm your email before saving scans.", 403)
  const service = serviceClient()
  if (!service) return failure("STORAGE_UNAVAILABLE", "Scan saving is temporarily unavailable.", 503)
  const input = requestSchema.safeParse(await readJson(request, maxScanTokenLength + 100))
  if (!input.success) return failure("INVALID_SCAN_TOKEN", "Run a new scan before saving.", 400)
  const claims = readScanToken(input.data.token, account.user.id)
  if (!claims) return failure("INVALID_SCAN_TOKEN", "This scan has expired or cannot be saved. Run a new scan.", 400)
  const { data: id, error } = await service.rpc("save_jobtrust_scan", {
    p_user: account.user.id, p_token: claims.id, p_expiry: new Date(claims.expires).toISOString(), p_result: claims.result,
  }).returns<string | null>()
  if (error) return failure(error.code === "22023" ? "INVALID_SCAN_TOKEN" : "STORAGE_UNAVAILABLE",
    error.code === "22023" ? "This scan has expired. Run a new scan." : "The scan could not be saved. Try again.",
    error.code === "22023" ? 400 : 503,
  )
  if (!id) return failure("SCAN_ALREADY_CLAIMED", "This scan can no longer be saved.", 409)
  const store = await cookies()
  if (store.get(scanHandoffCookie)?.value === input.data.token) store.delete(scanHandoffCookie)
  return success({ id })
}
