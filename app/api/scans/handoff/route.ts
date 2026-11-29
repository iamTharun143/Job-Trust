import { currentUser } from "@/lib/auth/server"
import { z } from "zod"
import { cookies } from "next/headers"
import { acceptsOrigin, failure, readJson, success } from "@/lib/http"
import { maxScanTokenLength, readScanToken, scanHandoffCookie, scanHandoffMaxAge } from "@/lib/security/scan-token"

const schema = z.object({ token: z.string().min(1).max(maxScanTokenLength) })

export async function POST(request: Request) {
  const user = await currentUser()
  if (!user) return failure("SESSION_REQUIRED", "Sign in to continue.", 401)
  if (!acceptsOrigin(request)) return failure("ORIGIN_REJECTED", "Open JobTrust and try again.", 403)
  const payload = schema.safeParse(await readJson(request, maxScanTokenLength + 100))
  const claims = payload.success ? readScanToken(payload.data.token, user.id) : null
  if (!payload.success || !claims) return failure("INVALID_SCAN_TOKEN", "Run a new scan before signing in to save.", 400)
  const store = await cookies()
  store.set(scanHandoffCookie, payload.data.token, {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax",
    maxAge: Math.min(scanHandoffMaxAge, Math.ceil((claims.expires - Date.now()) / 1000)), path: "/",
  })
  return success({ next: "/login" })
}
