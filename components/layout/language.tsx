"use client"

import { createContext, useContext, useState, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { sendJson } from "@/lib/client-api"
import { translator, type Locale } from "@/lib/i18n/messages"

const LocaleContext = createContext<Locale>("en")

export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>
}

export function useTranslations() {
  return translator(useContext(LocaleContext))
}

export function LanguageToggle() {
  const locale = useContext(LocaleContext)
  const t = translator(locale)
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const next = locale === "ta" ? "en" : "ta"

  async function change() {
    setBusy(true)
    try {
      await sendJson("/api/locale", "PATCH", { locale: next })
      router.refresh()
    } catch {
      toast.error(t("Language could not be changed. Try again."))
    } finally {
      setBusy(false)
    }
  }

  return <Button variant="ghost" type="button" className="min-w-11 px-2" lang={next} onClick={change} disabled={busy} aria-label={next === "ta" ? "தமிழ் — Switch to Tamil" : "English — Switch to English"}>
    {next === "ta" ? "தமிழ்" : "English"}
  </Button>
}
