"use client"

import { useTranslations } from "@/components/layout/language"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { ChevronDown, ClipboardPaste, ScanLine } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input, Textarea } from "@/components/ui/input"
import { FormError, FormField } from "@/components/ui/form-field"
import { Busy } from "@/components/layout/page"
import { postJson } from "@/lib/client-api"
import { isSampleOffer, sampleOffer } from "@/lib/fixtures"
import type { AiResult } from "@/lib/ai/contracts"
import type { Locale } from "@/lib/i18n/messages"
import type { ScanResult } from "@/lib/risk/types"
import { scanSchema, type ScanInput } from "@/lib/validation/forms"
import { useScanSession } from "./session"

const emptyOffer = { offer: "", companyName: "", recruiterEmail: "", website: "", offerUrl: "", registrationConsent: false }

const optionalFields = [
  { name: "companyName", label: "Company name", placeholder: "Name stated in the offer", maxLength: 120 },
  { name: "recruiterEmail", label: "Recruiter email", placeholder: "recruiter@company.example", maxLength: 254 },
  { name: "website", label: "Company website", placeholder: "company.example", maxLength: 512 },
  { name: "offerUrl", label: "Offer link", placeholder: "https://careers.company.example/role", maxLength: 512 },
] as const

export function ScannerForm({ initialDemo, locale }: { initialDemo: boolean; locale: Locale }) {
  const t = useTranslations()
  const router = useRouter()
  const { setSession } = useScanSession()
  const [sampleLoaded, setSampleLoaded] = useState(initialDemo)
  const [requestError, setRequestError] = useState("")
  const [showDetails, setShowDetails] = useState(false)
  const defaults = { ...(initialDemo ? sampleOffer : emptyOffer), aiConsent: false, aiLanguage: locale }
  const { register, control, reset, handleSubmit, formState: { errors, isSubmitting } } = useForm<ScanInput>({
    resolver: zodResolver(scanSchema),
    defaultValues: defaults,
  })
  const offer = useWatch({ control, name: "offer" })
  const aiConsent = useWatch({ control, name: "aiConsent" })
  const loadingLabel = t(aiConsent ? "Checking offer and preparing the Groq explanation" : "Analyzing offer")

  const submit = handleSubmit(async (values) => {
    setRequestError("")
    try {
      const { ai, saveToken, signedIn, ...result } = await postJson<ScanResult & { ai: AiResult; saveToken: string | null; signedIn: boolean }>("/api/scan", values)
      setSession({ result, ai, demo: sampleLoaded && isSampleOffer(values), saveToken, signedIn })
      router.push("/scan/result")
    } catch (error) {
      setRequestError(error instanceof Error ? error.message : "The scan did not complete. Try again.")
    }
  }, (issues) => {
    if (Object.keys(issues).some((key) => key !== "offer")) setShowDetails(true)
  })

  return (
    <div className="panel min-w-0 p-5 sm:p-7">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div><h2 className="text-xl font-extrabold">{t("Offer details")}</h2><p className="mt-1 text-sm text-muted-foreground">{t("Only the offer text is required.")}</p></div>
        <Button variant="secondary" type="button" onClick={() => {
          reset({ ...(sampleLoaded ? emptyOffer : sampleOffer), aiConsent: false, aiLanguage: locale })
          setSampleLoaded(!sampleLoaded)
          setRequestError("")
        }}>
          <ClipboardPaste aria-hidden />{t(sampleLoaded ? "Clear sample" : "Use sample offer")}
        </Button>
      </div>
      <form method="post" className="grid gap-5" onSubmit={submit} noValidate>
        {sampleLoaded && <p className="badge w-fit" data-tone="info" role="status">{t("Fictional sample loaded")}</p>}
        <FormField id="offer" label={t("Offer text")} hint={(offer?.length ?? 0).toLocaleString("en-US") + " / 12,000"} error={t(errors.offer?.message ?? "")}>
          <Textarea id="offer" rows={7} maxLength={12000} placeholder={t("Paste the original offer message or job description here.")} aria-invalid={Boolean(errors.offer)} aria-describedby={errors.offer ? "offer-error offer-hint" : "offer-hint"} {...register("offer")} />
        </FormField>
        <div className="border-y border-border">
          <button className="flex w-full items-center justify-between gap-2 py-3.5 text-left text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary" id="scan-details-trigger" type="button" aria-expanded={showDetails} aria-controls="scan-details" onClick={() => setShowDetails(!showDetails)}>
            {t("Add company and recruiter details")} <ChevronDown size={16} className={showDetails ? "rotate-180" : undefined} aria-hidden />
          </button>
          <div className="grid gap-4 pb-4 sm:grid-cols-2" id="scan-details" role="region" hidden={!showDetails} aria-labelledby="scan-details-trigger">
            {optionalFields.map(({ name, label, placeholder, maxLength }) => (
              <FormField key={name} id={name} label={t(label)} error={t(errors[name]?.message ?? "")}>
                <Input id={name} placeholder={t(placeholder)} maxLength={maxLength} aria-invalid={Boolean(errors[name])} aria-describedby={errors[name] ? name + "-error" : undefined} {...register(name)} />
              </FormField>
            ))}
            <p className="form-help sm:col-span-2">{t("A supplied company hostname may be queried through DNS. Offer links are parsed locally.")}</p>
            <label className="flex items-start gap-2 text-sm sm:col-span-2">
              <input type="checkbox" className="mt-1 size-4 shrink-0 accent-primary" {...register("registrationConsent")} />
              {t("Allow the registry to receive the company’s base domain for a registration date lookup (.com and .net where enabled).")}
            </label>
          </div>
        </div>
        <div className="grid gap-3 rounded-lg border border-border p-3">
          <label className="flex items-start gap-2 text-sm font-semibold">
            <input type="checkbox" className="mt-1 size-4 shrink-0 accent-primary" aria-describedby="groq-consent-hint" disabled={isSubmitting} {...register("aiConsent")} />
            {t("Add an optional Groq AI explanation")}
          </label>
          <p id="groq-consent-hint" className="form-help">{t("If selected, JobTrust sends warning codes and general context flags to Groq. Your original text and contact details stay within JobTrust.")}</p>
          {aiConsent && (
            <FormField id="ai-language" label={t("Explanation language")} error={t(errors.aiLanguage?.message ?? "")}>
              <select id="ai-language" className="form-control max-w-48" disabled={isSubmitting} {...register("aiLanguage")}>
                <option value="en" lang="en">English</option>
                <option value="ta" lang="ta">தமிழ்</option>
              </select>
            </FormField>
          )}
        </div>
        <FormError message={t(requestError)} />
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" size="lg" disabled={isSubmitting} aria-label={isSubmitting ? loadingLabel : undefined} aria-busy={isSubmitting}>
            {isSubmitting ? <Busy label={loadingLabel} /> : <><ScanLine aria-hidden />{t("Analyze offer")}</>}
          </Button>
          <p className="form-help">{t("Checks run when you select Analyze offer.")}</p>
        </div>
      </form>
    </div>
  )
}
