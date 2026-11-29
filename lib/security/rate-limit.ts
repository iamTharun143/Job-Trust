import "server-only"

import { createHmac } from "node:crypto"
import { isIP } from "node:net"
import { serviceClient } from "@/lib/auth/service"
import { failure } from "@/lib/http"

type LimitRow = { allowed: boolean; retry_after: number }
type ServiceClient = NonNullable<ReturnType<typeof serviceClient>>

async function consume(client: ServiceClient, secret: string, bucket: string, limit: number, signal?: AbortSignal) {
  const key = createHmac("sha256", secret).update(bucket).digest("hex")
  const query = client.rpc("consume_jobtrust_limit", { p_key: key, p_limit: limit })
  if (signal) query.abortSignal(signal)
  const { data, error } = await query.single<LimitRow>()
  return error ? null : data
}

export function hasSharedLimiter() {
  return Boolean(serviceClient() && (process.env.RATE_LIMIT_KEY_SECRET?.length ?? 0) >= 32)
}

export async function guardRate(request: Request, action: "scan" | "verify", userId?: string) {
  const client = serviceClient()
  const secret = process.env.RATE_LIMIT_KEY_SECRET
  if (!client || !secret || secret.length < 32) {
    return process.env.NODE_ENV === "development" ? null :
      failure("LIMITER_UNAVAILABLE", "Screening is temporarily unavailable. Try again later.", 503)
  }

  // Outside a trusted Vercel proxy all anonymous traffic shares a bucket.
  const forwarded = process.env.VERCEL === "1" ? request.headers.get("x-vercel-forwarded-for")?.split(",")[0].trim() : undefined
  const anonymous = forwarded && isIP(forwarded) ? forwarded : "anonymous"
  const subject = userId ? "account:" + userId : "guest:" + anonymous
  const data = await consume(client, secret, action + ":" + subject, userId ? 30 : 12)
  if (!data) {
    return process.env.NODE_ENV === "development" ? null :
      failure("LIMITER_UNAVAILABLE", "Screening is temporarily unavailable. Try again later.", 503)
  }
  if (data.allowed) return null
  const response = failure("RATE_LIMITED", "Too many checks. Wait a moment and try again.", 429)
  response.headers.set("Retry-After", String(data.retry_after))
  return response
}

const aiMinuteLimit = 3
let aiWindow = { minute: -1, count: 0 }

export async function reserveAiRequest(signal: AbortSignal): Promise<"allowed" | "rate_limited" | "unconfigured"> {
  const client = serviceClient()
  const secret = process.env.RATE_LIMIT_KEY_SECRET
  if (client && secret && secret.length >= 32) {
    const data = await consume(client, secret, "groq:global", aiMinuteLimit, signal)
    if (data) return data.allowed ? "allowed" : "rate_limited"
  }
  if (process.env.NODE_ENV !== "development") return "unconfigured"

  const minute = Math.floor(Date.now() / 60_000)
  if (aiWindow.minute !== minute) aiWindow = { minute, count: 0 }
  if (aiWindow.count >= aiMinuteLimit) return "rate_limited"
  aiWindow.count += 1
  return "allowed"
}
export async function guardAuthEmail(request: Request, email: string) {
  const client = serviceClient()
  const secret = process.env.RATE_LIMIT_KEY_SECRET
  if (!client || !secret || secret.length < 32) {
    return failure("LIMITER_UNAVAILABLE", "Email requests are temporarily unavailable. Try again later.", 503)
  }
  const forwarded = process.env.VERCEL === "1" ? request.headers.get("x-vercel-forwarded-for")?.split(",")[0].trim() : undefined
  const network = forwarded && isIP(forwarded) ? forwarded : "shared"
  const signal = AbortSignal.timeout(5_000)
  for (const [bucket, limit] of [["auth:email:" + email.trim().toLowerCase(), 2], ["auth:network:" + network, 15]] as const) {
    const data = await consume(client, secret, bucket, limit, signal)
    if (!data) return failure("LIMITER_UNAVAILABLE", "Email requests are temporarily unavailable. Try again later.", 503)
    if (data.allowed) continue
    const response = failure("RATE_LIMITED", "Too many requests. Wait a moment and try again.", 429)
    response.headers.set("Retry-After", String(data.retry_after))
    return response
  }
  return null
}
