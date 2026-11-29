"use client"

import { useTranslations } from "@/components/layout/language"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { FormError } from "@/components/ui/form-field"
import { sendJson } from "@/lib/client-api"

export function SavedScanControls({ id, exportText }: { id: string; exportText?: string }) {
  const t = useTranslations()
  const router = useRouter()
  const [confirm, setConfirm] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  function download() {
    if (!exportText) return
    const url = URL.createObjectURL(new Blob([exportText], { type: "text/plain;charset=utf-8" }))
    const link = document.createElement("a")
    link.href = url
    link.download = "jobtrust-scan.txt"
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1_000)
  }

  async function remove() {
    setBusy(true)
    setError("")
    try {
      await sendJson("/api/scans/" + id, "DELETE")
      if (exportText) router.replace("/dashboard")
      else setConfirm(false)
      router.refresh()
    } catch (error) {
      setError(error instanceof Error ? error.message : "The scan could not be deleted.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className={exportText ? "mt-4 grid gap-2" : "grid gap-2"}>
      <div className="flex flex-wrap gap-2">
        {exportText && <Button type="button" variant="secondary" onClick={download}>{t("Download redacted text")}</Button>}
        {confirm ? <>
          <Button type="button" variant="destructive" disabled={busy} onClick={remove}>{t("Confirm delete")}</Button>
          <Button type="button" variant="ghost" disabled={busy} onClick={() => setConfirm(false)}>{t("Cancel")}</Button>
        </> : <Button type="button" size={exportText ? "default" : "sm"} variant="secondary" onClick={() => setConfirm(true)}>{t("Delete scan")}</Button>}
      </div>
      {confirm && <p role="status" className="text-sm text-muted-foreground">{t("Deleting removes this scan from your account.")}</p>}
      <FormError message={t(error)} />
    </div>
  )
}
