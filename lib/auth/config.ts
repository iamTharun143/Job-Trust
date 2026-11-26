import "server-only"
import { z } from "zod"

const schema = z.object({
  url: z.url({ protocol: /^https?$/ }),
  key: z.string().min(12),
})

export function authConfig() {
  const config = schema.safeParse({
    url: process.env.NEXT_PUBLIC_SUPABASE_URL,
    key: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  })
  return config.success ? config.data : null
}

export function appOrigin(request: Request) {
  const configured = process.env.APP_BASE_URL
  try {
    const url = new URL(configured || request.url)
    const loopback = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)
    if (configured && url.protocol === "https:") return url.origin
    return process.env.NODE_ENV === "development" && loopback && url.protocol === "http:" ? url.origin : null
  } catch {
    return null
  }
}
