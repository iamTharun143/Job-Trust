import "server-only"
import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import { authConfig } from "./config"

export async function authClient() {
  const config = authConfig()
  if (!config) return null
  const cookieStore = await cookies()

  return createServerClient(config.url, config.key, {
    cookieOptions: { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" },
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (changes) => {
        try {
          for (const { name, value, options } of changes) cookieStore.set(name, value, options)
        } catch {
          // The proxy handles cookie refresh on Server Component requests.
        }
      },
    },
  })
}

export async function currentUser() {
  const client = await authClient()
  if (!client) return null
  try {
    const { data, error } = await client.auth.getUser()
    return error ? null : data.user
  } catch {
    return null
  }
}
