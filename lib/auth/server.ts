import "server-only"
import { createServerClient } from "@supabase/ssr"
import { redirect } from "next/navigation"
import { signInPath } from "./destination"
import { cookies } from "next/headers"
import { authConfig } from "./config"

export async function authClient() {
  const config = authConfig()
  if (!config) return null
  const cookieStore = await cookies()

  return createServerClient(config.url, config.key, {
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store", signal: AbortSignal.timeout(5_000) }) },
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

export async function accountContext() {
  const client = await authClient()
  if (!client) return null
  try {
    const { data, error } = await client.auth.getUser()
    return error || !data.user?.email_confirmed_at ? null : { client, user: data.user }
  } catch {
    return null
  }
}

export async function currentUser() {
  return (await accountContext())?.user ?? null
}

export async function protectedAccount(destination: string) {
  const account = await accountContext()
  if (!account) redirect(signInPath(destination))
  return account
}
