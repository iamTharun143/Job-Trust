"use client"

import { useTranslations } from "@/components/layout/language"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { FormError, FormField } from "@/components/ui/form-field"
import { sendJson } from "@/lib/client-api"

export function DeleteAccount() {
  const t = useTranslations()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  async function remove(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    setError("")
    setBusy(true)
    try {
      await sendJson("/api/me", "DELETE", { password: fields.get("password"), confirmation: fields.get("confirmation") })
      router.replace("/login")
      router.refresh()
    } catch (error) {
      setError(error instanceof Error ? error.message : "Account deletion failed.")
      setBusy(false)
    }
  }

  return (
    <section className="panel p-5 sm:p-6">
      <h2 className="text-xl font-extrabold">{t("Delete account")}</h2>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">{t("This permanently removes your account, saved scans, and submitted reports. Related public summaries are removed. Moderation history can remain with its account and report references cleared.")}</p>
      {open ? (
        <form method="post" className="mt-4 grid max-w-md gap-4" onSubmit={remove}>
          <FormField id="delete-password" label={t("Current password")}><Input id="delete-password" name="password" type="password" autoComplete="current-password" required maxLength={128} /></FormField>
          <FormField id="delete-confirmation" label={t("Type DELETE to confirm")}><Input id="delete-confirmation" name="confirmation" autoComplete="off" required pattern="DELETE" /></FormField>
          <FormError message={t(error)} />
          <div className="flex flex-wrap gap-2">
            <Button type="submit" variant="destructive" disabled={busy}>{t(busy ? "Deleting account" : "Permanently delete account")}</Button>
            <Button type="button" variant="secondary" disabled={busy} onClick={() => { setOpen(false); setError("") }}>{t("Cancel")}</Button>
          </div>
        </form>
      ) : <Button className="mt-4" variant="secondary" type="button" onClick={() => setOpen(true)}>{t("Delete my account")}</Button>}
    </section>
  )
}
