"use client"

import { useTranslations } from "@/components/layout/language"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { FormError } from "@/components/ui/form-field"
import { postJson } from "@/lib/client-api"

export function SaveScan({ token }: { token: string }) {
  const t = useTranslations()
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  async function save() {
    setError("")
    setBusy(true)
    try {
      const { id } = await postJson<{ id: string }>("/api/scans", { token })
      router.push("/dashboard/scans/" + id)
      router.refresh()
    } catch (error) {
      setError(error instanceof Error ? error.message : "The scan could not be saved.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mt-4 grid gap-2">
      <Button type="button" disabled={busy} onClick={save}>{t(busy ? "Please wait" : "Save redacted scan")}</Button>
      <FormError message={t(error)} />
    </div>
  )
}
