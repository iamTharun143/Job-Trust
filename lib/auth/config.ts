import "server-only"

type KeyRole = "anon" | "service_role"

function legacyKeyHasRole(key: string, role: KeyRole) {
  if (!/^[\w-]+\.[\w-]+\.[\w-]+$/u.test(key)) return false
  try {
    const claims = JSON.parse(Buffer.from(key.split(".")[1], "base64url").toString("utf8"))
    return claims?.role === role
  } catch {
    return false
  }
}

function isLoopback(host: string) {
  return ["localhost", "127.0.0.1", "[::1]"].includes(host)
}

export function authConfig() {
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!key || (!/^sb_publishable_[\w-]+$/u.test(key) && !legacyKeyHasRole(key, "anon"))) return null
  try {
    const base = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "")
    if (base.username || base.password || base.search || base.hash || base.pathname !== "/") return null
    if (base.protocol !== "https:" && !(base.protocol === "http:" && isLoopback(base.hostname))) return null
    return { url: base.origin, key }
  } catch {
    return null
  }
}

export function serviceKey() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  return key && (/^sb_secret_[\w-]+$/u.test(key) || legacyKeyHasRole(key, "service_role")) ? key : null
}

export function appOrigin(request: Request) {
  const configured = process.env.APP_BASE_URL
  try {
    const url = new URL(configured || request.url)
    if (configured && url.protocol === "https:") return url.origin
    return process.env.NODE_ENV === "development" && isLoopback(url.hostname) && url.protocol === "http:" ? url.origin : null
  } catch {
    return null
  }
}
