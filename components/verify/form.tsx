"use client"

import { useState, useSyncExternalStore } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { FileCheck2, Globe2, Mail } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { FormError, FormField } from "@/components/ui/form-field"
import { Busy, Notice } from "@/components/layout/page"
import { postJson } from "@/lib/client-api"
import { verificationSchema, type VerificationInput } from "@/lib/validation/forms"
import type { VerificationResult } from "@/lib/integrations/dns"

const comparisons = {
  match: { tone: "info", title: "Registrable domains match" },
  different: { tone: "warn", title: "Registrable domains differ" },
  "free-email": { tone: "warn", title: "Personal email provider" },
  "not-provided": { tone: "neutral", title: "No email domain comparison" },
}
const statuses = { observed: "Record found", not_observed: "No record found", unavailable: "Unavailable", not_applicable: "Not applicable" }
const empty = { website: "", recruiterEmail: "" }
const subscribe = () => () => undefined
const hydrated = () => true
const notHydrated = () => false

export function VerifierForm({ recruiter }: { recruiter: boolean }) {
  const ready = useSyncExternalStore(subscribe, hydrated, notHydrated)
  const sample = { website: "northstar.example", recruiterEmail: recruiter ? "recruiter@outreach.example" : "" }
  const [demoResult, setDemoResult] = useState(false)
  const [data, setData] = useState<VerificationResult | null>(null)
  const [requestError, setRequestError] = useState("")
  const [sampleLoaded, setSampleLoaded] = useState(false)
  const schema = recruiter ? verificationSchema.refine((values) => Boolean(values.recruiterEmail), {
    path: ["recruiterEmail"], message: "Enter the recruiter’s email address.",
  }) : verificationSchema
  const { register, reset, handleSubmit, formState: { errors, isSubmitting } } = useForm<VerificationInput>({
    resolver: zodResolver(schema), defaultValues: empty,
  })

  const submit = handleSubmit(async (values) => {
    setData(null)
    setRequestError("")
    try {
      const result = await postJson<VerificationResult>("/api/verify", values)
      setDemoResult(sampleLoaded && values.website === sample.website && values.recruiterEmail === sample.recruiterEmail)
      setData(result)
    } catch (error) {
      setRequestError(error instanceof Error ? error.message : "The lookup did not complete. Try again.")
    }
  })

  return (
    <div className="grid min-w-0 gap-4">
      <section className="panel p-5 sm:p-7">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-extrabold">Lookup details</h2>
          <Button variant="secondary" type="button" disabled={!ready} onClick={() => {
            reset(sampleLoaded ? empty : sample)
            setSampleLoaded(!sampleLoaded)
            setData(null)
            setRequestError("")
          }}>{sampleLoaded ? "Clear sample" : "Use sample domains"}</Button>
        </div>
        <form className="grid gap-4" onSubmit={submit} noValidate>
          {sampleLoaded && <p role="status" className="badge w-fit" data-tone="info">Fictional sample loaded</p>}
          <FormField id="claimed-website" label="Company website" error={errors.website?.message}>
            <Input id="claimed-website" placeholder="company.example" inputMode="url" aria-invalid={Boolean(errors.website)} aria-describedby={errors.website ? "claimed-website-error" : undefined} {...register("website")} />
          </FormField>
          <FormField id="verifier-email" label={recruiter ? "Recruiter email" : "Recruiter email (optional)"} hint="Only the domain after @ is used." error={errors.recruiterEmail?.message}>
            <Input id="verifier-email" type="email" placeholder="recruiter@company.example" autoComplete="off" aria-invalid={Boolean(errors.recruiterEmail)} aria-describedby={errors.recruiterEmail ? "verifier-email-error verifier-email-hint" : "verifier-email-hint"} {...register("recruiterEmail")} />
          </FormField>
          <FormError message={requestError} />
          <div><Button size="lg" type="submit" disabled={isSubmitting}>{isSubmitting ? <Busy label="Checking domains" /> : <><Globe2 aria-hidden />{recruiter ? "Compare domains" : "Check company domain"}</>}</Button></div>
        </form>
      </section>
      {data && (
        <section className="panel fade-in min-w-0 p-5 sm:p-6" aria-live="polite">
          <div className="flex items-start gap-3">
            <span className="icon-tile"><FileCheck2 aria-hidden /></span>
            <div className="min-w-0"><h2 className="text-xl font-extrabold">Domain evidence</h2><p className="mt-1 break-all text-sm text-muted-foreground">{data.website}</p></div>
          </div>
          {demoResult && <p className="badge mt-4" data-tone="info">Fictional sample result</p>}
          {data.emailDomain && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Mail size={16} aria-hidden /><span className="break-all text-sm">{data.emailDomain}</span>
              <span className="badge" data-tone={comparisons[data.comparison].tone}>{comparisons[data.comparison].title}</span>
            </div>
          )}
          <dl className="my-4 divide-y divide-border">
            {data.checks.map(({ record, status, source }) => (
              <div key={record} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <dt><span className="font-mono">{record} record</span>{source === "system" && <span className="block text-xs text-muted-foreground">System address lookup</span>}</dt>
                <dd className="badge" data-tone={status === "observed" ? "info" : "neutral"}>{statuses[status]}</dd>
              </div>
            ))}
          </dl>
          {!data.live && <Notice>Live DNS is unavailable for this input or environment.</Notice>}
          {data.live && (
            <p className="form-help">Checked <time dateTime={data.checkedAt}>{new Date(data.checkedAt).toLocaleString()}</time>. {data.checks.some((check) => check.status === "unavailable") && "Some record types could not be checked."}</p>
          )}
        </section>
      )}
    </div>
  )
}
