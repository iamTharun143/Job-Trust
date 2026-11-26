import { NextResponse, type NextRequest } from "next/server"
import { createServerClient } from "@supabase/ssr"
import { authConfig } from "@/lib/auth/config"

export async function proxy(request: NextRequest) {
  const config = authConfig()
  if (!config) return NextResponse.next()
  let response = NextResponse.next({ request })

  const supabase = createServerClient(config.url, config.key, {
    cookieOptions: { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" },
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (changes) => {
        for (const { name, value } of changes) request.cookies.set(name, value)
        response = NextResponse.next({ request })
        for (const { name, value, options } of changes) response.cookies.set(name, value, options)
        if (changes.length) response.headers.set("Cache-Control", "private, no-store")
      },
    },
  })
  try {
    await supabase.auth.getClaims()
  } catch {
    // Protected screens still validate identity and handle unavailable sessions.
  }
  return response
}

export const config = { matcher: ["/dashboard/:path*", "/settings", "/admin", "/reports/new", "/reset-password"] }
