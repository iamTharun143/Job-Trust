"use client"

import { useTranslations } from "@/components/layout/language"

import Link from "next/link"
import { useState } from "react"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { ChevronDown } from "lucide-react"
import type { z } from "zod"
import { reportCategories, reportSchema } from "@/lib/validation/forms"
import { Button } from "@/components/ui/button"
import { Input, Textarea } from "@/components/ui/input"
import { FormError, FormField } from "@/components/ui/form-field"
import { Busy, Notice } from "@/components/layout/page"

import { postJson } from "@/lib/client-api"

type FormValues = z.infer<typeof reportSchema>

export function ReportForm() {
  const t = useTranslations()
  const [done, setDone] = useState(false)
  const [requestError, setRequestError] = useState("")
  const { register, control, reset, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(reportSchema), defaultValues: { narrative: "", consent: false },
  })
  const narrative = useWatch({ control, name: "narrative" })

  const submit = handleSubmit(async (values) => {
    setRequestError("")
    setDone(false)
    try {
      await postJson("/api/reports", values)
      reset()
      setDone(true)
    } catch (error) {
      setRequestError(error instanceof Error ? error.message : "The report could not be sent.")
    }
  })

  return (
    <form method="post" className="panel grid gap-4 p-5 sm:p-7" onSubmit={submit} noValidate aria-label="Private report form">
      <Notice title={t("Private until reviewed")}>{t("Describe what happened in your own words. Leave out names, links, contact information and financial details. A moderator reviews what can be shared.")}</Notice>
      <FormField id="report-category" label={t("Category")} error={t(errors.category?.message ?? "")}>
        <div className="relative"><select id="report-category" className="form-control appearance-none pr-9" defaultValue="" aria-invalid={Boolean(errors.category)} aria-describedby={errors.category ? "report-category-error" : undefined} {...register("category")}>
          <option value="">{t("Choose a category")}</option>
          {reportCategories.map((option) => <option key={option} value={option}>{t(option)}</option>)}
        </select><ChevronDown className="pointer-events-none absolute right-3 top-3.5 size-4 text-muted-foreground" aria-hidden /></div>
      </FormField>
      <FormField id="report-narrative" label={t("What happened?")} hint={(narrative?.length ?? 0) + " / 2,000 characters"} error={t(errors.narrative?.message ?? "")}>
        <Textarea id="report-narrative" rows={5} maxLength={2000} aria-invalid={Boolean(errors.narrative)} aria-describedby={errors.narrative ? "report-narrative-error report-narrative-hint" : "report-narrative-hint"} {...register("narrative")} />
      </FormField>
      <FormField id="report-company" label={t("Claimed company (optional)")} hint={t("Visible only to the review team.")} error={t(errors.claimedCompany?.message ?? "")}>
          <Input id="report-company" maxLength={120} aria-describedby={errors.claimedCompany ? "report-company-error report-company-hint" : "report-company-hint"} {...register("claimedCompany")} />
      </FormField>
      <div>
        <label className="flex items-start gap-2.5 text-sm leading-6">
          <input type="checkbox" className="mt-1 size-4 shrink-0 accent-primary" aria-invalid={Boolean(errors.consent)} aria-describedby={errors.consent ? "report-consent-error" : undefined} {...register("consent")} />
          {t("I removed personal and financial information.")}
        </label>
        {errors.consent && <p className="form-error mt-1" id="report-consent-error" role="alert">{t(errors.consent.message ?? "")}</p>}
      </div>
      <FormError message={t(requestError)} />
      <div><Button type="submit" disabled={isSubmitting || done}>{isSubmitting ? <Busy label={t("Sending report")} /> : t("Submit private report")}</Button></div>
      {done && <div role="status"><Notice title={t("Report submitted")}>{t("Your report is awaiting review.")} <Link className="inline-link" href="/dashboard/reports">{t("View report status")}</Link></Notice></div>}
    </form>
  )
}
