"use client"

import { useTranslations } from "@/components/layout/language"

import { useState, useSyncExternalStore } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { FileCheck2, Globe2, Mail } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { FormError, FormField } from "@/components/ui/form-field"
import { Busy } from "@/components/layout/page"
import { postJson } from "@/lib/client-api"
import { verificationSchema, type VerificationInput } from "@/lib/validation/forms"
import type { VerificationResult } from "@/lib/integrations/verification"

const comparisons = {
  match: { tone: "info", title: "Registrable domains match" },
  different: { tone: "warn", title: "Registrable domains differ" },
  "free-email": { tone: "warn", title: "Personal email provider" },
  "not-provided": { tone: "neutral", title: "No email domain comparison" },
}
const statuses = { observed: "Record found", not_observed: "No record found", unavailable: "Unavailable", not_applicable: "Not applicable" }
const empty = { website: "", recruiterEmail: "", registrationConsent: false }
const subscribe = () => () => undefined
const hydrated = () => true
const notHydrated = () => false

export function VerifierForm({ recruiter }: { recruiter: boolean }) {
  const t = useTranslations()
  const ready = useSyncExternalStore(subscribe, hydrated, notHydrated)
  const sample = { website: "northstar.example", recruiterEmail: recruiter ? "recruiter@outreach.example" : "", registrationConsent: false }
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
          <h2 className="text-xl font-extrabold">{t("Lookup details")}</h2>
          <Button variant="secondary" type="button" disabled={!ready} onClick={() => {
            reset(sampleLoaded ? empty : sample)
            setSampleLoaded(!sampleLoaded)
            setData(null)
            setRequestError("")
          }}>{t(sampleLoaded ? "Clear sample" : "Use sample domains")}</Button>
        </div>
        <form className="grid gap-4" onSubmit={submit} noValidate>
          {sampleLoaded && <p role="status" className="badge w-fit" data-tone="info">{t("Fictional sample loaded")}</p>}
          <FormField id="claimed-website" label={t("Company website")} error={t(errors.website?.message ?? "")}>
            <Input id="claimed-website" placeholder="company.example" inputMode="url" aria-invalid={Boolean(errors.website)} aria-describedby={errors.website ? "claimed-website-error" : undefined} {...register("website")} />
          </FormField>
          <FormField id="verifier-email" label={t(recruiter ? "Recruiter email" : "Recruiter email (optional)")} hint={t("Only the domain after @ is used.")} error={t(errors.recruiterEmail?.message ?? "")}>
            <Input id="verifier-email" type="email" placeholder="recruiter@company.example" autoComplete="off" aria-invalid={Boolean(errors.recruiterEmail)} aria-describedby={errors.recruiterEmail ? "verifier-email-error verifier-email-hint" : "verifier-email-hint"} {...register("recruiterEmail")} />
          </FormField>
          <p className="form-help">{t("The supplied company hostname is queried through DNS where available.")}</p>
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" className="mt-1 size-4 shrink-0 accent-primary" {...register("registrationConsent")} />
            {t("Allow the registry to receive the company’s base domain for a registration date lookup (.com and .net where enabled).")}
          </label>
          <FormError message={t(requestError)} />
          <div><Button size="lg" type="submit" disabled={isSubmitting}>{isSubmitting ? <Busy label={t("Checking domains")} /> : <><Globe2 aria-hidden />{t(recruiter ? "Compare domains" : "Check company domain")}</>}</Button></div>
        </form>
      </section>
      {data && (
        <section className="panel fade-in min-w-0 p-5 sm:p-6" aria-live="polite">
          <div className="flex items-start gap-3">
            <span className="icon-tile"><FileCheck2 aria-hidden /></span>
            <div className="min-w-0"><h2 className="text-xl font-extrabold">{t("Domain evidence")}</h2><p className="mt-1 break-all text-sm text-muted-foreground">{data.website}</p></div>
          </div>
          {demoResult && <p className="badge mt-4" data-tone="info">{t("Fictional sample result")}</p>}
          {data.emailDomain && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Mail size={16} aria-hidden /><span className="break-all text-sm">{data.emailDomain}</span>
              <span className="badge" data-tone={comparisons[data.comparison].tone}>{t(comparisons[data.comparison].title)}</span>
            </div>
          )}
          <dl className="my-4 divide-y divide-border">
            {data.checks.map(({ id, status, source, detail, checkedAt }) => (
              <div key={id} className="flex items-start justify-between gap-3 py-2.5 text-sm">
                <dt>
                  <span className="font-semibold">{id === "registration" ? t("Registration date") : id + " " + t("record")}</span>
                  <span className="block text-xs text-muted-foreground">{source} · <time dateTime={checkedAt}>{new Date(checkedAt).toLocaleString()}</time></span>
                  <span className="block text-xs text-muted-foreground">{t(detail)}</span>
                  {id === "registration" && data.registrationDate && <time dateTime={data.registrationDate}>{data.registrationDate.slice(0, 10)}</time>}
                </dt>
                <dd className="badge" data-tone={status === "observed" ? "info" : "neutral"}>{t(id === "registration" && status === "observed" ? "Date found" : statuses[status])}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </div>
  )
}
