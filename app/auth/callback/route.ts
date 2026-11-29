import { NextResponse } from "next/server"
import { appOrigin } from "@/lib/auth/config"
import { authClient } from "@/lib/auth/server"
import { failure } from "@/lib/http"
import { restoreAccountLocale } from "@/lib/i18n/server"
import { allowRecovery, clearRecovery } from "@/lib/security/recovery"

export async function GET(request: Request) {
  const origin = appOrigin(request)
  if (!origin) return failure("CALLBACK_UNAVAILABLE", "The account callback origin is unavailable.", 503)
  const query = new URL(request.url).searchParams
  const code = query.get("code")
  const flowId = query.get("sb_flow_id")
  const failed = query.get("flow") === "recovery" ? "/forgot-password?callback=failed" : "/login?callback=failed"
  const client = await authClient()

  if (code && client) {
    try {
      const { data, error } = await client.auth.exchangeCodeForSession(code, flowId ? { flowId } : undefined)
      if (!error && data.user?.email_confirmed_at) {
        await clearRecovery()
        await restoreAccountLocale(client, data.user.id)
        // The PKCE exchange returns the stored flow with the session payload.
        if (!("redirectType" in data) || data.redirectType !== "recovery") return NextResponse.redirect(new URL("/dashboard", origin))
        if (await allowRecovery(data.user.id)) return NextResponse.redirect(new URL("/reset-password", origin))
        await client.auth.signOut({ scope: "local" })
      }
    } catch {
      // Redirect to the form so the user can request a new link.
    }
  }
  return NextResponse.redirect(new URL(failed, origin))
}
