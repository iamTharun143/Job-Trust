import { createClient } from "@supabase/supabase-js"
import { cookies } from "next/headers"
import { z } from "zod"
import { authConfig } from "@/lib/auth/config"
import { accountContext } from "@/lib/auth/server"
import { serviceClient } from "@/lib/auth/service"
import { acceptsOrigin, failure, readJson, success } from "@/lib/http"
import { scanHandoffCookie } from "@/lib/security/scan-token"

const deleteSchema = z.object({ confirmation: z.literal("DELETE"), password: z.string().min(1).max(128) })

export async function DELETE(request: Request) {
  if (!acceptsOrigin(request)) return failure("ORIGIN_REJECTED", "Open JobTrust and try again.", 403)
  const account = await accountContext()
  if (!account?.user.email) return failure("SESSION_REQUIRED", "Sign in to delete your account.", 401)
  const input = deleteSchema.safeParse(await readJson(request, 2_000))
  if (!input.success) return failure("INVALID_CONFIRMATION", "Enter your password and type DELETE to confirm.", 400)
  const config = authConfig()
  const service = serviceClient()
  if (!config || !service) return failure("STORAGE_UNAVAILABLE", "Account deletion is temporarily unavailable.", 503)

  const reauth = createClient(config.url, config.key, { auth: { persistSession: false, autoRefreshToken: false } })
  const { data, error } = await reauth.auth.signInWithPassword({ email: account.user.email, password: input.data.password })
  if (error?.status === 429) return failure("RATE_LIMITED", "Too many password attempts. Try again later.", 429)
  if (error || data.user?.id !== account.user.id) return failure("REAUTH_FAILED", "Your password could not be confirmed.", 403)
  const removed = await service.auth.admin.deleteUser(account.user.id)
  if (removed.error) {
    await reauth.auth.signOut({ scope: "local" })
    return failure("DELETE_FAILED", "Your account could not be deleted. Try again.", 503)
  }
  await account.client.auth.signOut({ scope: "local" }).catch(() => undefined)
  const store = await cookies()
  store.delete(scanHandoffCookie)
  return success({ deleted: true })
}
