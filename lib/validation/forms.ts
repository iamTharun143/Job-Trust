import { z } from "zod"

const maybeEmail = z.string().trim().max(254).refine((value) => !value || z.email().safeParse(value).success, "Enter a valid recruiter email.")
const maybeWeb = z.string().trim().max(512).refine((value) => {
  if (!value) return true
  return /^(?:https?:\/\/)?[^\s]+\.[^\s]+$/iu.test(value) && !/^[a-z]+:/i.test(value.replace(/^https?:\/\//i, ""))
}, "Enter a domain or an HTTP(S) website.")

export const scanSchema = z.object({
  offer: z.string().trim().min(1, "Paste the job offer to start a scan.").max(12_000, "Use 12,000 characters or fewer."),
  companyName: z.string().trim().max(120, "Use 120 characters or fewer.").optional(),
  recruiterEmail: maybeEmail.optional(),
  website: maybeWeb.optional(),
  offerUrl: maybeWeb.optional(),
})

export const verificationSchema = z.object({
  website: maybeWeb.refine(Boolean, "Enter the company website."),
  recruiterEmail: maybeEmail,
})

export const authSchema = z.object({
  email: z.string().trim().max(254).pipe(z.email("Enter a valid email address.")),
  password: z.string().max(128, "Use 128 characters or fewer."),
})

export const reportCategories = ["Upfront fee", "Impersonation", "Sensitive information", "Other"] as const
export const reportSchema = z.object({
  category: z.enum(reportCategories, { error: "Choose a report category." }),
  narrative: z.string().trim().min(30, "Add at least 30 characters of context.").max(2_000, "Use 2,000 characters or fewer."),
  consent: z.boolean().refine(Boolean, "Confirm that you removed personal and financial information."),
})

export type ScanInput = z.infer<typeof scanSchema>
export type VerificationInput = z.infer<typeof verificationSchema>
