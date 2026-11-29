import { afterEach, describe, expect, it, vi } from "vitest"
import { authConfig, serviceKey } from "@/lib/auth/config"
import { accountDestination } from "@/lib/auth/destination"

const url = "https://fictional-project.example"
const publishable = "sb_publishable_fictional-test-key"
const secret = "sb_secret_fictional-test-key"

afterEach(() => vi.unstubAllEnvs())

describe("Supabase key separation", () => {
  it("accepts a publishable key and a separate server secret", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", url)
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", publishable)
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", secret)
    expect(authConfig()).toEqual({ url, key: publishable })
    expect(serviceKey()).toBe(secret)
  })

  it("rejects elevated keys in public config, including legacy service JWTs", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", url)
    const payload = Buffer.from(JSON.stringify({ role: "service_role" })).toString("base64url")
    for (const wrong of [secret, "header." + payload + ".signature"]) {
      vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", wrong)
      expect(authConfig()).toBeNull()
    }
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", publishable)
    expect(serviceKey()).toBeNull()
  })

  it("rejects non-local plaintext endpoints and URLs carrying credentials", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", publishable)
    for (const wrong of ["http://remote.example", "https://user:pass@remote.example", "https://remote.example/api"]) {
      vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", wrong)
      expect(authConfig()).toBeNull()
    }
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://127.0.0.1:54321")
    expect(authConfig()?.url).toBe("http://127.0.0.1:54321")
  })
})

describe("post-login destination", () => {
  it("restores private routes and defaults to dashboard for other inputs", () => {
    expect(accountDestination("/reports/new")).toBe("/reports/new")
    expect(accountDestination("/dashboard/scans/00000000-0000-4000-8000-000000000021")).toContain("/dashboard/scans/")
    for (const value of ["https://foreign.example", "//foreign.example", "/\\foreign.example", "/api/auth/logout", "/dashboard/../admin", ["/admin"]]) {
      expect(accountDestination(value)).toBe("/dashboard")
    }
  })
})
