import { NextResponse, type NextRequest } from "next/server"
import { createServerClient } from "@supabase/ssr"
import { authConfig } from "@/lib/auth/config"
import { signInPath } from "@/lib/auth/destination"
import { failure } from "@/lib/http"

const publicPaths = new Set([
  "/about", "/login", "/register", "/forgot-password", "/reset-password", "/verify-email",
  "/check-email", "/password-reset-success", "/privacy", "/terms", "/auth/callback", "/api/locale", "/api/health",
])
const publicAuth = /^\/api\/auth\/(login|register|forgot-password|reset-password|resend-verification|logout)$/

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  if (publicPaths.has(pathname) || publicAuth.test(pathname)) return NextResponse.next()
  let response = NextResponse.next({ request })
  const config = authConfig()
  let verified = false
  let unverified = false
  const hasSession = request.cookies.getAll().some(({ name }) => /^sb-.+-auth-token(?:\.\d+)?$/.test(name))
  if (config && hasSession) {
    const supabase = createServerClient(config.url, config.key, {
      global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store", signal: AbortSignal.timeout(5_000) }) },
      cookieOptions: { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" },
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (changes) => {
          for (const { name, value } of changes) request.cookies.set(name, value)
          response = NextResponse.next({ request })
          for (const { name, value, options } of changes) response.cookies.set(name, value, options)
        },
      },
    })
    try {
      const { data, error } = await supabase.auth.getUser()
      verified = !error && Boolean(data.user?.email_confirmed_at)
      unverified = !error && Boolean(data.user && !data.user.email_confirmed_at)
    } catch {
      // A session that cannot be verified must never grant access.
    }
  }

  let result = response
  if (pathname === "/") {
    result = NextResponse.redirect(new URL(verified ? "/dashboard" : "/login", request.url))
  } else if (!verified) {
    result = pathname.startsWith("/api/")
      ? unverified
        ? failure("EMAIL_UNCONFIRMED", "Confirm your email to continue.", 403)
        : failure("SESSION_REQUIRED", "Sign in to continue.", 401)
      : NextResponse.redirect(new URL(unverified ? "/verify-email" : signInPath(pathname + request.nextUrl.search) + (config && hasSession ? "&session=expired" : ""), request.url))
  }
  if (result !== response) {
    for (const cookie of response.cookies.getAll()) result.cookies.set(cookie)
  }
  result.headers.set("Cache-Control", "private, no-store")
  return result
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon\\.ico$|icon\\.svg$|robots\\.txt$|sitemap\\.xml$).*)"] }
