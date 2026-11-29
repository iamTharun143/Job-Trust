import { z } from "zod"

export const findingIds = [
  "payment-request", "credential-request", "identity-request", "hiring-guarantee",
  "hiring-pressure", "email-domain-mismatch", "personal-recruiter-email",
  "shortened-offer-link", "young-company-domain",
] as const

export const categories = {
  "upfront-fee": "Upfront fee request",
  "credential-theft": "Credential or identity request",
  impersonation: "Possible recruiter impersonation",
  "hiring-pressure": "Pressure or hiring manipulation",
  "unsafe-link": "Unverified link or domain",
  "none-observed": "No supported scam category",
} as const

export const actions = {
  payment: "Pause any payment and confirm the hiring process through an official company channel.",
  credentials: "Keep passwords, OTPs and financial documents private while verifying the offer.",
  vacancy: "Find the vacancy on the company’s careers page using an address you locate independently.",
  recruiter: "Ask the company to confirm the recruiter through a published contact number or email.",
  process: "Ask for the written job duties, compensation and interview process.",
  link: "Locate the official application page independently before opening recruitment links.",
} as const

export const verification = {
  vacancy: "An independently confirmed vacancy",
  recruiter: "A company contact who can confirm the recruiter",
  process: "Written terms and interview stages",
  link: "An official application address",
} as const

export const limitations = {
  evidence_only: "Groq interprets the cues JobTrust extracted from this scan.",
  no_verification: "This analysis cannot establish whether the recruiter or vacancy is genuine.",
  limited_context: "The scan may miss patterns outside the supported cues.",
} as const

const keys = <T extends string>(record: Record<T, string>) => Object.keys(record) as T[]
export const analysisSchema = z.strictObject({
  summary: z.string(),
  warningSigns: z.array(z.strictObject({ findingId: z.enum(findingIds), explanation: z.string() })).max(3),
  category: z.enum(keys(categories)),
  recommendedActions: z.array(z.enum(keys(actions))).min(1).max(4),
  missingVerification: z.array(z.enum(keys(verification))).min(1).max(3),
  limitations: z.array(z.enum(keys(limitations))).max(3),
  language: z.enum(["en", "ta"]),
})

export type Analysis = z.infer<typeof analysisSchema>
export type AiFallback = "not_requested" | "unconfigured" | "rate_limited" | "timeout" | "unavailable" | "invalid_response"
export type AiResult =
  | { status: AiFallback }
  | { status: "enhanced"; analysis: Analysis; model: string }
