import { z } from "zod"
import { domainFromEmail, hostFromWebsite } from "@/lib/integrations/domain"

const maybeEmail = z.string().trim().max(254).refine((value) =>
  !value || (z.email().safeParse(value).success && domainFromEmail(value) !== null),
"Enter a valid recruiter email.")

const maybeWeb = z.string().trim().max(512).refine((value) =>
  !value || hostFromWebsite(value) !== null,
"Enter a domain or an HTTP(S) website.")

export const scanSchema = z.object({
  offer: z.string().trim().min(1, "Paste the job offer to start a scan.").max(12_000, "Use 12,000 characters or fewer."),
  companyName: z.string().trim().max(120, "Use 120 characters or fewer.").optional(),
  recruiterEmail: maybeEmail.optional(),
  website: maybeWeb.optional(),
  offerUrl: maybeWeb.optional(),
  registrationConsent: z.boolean().optional(),
  aiConsent: z.boolean().optional(),
  aiLanguage: z.enum(["en", "ta"]).optional(),
})

export const verificationSchema = z.object({
  website: maybeWeb.refine(Boolean, "Enter the company website."),
  recruiterEmail: maybeEmail.optional(),
  registrationConsent: z.boolean().optional(),
})

export const authSchema = z.object({
  email: z.string().trim().max(254).pipe(z.email("Enter a valid email address.")),
  password: z.string().max(128, "Use 128 characters or fewer."),
})

export const reportCategories = ["Upfront fee", "Impersonation", "Sensitive information", "Other"] as const
export const reportSchema = z.object({
  category: z.enum(reportCategories, { error: "Choose a report category." }),
  narrative: z.string().trim().min(30, "Add at least 30 characters of context.").max(2_000, "Use 2,000 characters or fewer."),
  claimedCompany: z.string().trim().max(120).optional(),
  consent: z.boolean().refine(Boolean, "Confirm that you removed personal and financial information."),
})

export type ScanInput = z.infer<typeof scanSchema>
export type VerificationInput = z.infer<typeof verificationSchema>

export const reportStatuses = ["pending", "approved", "rejected", "withdrawn"] as const
export const reportPageSchema = z.coerce.number().int().min(1).max(1000)
export const reportCategorySchema = z.enum(reportCategories)
export const reportStatusSchema = z.enum(reportStatuses)

export const moderationSchema = z.object({
  action: z.enum(["approve", "reject", "unpublish"]),
  reason: z.string().trim().min(1, "Enter a review reason.").max(500),
  summary: z.string().trim().max(1200).optional(),
  reviewed: z.boolean().optional(),
}).superRefine((input, ctx) => {
  if (input.action !== "approve") return
  if ((input.summary?.length ?? 0) < 30) ctx.addIssue({ code: "custom", path: ["summary"], message: "Write at least 30 characters." })
  if (!input.reviewed) ctx.addIssue({ code: "custom", path: ["reviewed"], message: "Confirm that identifying details are removed." })
})
