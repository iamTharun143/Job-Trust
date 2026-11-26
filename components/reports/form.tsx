"use client"

import { useState } from "react"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { ChevronDown, ClipboardPaste } from "lucide-react"
import type { z } from "zod"
import { reportCategories, reportSchema } from "@/lib/validation/forms"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/input"
import { FormField } from "@/components/ui/form-field"
import { Notice } from "@/components/layout/page"

type FormValues = z.infer<typeof reportSchema>

export function PreviewReportForm() {
  const [done, setDone] = useState(false)
  const { register, control, setValue, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(reportSchema), defaultValues: { narrative: "", consent: false },
  })
  const narrative = useWatch({ control, name: "narrative" })

  return (
    <form className="panel grid gap-4 p-5 sm:p-7" onSubmit={handleSubmit(() => setDone(true))} noValidate aria-label="Fictional report form">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div><h2 className="text-xl font-extrabold">Fictional report form</h2><p className="mt-1 text-sm text-muted-foreground">Use sample details to test the form. Please leave out real information.</p></div>
        <Button type="button" variant="secondary" onClick={() => {
          setValue("category", "Upfront fee", { shouldValidate: true })
          setValue("narrative", "A fictional internship offer asked for a refundable registration payment before onboarding.", { shouldValidate: true })
          setDone(false)
        }}><ClipboardPaste aria-hidden />Use sample text</Button>
      </div>
      <FormField id="report-category" label="Category" error={errors.category?.message}>
        <div className="relative"><select id="report-category" className="form-control appearance-none pr-9" defaultValue="" aria-invalid={Boolean(errors.category)} aria-describedby={errors.category ? "report-category-error" : undefined} {...register("category")}>
          <option value="">Choose a category</option>
          {reportCategories.map((option) => <option key={option}>{option}</option>)}
        </select><ChevronDown className="pointer-events-none absolute right-3 top-3.5 size-4 text-muted-foreground" aria-hidden /></div>
      </FormField>
      <FormField id="report-narrative" label="What happened?" hint={(narrative?.length ?? 0) + " / 2,000 characters"} error={errors.narrative?.message}>
        <Textarea id="report-narrative" rows={5} maxLength={2000} aria-invalid={Boolean(errors.narrative)} aria-describedby={errors.narrative ? "report-narrative-error report-narrative-hint" : "report-narrative-hint"} {...register("narrative")} />
      </FormField>
      <div>
        <label className="flex items-start gap-2.5 text-sm leading-6">
          <input type="checkbox" className="mt-1 size-4 shrink-0 accent-primary" aria-invalid={Boolean(errors.consent)} aria-describedby={errors.consent ? "report-consent-error" : undefined} {...register("consent")} />
          I removed personal and financial information.
        </label>
        {errors.consent && <p className="form-error mt-1" id="report-consent-error" role="alert">{errors.consent.message}</p>}
      </div>
      <div><Button type="submit" onClick={() => setDone(false)}>Validate sample report</Button></div>
      {done && <div role="status"><Notice title="Sample passed validation">Preview only. No report was sent or saved.</Notice></div>}
    </form>
  )
}
