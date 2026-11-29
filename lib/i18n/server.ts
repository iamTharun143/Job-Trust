import "server-only"

import type { SupabaseClient } from "@supabase/supabase-js"
import { cache } from "react"
import { cookies } from "next/headers"
import { translator, type Locale } from "./messages"

export const localeCookie = "jobtrust_locale"
export const currentLocale = cache(async (): Promise<Locale> =>
  (await cookies()).get(localeCookie)?.value === "ta" ? "ta" : "en",
)

export async function getTranslations() {
  return translator(await currentLocale())
}

export async function setLocaleCookie(locale: Locale) {
  const store = await cookies()
  store.set(localeCookie, locale, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 31_536_000 })
}
export async function restoreAccountLocale(client: SupabaseClient, userId: string) {
  if ((await cookies()).has(localeCookie)) return
  const { data } = await client.from("profiles").select("locale").eq("user_id", userId).maybeSingle()
  if (data?.locale === "ta" || data?.locale === "en") await setLocaleCookie(data.locale)
}
