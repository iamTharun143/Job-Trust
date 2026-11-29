"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { Busy } from "@/components/layout/page"
import { Button } from "@/components/ui/button"
import { Input, Textarea } from "@/components/ui/input"
import { FormError, FormField } from "@/components/ui/form-field"
import { sendJson } from "@/lib/client-api"
import type { ReportStatus } from "@/lib/db/reports"
import { moderationSchema } from "@/lib/validation/forms"

export function ReviewForm({ id, status }: { id: string; status: ReportStatus }) {
  const router = useRouter()
  const [action, setAction] = useState(status === "approved" ? "unpublish" : "approve")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")
    const fields = new FormData(event.currentTarget)
    const input = moderationSchema.safeParse({
      action, reason: fields.get("reason"), summary: fields.get("summary") ?? undefined, reviewed: fields.has("reviewed"),
    })
    if (!input.success) {
      setError(input.error.issues[0]?.message ?? "Check the review fields.")
      return
    }
    setBusy(true)
    try {
      await sendJson("/api/admin/reports/" + id, "PATCH", input.data)
      router.refresh()
    } catch (error) {
      setError(error instanceof Error ? error.message : "The review could not be saved.")
      setBusy(false)
    }
  }

  return (
    <form method="post" className="mt-4 grid gap-3" onSubmit={submit}>
      {status === "pending" && <FormField id={id + "-action"} label="Decision">
        <select id={id + "-action"} className="form-control" value={action} onChange={(event) => setAction(event.target.value)}>
          <option value="approve">Approve and publish</option>
          <option value="reject">Reject report</option>
        </select>
      </FormField>}
      <FormField id={id + "-reason"} label="Review reason" hint="Keep names and contact details out of the audit log.">
        <Input id={id + "-reason"} name="reason" maxLength={500} required aria-describedby={id + "-reason-hint"} />
      </FormField>
      {action === "approve" && <>
        <FormField id={id + "-summary"} label="Public summary" hint="Write an anonymous account in your own words. The report narrative remains private.">
          <Textarea id={id + "-summary"} name="summary" rows={4} minLength={30} maxLength={1200} required aria-describedby={id + "-summary-hint"} />
        </FormField>
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" name="reviewed" className="mt-1 size-4 shrink-0" required />
          I removed names, contact information, links and other identifying details.
        </label>
      </>}
      <FormError message={error} />
      <div><Button type="submit" disabled={busy}>{busy ? <Busy label="Saving decision" /> : action === "unpublish" ? "Unpublish summary" : action === "approve" ? "Publish summary" : "Reject report"}</Button></div>
    </form>
  )
}
