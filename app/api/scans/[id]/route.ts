import { z } from "zod"
import { accountContext } from "@/lib/auth/server"
import { scanDetail } from "@/lib/db/scans"
import { acceptsOrigin, failure, success } from "@/lib/http"

type Context = { params: Promise<{ id: string }> }

export async function GET(_request: Request, context: Context) {
  const account = await accountContext()
  if (!account) return failure("SESSION_REQUIRED", "Sign in to view saved scans.", 401)
  const id = z.uuid().safeParse((await context.params).id)
  if (!id.success) return failure("SCAN_NOT_FOUND", "Saved scan not found.", 404)
  const { data, error } = await scanDetail(account.client, account.user.id, id.data)
  if (error) return failure("STORAGE_UNAVAILABLE", "Saved scans are temporarily unavailable.", 503)
  return data ? success(data) : failure("SCAN_NOT_FOUND", "Saved scan not found.", 404)
}

export async function DELETE(request: Request, context: Context) {
  if (!acceptsOrigin(request)) return failure("ORIGIN_REJECTED", "Open JobTrust and try again.", 403)
  const account = await accountContext()
  if (!account) return failure("SESSION_REQUIRED", "Sign in to delete saved scans.", 401)
  const id = z.uuid().safeParse((await context.params).id)
  if (!id.success) return failure("SCAN_NOT_FOUND", "Saved scan not found.", 404)
  const { data, error } = await account.client.from("scans").delete()
    .eq("id", id.data).eq("user_id", account.user.id).select("id").maybeSingle()
  if (error) return failure("STORAGE_UNAVAILABLE", "The scan could not be deleted. Try again.", 503)
  return data ? success({ deleted: true }) : failure("SCAN_NOT_FOUND", "Saved scan not found.", 404)
}
