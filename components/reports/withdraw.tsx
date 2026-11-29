"use client"

import { useTranslations } from "@/components/layout/language"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { FormError } from "@/components/ui/form-field"
import { postJson } from "@/lib/client-api"

export function WithdrawReport({ id }: { id: string }) {
  const t = useTranslations()
  const router = useRouter()
  const [confirm, setConfirm] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  async function withdraw() {
    setError("")
    setBusy(true)
    try {
      await postJson("/api/reports/" + id + "/withdraw", {})
      router.refresh()
    } catch (error) {
      setError(error instanceof Error ? error.message : "The report could not be withdrawn.")
      setBusy(false)
    }
  }

  return (
    <div>
      {confirm ? (
        <div className="flex flex-wrap gap-2">
          <Button size="sm" type="button" variant="destructive" disabled={busy} onClick={withdraw}>{t("Confirm withdrawal")}</Button>
          <Button size="sm" type="button" variant="secondary" disabled={busy} onClick={() => setConfirm(false)}>{t("Cancel")}</Button>
        </div>
      ) : <Button size="sm" variant="secondary" type="button" onClick={() => setConfirm(true)}>{t("Withdraw report")}</Button>}
      <FormError message={t(error)} />
    </div>
  )
}
