import { NextResponse } from "next/server"
import { appOrigin } from "@/lib/auth/config"
import { authClient } from "@/lib/auth/server"
import { failure } from "@/lib/http"

export async function GET(request: Request) {
  const origin = appOrigin(request)
  if (!origin) return failure("CALLBACK_UNAVAILABLE", "The account callback origin is unavailable.", 503)
  const params = new URL(request.url).searchParams
  const code = params.get("code")
  const client = await authClient()

  if (code && client) {
    try {
      const { error } = await client.auth.exchangeCodeForSession(code)
      if (!error) return NextResponse.redirect(new URL(params.get("flow") === "recovery" ? "/reset-password" : "/dashboard", origin))
    } catch {
      // Redirect to the form so the user can request a new link.
    }
  }
  return NextResponse.redirect(new URL("/login?callback=failed", origin))
}
