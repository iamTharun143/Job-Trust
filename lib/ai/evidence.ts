import "server-only"

import { normalizeOffer } from "@/lib/privacy/text"
import { redactReport } from "@/lib/privacy/reports"
import type { Locale } from "@/lib/i18n/messages"
import type { ScanResult } from "@/lib/risk/types"
import { analysisSchema, findingIds, type Analysis } from "./contracts"

type FindingId = typeof findingIds[number]
type Category = Analysis["category"]
const categoryByFinding = {
  "payment-request": "upfront-fee",
  "credential-request": "credential-theft",
  "identity-request": "credential-theft",
  "hiring-guarantee": "hiring-pressure",
  "hiring-pressure": "hiring-pressure",
  "email-domain-mismatch": "impersonation",
  "personal-recruiter-email": "impersonation",
  "shortened-offer-link": "unsafe-link",
  "young-company-domain": "unsafe-link",
} satisfies Record<FindingId, Category>

const contexts: Record<string, RegExp> = {
  internship_mentioned: /\b(?:internship|intern)\b|பயிற்சி|உள்ளகப் பயிற்சி/iu,
  interview_mentioned: /\b(?:interview|screening call|assessment)\b|நேர்காணல்|நேர்முகத் தேர்வு/iu,
  duties_mentioned: /\b(?:responsibilities|duties|qualifications|requirements)\b|பொறுப்புகள்|தகுதிகள்/iu,
  compensation_mentioned: /\b(?:salary|compensation|stipend)\b|சம்பளம்|ஊதியம்|உதவித்தொகை/iu,
  messaging_platform_mentioned: /\b(?:whatsapp|telegram|sms)\b|வாட்ஸ்அப்|டெலிகிராம்/iu,
}

// Only fixed identifiers and context flags cross the Groq boundary. Never send free-form offer text or field values.
export function prepareEvidence(offer: string, result: ScanResult, language: Locale) {
  const text = normalizeOffer(offer)
  const observed = new Set(result.findings.map(({ id }) => id))
  const warnings = findingIds.filter((id) => observed.has(id))
  const allowedCategories: Category[] = warnings.length ?
    [...new Set(warnings.map((id) => categoryByFinding[id]))] : ["none-observed"]
  return {
    language,
    coverage: result.coverage.text,
    warnings,
    allowedCategories,
    context: Object.entries(contexts).filter(([, pattern]) => pattern.test(text)).map(([key]) => key),
  }
}

const unsupportedClaims = /\b(?:company|recruiter|vacancy|offer|employer|domain)\b[^.!?]{0,30}\b(?:is|was|has been)\s+(?:verified|genuine|legitimate|fake|fraudulent)\b|\b(?:we|jobtrust|groq) (?:have )?(?:verified|confirmed)\b|(?:உறுதிசெய்யப்பட்டுள்ளது|உறுதி செய்யப்பட்டது|மோசடியானது)/iu

function validProse(text: string, language: Locale, limit: number) {
  const languageCue = language === "ta" ? /\p{Script=Tamil}/u : /[a-z]/iu
  return text.length >= 8 && text.length <= limit && languageCue.test(text) &&
    !/[<>@\p{Cc}\p{Cf}]|(?:https?:|www\.)/iu.test(text) &&
    !unsupportedClaims.test(text) && redactReport(text) === normalizeOffer(text)
}

export function validateAnalysis(value: unknown, evidence: ReturnType<typeof prepareEvidence>): Analysis | null {
  const parsed = analysisSchema.safeParse(value)
  if (!parsed.success) return null
  const result = parsed.data
  if (result.language !== evidence.language || !validProse(result.summary, result.language, 380)) return null

  const ids = new Set(result.warningSigns.map(({ findingId }) => findingId))
  if (ids.size !== result.warningSigns.length) return null
  if (result.warningSigns.some(({ findingId, explanation }) =>
    !evidence.warnings.includes(findingId) || !validProse(explanation, result.language, 225),
  )) return null
  const hasWarnings = evidence.warnings.length > 0
  if (hasWarnings && !result.warningSigns.some(({ findingId }) => categoryByFinding[findingId] === result.category)) return null
  if (!hasWarnings && result.category !== "none-observed") return null
  return {
    ...result,
    summary: normalizeOffer(result.summary),
    warningSigns: result.warningSigns.map((warning) => ({ ...warning, explanation: normalizeOffer(warning.explanation) })),
    recommendedActions: [...new Set(result.recommendedActions)],
    missingVerification: [...new Set(result.missingVerification)],
    limitations: [...new Set(["evidence_only" as const, "no_verification" as const, ...result.limitations])],
  }
}
