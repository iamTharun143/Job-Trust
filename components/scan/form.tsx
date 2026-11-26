"use client"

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
import { sampleOffer } from "@/lib/fixtures"
import type { ScanResult } from "@/lib/risk/engine"
import { scanSchema, type ScanInput } from "@/lib/validation/forms"
import { useScanSession } from "./session"

const emptyOffer = { offer: "", companyName: "", recruiterEmail: "", website: "", offerUrl: "" }

const optionalFields = [
  { name: "companyName", label: "Company name", placeholder: "Name stated in the offer", maxLength: 120 },
  { name: "recruiterEmail", label: "Recruiter email", placeholder: "recruiter@company.example", maxLength: 254 },
  { name: "website", label: "Company website", placeholder: "company.example", maxLength: 512 },
  { name: "offerUrl", label: "Offer link", placeholder: "https://careers.company.example/role", maxLength: 512 },
] as const

export function ScannerForm({ initialDemo }: { initialDemo: boolean }) {
  const router = useRouter()
  const { setSession } = useScanSession()
  const [sampleLoaded, setSampleLoaded] = useState(initialDemo)
  const [requestError, setRequestError] = useState("")
  const [showDetails, setShowDetails] = useState(false)
  const { register, control, reset, handleSubmit, formState: { errors, isSubmitting } } = useForm<ScanInput>({
    resolver: zodResolver(scanSchema),
    defaultValues: initialDemo ? sampleOffer : emptyOffer,
  })
  const offer = useWatch({ control, name: "offer" })

  const submit = handleSubmit(async (values) => {
    setRequestError("")
    try {
      const result = await postJson<ScanResult>("/api/scan", values)
      const demo = sampleLoaded && optionalFields.every(({ name }) => (values[name] ?? "") === sampleOffer[name]) && values.offer === sampleOffer.offer
      setSession({ result, demo })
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
        <div><h2 className="text-xl font-extrabold">Offer details</h2><p className="mt-1 text-sm text-muted-foreground">Only the offer text is required.</p></div>
        <Button variant="secondary" type="button" onClick={() => {
          reset(sampleLoaded ? emptyOffer : sampleOffer)
          setSampleLoaded(!sampleLoaded)
          setRequestError("")
        }}>
          <ClipboardPaste aria-hidden />{sampleLoaded ? "Clear sample" : "Use sample offer"}
        </Button>
      </div>
      <form className="grid gap-5" onSubmit={submit} noValidate>
        {sampleLoaded && <p className="badge w-fit" data-tone="info" role="status">Fictional sample loaded</p>}
        <FormField id="offer" label="Offer text" hint={(offer?.length ?? 0).toLocaleString("en-US") + " / 12,000 characters"} error={errors.offer?.message}>
          <Textarea id="offer" rows={7} maxLength={12000} placeholder="Paste the original offer message or job description here." aria-invalid={Boolean(errors.offer)} aria-describedby={errors.offer ? "offer-error offer-hint" : "offer-hint"} {...register("offer")} />
        </FormField>
        <div className="border-y border-border">
          <button className="flex w-full items-center justify-between gap-2 py-3.5 text-left text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary" id="scan-details-trigger" type="button" aria-expanded={showDetails} aria-controls="scan-details" onClick={() => setShowDetails(!showDetails)}>
            Add company and recruiter details <ChevronDown size={16} className={showDetails ? "rotate-180" : undefined} aria-hidden />
          </button>
          <div className="grid gap-4 pb-4 sm:grid-cols-2" id="scan-details" role="region" hidden={!showDetails} aria-labelledby="scan-details-trigger">
            {optionalFields.map(({ name, label, placeholder, maxLength }) => (
              <FormField key={name} id={name} label={label} error={errors[name]?.message}>
                <Input id={name} placeholder={placeholder} maxLength={maxLength} aria-invalid={Boolean(errors[name])} aria-describedby={errors[name] ? name + "-error" : undefined} {...register(name)} />
              </FormField>
            ))}
          </div>
        </div>
        <FormError message={requestError} />
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" size="lg" disabled={isSubmitting} aria-label={isSubmitting ? "Analyzing offer" : undefined} aria-busy={isSubmitting}>
            {isSubmitting ? <Busy label="Analyzing offer" /> : <><ScanLine aria-hidden />Analyze offer</>}
          </Button>
          <p className="form-help">Checks run when you select Analyze offer.</p>
        </div>
      </form>
    </div>
  )
}
