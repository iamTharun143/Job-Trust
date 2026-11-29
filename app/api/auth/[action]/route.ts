import { z } from "zod"
import { cookies } from "next/headers"
import { restoreAccountLocale } from "@/lib/i18n/server"
import { clearRecovery, recoveryAllowed } from "@/lib/security/recovery"
import { guardAuthEmail } from "@/lib/security/rate-limit"
import { scanHandoffCookie } from "@/lib/security/scan-token"
import { accountDestination } from "@/lib/auth/destination"
import { appOrigin } from "@/lib/auth/config"
import { authClient } from "@/lib/auth/server"
import { authFormSchema, authModes } from "@/lib/auth/schema"
import { failure, readJson, success } from "@/lib/http"

function emailError(error: { status?: number; name?: string } | null) {
  if (error?.status === 429) return failure("RATE_LIMITED", "Too many requests. Wait a moment and try again.", 429)
  if (error?.name === "AuthRetryableFetchError" || (error?.status ?? 0) >= 500) {
    return failure("AUTH_UNAVAILABLE", "Account services could not be reached. Try again later.", 503)
  }
  return null
}

async function endSession(client: NonNullable<Awaited<ReturnType<typeof authClient>>>) {
  try {
    const { error } = await client.auth.signOut({ scope: "local" })
    if (!error) return
  } catch {
    // Remove the browser's session cookies if the provider cannot be reached.
  }
  const store = await cookies()
  for (const { name } of store.getAll()) {
    if (/^sb-.+-auth-token(?:\.\d+)?$/.test(name)) store.delete(name)
  }
}

export async function POST(request: Request, { params }: { params: Promise<{ action: string }> }) {
  const { action } = await params
  const origin = appOrigin(request)
  if (!origin || request.headers.get("origin") !== origin || request.headers.get("sec-fetch-site") === "cross-site") {
    return failure("ORIGIN_REJECTED", "Open this form on the JobTrust site and try again.", 403)
  }
  if (action === "logout") {
    const supabase = await authClient()
    if (!supabase) return failure("AUTH_UNAVAILABLE", "Account services are unavailable.", 503)
    await endSession(supabase)
    const store = await cookies()
    store.delete(scanHandoffCookie)
    await clearRecovery()
    return success({ next: "/login" })
  }

  const mode = z.enum(authModes).safeParse(action)
  if (!mode.success) return failure("NOT_FOUND", "This account action is unavailable.", 404)
  const body = z.object({}).passthrough().safeParse(await readJson(request, 3000))
  const payload = authFormSchema(mode.data).and(z.object({ next: z.string().max(120).optional() })).safeParse(body.success ? { email: "", password: "", confirmation: "", name: "", terms: false, ...body.data } : null)
  if (!payload.success) return failure("INVALID_ACCOUNT_INPUT", "Check the fields and try again.", 400)
  const supabase = await authClient()
  if (!supabase) return failure("AUTH_UNAVAILABLE", "Account services are unavailable until Supabase is configured.", 503)
  const { email, password, name } = payload.data

  try {
    switch (mode.data) {
      case "login": {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password })
        if (error?.code === "email_not_confirmed" || (!error && data.user && !data.user.email_confirmed_at)) {
          if (data.session) await endSession(supabase)
          return failure("EMAIL_UNCONFIRMED", "Confirm your email before signing in.", 403)
        }
        const provider = emailError(error)
        if (provider) return provider
        if (error || !data.user) return failure("SIGNIN_FAILED", "The email or password is incorrect.", 401)
        await clearRecovery()
        await restoreAccountLocale(supabase, data.user.id)
        return success({ next: accountDestination(payload.data.next) })
      }
      case "register": {
        const { data, error } = await supabase.auth.signUp({
          email, password, options: { data: { display_name: name }, emailRedirectTo: origin + "/auth/callback" },
        })
        if (error) {
          const provider = emailError(error)
          if (provider) return provider
          return failure("REGISTRATION_FAILED", "Could not start registration. Check the email and password or try again later.", 400)
        }
        if (data.session) {
          await endSession(supabase)
          return failure("CONFIRMATION_REQUIRED", "Registration requires email confirmation. Contact JobTrust support.", 503)
        }
        return success({ next: "/verify-email" }, 202)
      }
      case "resend-verification": {
        const limited = await guardAuthEmail(request, email)
        if (limited) return limited
        const { error } = await supabase.auth.resend({ type: "signup", email, options: { emailRedirectTo: origin + "/auth/callback" } })
        return emailError(error) ?? success({ message: "If your account needs confirmation, a verification link will be sent." }, 202)
      }
      case "forgot-password": {
        const limited = await guardAuthEmail(request, email)
        if (limited) return limited
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: origin + "/auth/callback?flow=recovery" })
        return emailError(error?.status === 429 && error.code !== "over_request_rate_limit" ? null : error) ?? success({ next: "/check-email" }, 202)
      }
      case "reset-password": {
        const { data } = await supabase.auth.getUser()
        if (!data.user?.email_confirmed_at || !(await recoveryAllowed(data.user.id))) return failure("SESSION_REQUIRED", "Open a new password reset link to continue.", 401)
        const { error } = await supabase.auth.updateUser({ password })
        if (error) return failure("PASSWORD_FAILED", "Could not set the new password. Request a fresh link and try again.", 400)
        await clearRecovery()
        await endSession(supabase)
        return success({ next: "/password-reset-success" })
      }
    }
  } catch {
    return failure("AUTH_UNAVAILABLE", "Account services could not be reached. Try again later.", 503)
  }
}
