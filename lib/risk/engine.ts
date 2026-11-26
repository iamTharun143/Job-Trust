import type { ScanInput } from "@/lib/validation/forms"
import { commonMailProviders, domainFromEmail, hostFromWebsite, registrableDomain } from "@/lib/integrations/domain"

type Group = "payment" | "identity" | "pressure" | "link"
export type Finding = { id: string; group: Group; title: string; points: number; evidence: string; action: string }
export type RiskLevel = "insufficient" | "few" | "caution" | "high" | "very-high"
export type ScanResult = {
  score: number | null
  riskLevel: RiskLevel
  override: boolean
  coverage: string
  findings: Finding[]
  checked: string[]
  unavailable: string[]
  engineVersion: string
}

const caps: Record<Group, number> = { payment: 60, identity: 30, pressure: 30, link: 40 }

const textRules: (Omit<Finding, "evidence"> & { pattern: RegExp })[] = [
  { id: "payment-request", group: "payment", points: 35, title: "Upfront recruitment fee", action: "Verify the vacancy independently and never pay to secure a job.", pattern: /(\b(?:pay|transfer|deposit|submit|send)\b)[^.!?]{0,64}(\b(?:(?:registration|training|equipment|security|processing|application)\s+(?:fee|deposit)|refundable\s+deposit)\b)|((?:பதிவு|பயிற்சி)\s*கட்டணம்)[^.!?]{0,32}(செலுத்த|கட்டுங்கள்)/iu },
  { id: "credential-request", group: "payment", points: 45, title: "Request for credentials", action: "Keep your OTP, password and UPI PIN private.", pattern: /(\b(?:send|share|tell|provide|enter|reply with|disclose)\b)[^.!?]{0,35}(\b(?:otp|upi\s*pin|password)\b)|(ஓடிபி|OTP)[^.!?]{0,24}(அனுப்ப|பகிர)/iu },
  { id: "identity-request", group: "identity", points: 25, title: "Early request for sensitive information", action: "Confirm the employer and hiring stage before sharing identity or banking documents.", pattern: /(\b(?:send|share|provide|upload)\b)[^.!?]{0,38}(\b(?:aadhaar|pan\s+card|bank\s+account|card\s+number)\b)[^.!?]{0,38}(\b(?:to apply|before (?:the )?interview|to register)\b)/iu },
  { id: "hiring-guarantee", group: "pressure", points: 20, title: "Guaranteed hiring with implausible pay", action: "Ask for the usual interview process and compare the pay with similar roles.", pattern: /(\b(?:guaranteed (?:hire|job)|hired without an interview|no interview required)\b)[^.!?]{0,55}(\b(?:double your salary|six figures a week|earn up to 1 lakh per day)\b)/iu },
  { id: "hiring-pressure", group: "pressure", points: 10, title: "Pressure or secrecy", action: "Pause and contact the company through a channel you find yourself.", pattern: /(\b(?:act immediately|offer expires in \d+ (?:minutes?|hours?)|keep this (?:offer|job) secret|respond within \d+ minutes?)\b)/iu },
]

const negation = /\b(?:never|do not|don['’]t|will not|won['’]t|no need to)\b.{0,24}$|(?:வேண்டாம்|தேவையில்லை)/iu
const shorteners = new Set(["bit.ly", "t.co", "tinyurl.com", "is.gd", "cutt.ly"])

function excerpt(match: RegExpMatchArray) {
  // The captures contain recognized cues. Text between them may contain personal details.
  return match.slice(1).filter(Boolean).map((cue) => cue.replace(/\d{4,}/g, "[number removed]")).join(" … ")
}

export function screenOffer(input: ScanInput): ScanResult {
  const text = input.offer.normalize("NFKC").replace(/[\u200B-\u200D\u2060\uFEFF]/gu, "").replace(/\s+/gu, " ").trim()
  const clauses = text.split(/(?<=[.!?;])\s+|\s+(?:but|however)\s+/iu)
  const findings: Finding[] = []

  for (const { pattern, ...rule } of textRules) {
    for (const clause of clauses) {
      const match = clause.match(pattern)
      if (!match || negation.test(clause.slice(0, match.index)) || negation.test(clause.slice((match.index ?? 0) + match[0].length, (match.index ?? 0) + match[0].length + 16))) continue
      findings.push({ ...rule, evidence: excerpt(match) })
      break
    }
  }

  const companyHost = hostFromWebsite(input.website)
  const emailHost = domainFromEmail(input.recruiterEmail)
  const offerHost = hostFromWebsite(input.offerUrl)
  const companyDomain = companyHost && registrableDomain(companyHost)
  const emailDomain = emailHost && registrableDomain(emailHost)
  if (companyDomain && emailDomain && companyDomain !== emailDomain) {
    findings.push({ id: "email-domain-mismatch", group: "identity", points: 15, title: "Recruiter and company domains differ", evidence: emailDomain + " compared with " + companyDomain, action: "Ask the company to confirm the recruiter or agency through its official careers channel." })
  } else if (emailDomain && commonMailProviders.has(emailDomain) && /\b(?:official recruiter|corporate recruiter|from the hr (?:department|team))\b/i.test(text)) {
    findings.push({ id: "personal-recruiter-email", group: "identity", points: 5, title: "Personal email used for a corporate claim", evidence: emailDomain, action: "Confirm the recruiter through an independently obtained company contact." })
  }
  if (offerHost && shorteners.has(offerHost)) {
    findings.push({ id: "shortened-offer-link", group: "link", points: 5, title: "Shortened offer link", evidence: offerHost, action: "Find the vacancy from the official careers page before opening the link." })
  }

  const checked = ["Offer text checked for common recruitment scam signals."]
  if (companyDomain && emailDomain) checked.push("Recruiter and company registrable domains compared.")
  if (offerHost) checked.push("Offer link reviewed for known shorteners without opening it.")
  const grouped = findings.reduce((totals, finding) => {
    totals[finding.group] += finding.points
    return totals
  }, { payment: 0, identity: 0, pressure: 0, link: 0 })
  const subtotal = Object.entries(caps).reduce((sum, [key, cap]) => sum + Math.min(cap, grouped[key as Group]), 0)
  const adequate = text.length >= 36 || findings.length > 0
  const override = findings.some((finding) => finding.group === "payment") && subtotal < 50
  const score = adequate ? Math.min(100, Math.max(subtotal, override ? 50 : 0)) : null
  const riskLevel = score === null ? "insufficient" : score >= 75 ? "very-high" : score >= 50 ? "high" : score >= 20 ? "caution" : "few"

  return {
    score, riskLevel, override, findings, checked,
    coverage: !adequate ? "Limited by the amount of text provided" : checked.length > 1 ? "Text and supplied domain details" : "Offer text only",
    unavailable: ["Live DNS and registration checks are separate from this scan.", "Employer identity, recruiter employment and the vacancy were not verified.", "AI and URL reputation checks are unavailable in this preview."],
    engineVersion: "0.1.0",
  }
}
