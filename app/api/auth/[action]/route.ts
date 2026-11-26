import { z } from "zod"
import { appOrigin } from "@/lib/auth/config"
import { authClient } from "@/lib/auth/server"
import { authFormSchema, authModes } from "@/lib/auth/schema"
import { failure, readJson, success } from "@/lib/http"

export async function POST(request: Request, { params }: { params: Promise<{ action: string }> }) {
  const { action } = await params
  const origin = appOrigin(request)
  if (!origin || request.headers.get("origin") !== origin || request.headers.get("sec-fetch-site") === "cross-site") {
    return failure("ORIGIN_REJECTED", "Open this form on the JobTrust site and try again.", 403)
  }
  if (action === "logout") {
    const supabase = await authClient()
    if (!supabase) return failure("AUTH_UNAVAILABLE", "Account services are unavailable.", 503)
    const { error } = await supabase.auth.signOut()
    if (error) return failure("SIGNOUT_FAILED", "Could not sign out. Try again.", 503)
    return success({ next: "/" })
  }

  const mode = z.enum(authModes).safeParse(action)
  if (!mode.success) return failure("NOT_FOUND", "This account action is unavailable.", 404)
  const payload = authFormSchema(mode.data).safeParse(await readJson(request, 3000))
  if (!payload.success) return failure("INVALID_ACCOUNT_INPUT", "Check the fields and try again.", 400)
  const supabase = await authClient()
  if (!supabase) return failure("AUTH_UNAVAILABLE", "Account services are unavailable until Supabase is configured.", 503)
  const { email, password } = payload.data

  try {
    switch (mode.data) {
      case "login": {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) return failure("SIGNIN_FAILED", "Could not sign in. Check your email, password and email confirmation.", 401)
        return success({ next: "/dashboard" })
      }
      case "register": {
        const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: origin + "/auth/callback" } })
        if (error) return failure("REGISTRATION_FAILED", "Could not start registration. Check the email and password or try again later.", 400)
        if (data.session) return success({ next: "/dashboard" })
        return success({ message: "Check your inbox for a confirmation link." }, 202)
      }
      case "forgot-password": {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: origin + "/auth/callback?flow=recovery" })
        if (error) return failure("RECOVERY_FAILED", "Could not request a reset link. Try again later.", 503)
        return success({ message: "If an account exists, a password reset link will be sent to that address." }, 202)
      }
      case "reset-password": {
        const { data } = await supabase.auth.getUser()
        if (!data.user) return failure("SESSION_REQUIRED", "Open a new password reset link to continue.", 401)
        const { error } = await supabase.auth.updateUser({ password })
        if (error) return failure("PASSWORD_FAILED", "Could not set the new password. Request a fresh link and try again.", 400)
        return success({ next: "/dashboard" })
      }
    }
  } catch {
    return failure("AUTH_UNAVAILABLE", "Account services could not be reached. Try again later.", 503)
  }
}
