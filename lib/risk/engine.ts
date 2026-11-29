import "server-only"

import type { ScanInput } from "@/lib/validation/forms"
import { commonMailProviders, domainFromEmail, hostFromWebsite, normalizeWebsite, registrableDomain } from "@/lib/integrations/domain"
import { normalizeOffer, ruleExcerpt } from "@/lib/privacy/text"
import type { EvidenceCheck, Finding, Group, RiskLevel, ScanResult } from "./types"

export const engineVersion = "1.0.0"
const caps: Record<Group, number> = { payment: 60, identity: 30, pressure: 30, link: 40 }
const minimumHigh = 50

type Rule = Omit<Finding, "evidence"> & { minimumHigh?: true }

const textRules: (Rule & { pattern: RegExp })[] = [
  {
    id: "payment-request", group: "payment", points: 35, severity: "high", minimumHigh: true,
    title: "Upfront recruitment fee", explanation: "The message asks the candidate to pay a recruitment-related fee or deposit.",
    action: "Verify the vacancy independently and never pay to secure a job.",
    pattern: /\b(pay|transfer|deposit|submit|send)\b[^.!?;\n]{0,64}?\b((?:(?:registration|training|equipment|security|processing|application)\s+(?:fee|deposit)|refundable\s+deposit))\b|((?:பதிவு|பயிற்சி|பாதுகாப்பு)\s*கட்டணம்)[^.!?;\n]{0,32}?(செலுத்த|கட்டுங்கள்)/giu,
  },
  {
    id: "credential-request", group: "payment", points: 45, severity: "high", minimumHigh: true,
    title: "Request for credentials", explanation: "The message asks the candidate to disclose a private credential.",
    action: "Keep your OTP, password and UPI PIN private.",
    pattern: /\b(send|share|tell|provide|enter|reply with|disclose)\b[^.!?;\n]{0,35}?\b(o[ .-]?t[ .-]?p|u[ .-]?p[ .-]?i[ -]*pin|password)\b|(ஓடிபி|OTP)[^.!?;\n]{0,24}?(அனுப்ப|பகிர)/giu,
  },
  {
    id: "identity-request", group: "identity", points: 25, severity: "high",
    title: "Early request for sensitive information", explanation: "The request ties sensitive identity or banking information to an early hiring step.",
    action: "Confirm the employer and hiring stage before sharing identity or banking documents.",
    pattern: /\b(send|share|provide|upload)\b[^.!?;\n]{0,38}?\b(aadhaar|pan\s+card|bank\s+account|card\s+number)\b[^.!?;\n]{0,38}?\b(to apply|before (?:the )?interview|to register)\b/giu,
  },
  {
    id: "hiring-guarantee", group: "pressure", points: 20, severity: "moderate",
    title: "Guaranteed hiring with implausible pay", explanation: "The message pairs guaranteed or interview-free hiring with an unusual pay promise.",
    action: "Ask for the usual interview process and compare the pay with similar roles.",
    pattern: /\b(guaranteed (?:hire|job)|hired without an interview|no interview required)\b[^.!?;\n]{0,60}?\b(double your salary|six figures a week|earn up to 1 lakh per day)\b|\b(double your salary|six figures a week|earn up to 1 lakh per day)\b[^.!?;\n]{0,60}?\b(guaranteed (?:hire|job)|hired without an interview|no interview required)\b/giu,
  },
  {
    id: "hiring-pressure", group: "pressure", points: 10, severity: "moderate",
    title: "Pressure or secrecy", explanation: "The message requests secrecy or puts a short deadline on the decision.",
    action: "Pause and contact the company through a channel you find yourself.",
    pattern: /\b(act immediately|offer expires in \d{1,3} (?:minutes?|hours?)|keep this (?:offer|job) secret|respond within \d{1,3} minutes?)\b/giu,
  },
]

const domainMismatch: Rule = {
  id: "email-domain-mismatch", group: "identity", points: 15, severity: "moderate",
  title: "Recruiter and company domains differ", explanation: "The supplied recruiter email and company site use different registrable domains.",
  action: "Ask the company to confirm the recruiter or agency through its official careers channel.",
}
const personalEmail: Rule = {
  id: "personal-recruiter-email", group: "identity", points: 5, severity: "low",
  title: "Personal email used for a corporate claim", explanation: "The sender claims an official corporate role while using a personal email provider.",
  action: "Confirm the recruiter through an independently obtained company contact.",
}
const hiddenLink: Rule = {
  id: "shortened-offer-link", group: "link", points: 5, severity: "low",
  title: "Shortened or obfuscated offer link", explanation: "The link format obscures its destination.",
  action: "Find the vacancy from the official careers page before opening the link.",
}
const youngDomain: Rule = {
  id: "young-company-domain", group: "link", points: 10, severity: "low",
  title: "Recently registered domain", explanation: "The registry supplied a registration date less than 90 days before this check.",
  action: "Confirm the vacancy through an established company channel.",
}
const shorteners = new Set(["bit.ly", "t.co", "tinyurl.com", "is.gd", "cutt.ly"])
const englishNegation = /\b(?:never|do not|don't|does not|doesn't|will not|won't|no need to|not required to|should not|shouldn't)\b[^.!?;\n]{0,48}$/iu
const tamilNegation = /வேண்டாம்|தேவையில்லை|கூடாது|கேட்கமாட்டோம்/u
const recommendedActions = [
  "Keep your money, OTP, PIN and password private.",
  "Find the company’s careers page independently and check that the vacancy exists.",
  "Contact the company through a known public channel if you cannot verify the sender.",
]

function isNegated(clause: string, match: RegExpMatchArray) {
  const start = match.index ?? 0
  const end = start + match[0].length
  return englishNegation.test(clause.slice(0, start)) ||
    tamilNegation.test(clause.slice(Math.max(0, start - 16), end + 24))
}

type DomainEvidence = { checks: EvidenceCheck[]; registrationDate: string | null }

export function screenOffer(input: ScanInput, evidence?: DomainEvidence, now = new Date()): ScanResult {
  const checkedAt = now.toISOString()
  const text = normalizeOffer(input.offer)
  const letterCount = text.match(/\p{L}/gu)?.length ?? 0
  const supportedCount = text.match(/[\p{Script=Latin}\p{Script=Tamil}]/gu)?.length ?? 0
  const supported = !letterCount || supportedCount / letterCount >= 0.7
  const words = new Set(text.toLowerCase().match(/\p{L}[\p{L}\p{M}]*/gu))
  const textCoverage = !supported ? "unsupported" : text.length < 36 || words.size < 5 ? "limited" : "reviewed"
  const clauses = text.split(/[!?;\r\n]+|\.(?:\s|$)|\s+(?:but|however|ஆனால்)\s+|,\s+(?=(?:and\s+)?(?:please\s+)?(?:pay|send|share|provide)\b)/iu)
  const findings: Finding[] = []
  let minimumApplies = false

  function add({ minimumHigh, ...rule }: Rule, excerpt: string) {
    minimumApplies ||= Boolean(minimumHigh)
    findings.push({ ...rule, evidence: excerpt })
  }

  for (const { pattern, ...rule } of textRules) {
    for (const clause of clauses) {
      const match = Array.from(clause.matchAll(pattern)).find((candidate) => !isNegated(clause, candidate))
      if (!match) continue
      add(rule, ruleExcerpt(match.slice(1)))
      break
    }
  }
  const matchedText = findings.length > 0

  const companyHost = hostFromWebsite(input.website)
  const emailHost = domainFromEmail(input.recruiterEmail)
  const offerHost = hostFromWebsite(input.offerUrl)
  const companyDomain = companyHost && registrableDomain(companyHost)
  const emailDomain = emailHost && registrableDomain(emailHost)
  const comparedDomains = Boolean(companyDomain && emailDomain)
  const different = comparedDomains && companyDomain !== emailDomain
  if (different) {
    add(domainMismatch, emailDomain + " compared with " + companyDomain)
  } else if (emailDomain && commonMailProviders.has(emailDomain) && /\b(?:official recruiter|corporate recruiter|from the hr (?:department|team))\b/iu.test(text)) {
    add(personalEmail, emailDomain)
  }

  const linkDomain = offerHost && registrableDomain(offerHost)
  const shortened = Boolean(linkDomain && shorteners.has(linkDomain))
  const obfuscated = Boolean(offerHost && input.offerUrl && normalizeWebsite(input.offerUrl) !== input.offerUrl)
  if (shortened && linkDomain) {
    add(hiddenLink, linkDomain)
  } else if (obfuscated) {
    add(hiddenLink, "Obfuscated scheme or hostname in the supplied link")
  }

  if (evidence?.registrationDate) {
    const age = now.valueOf() - Date.parse(evidence.registrationDate)
    if (age >= 0 && age < 90 * 24 * 60 * 60 * 1000) {
      add(youngDomain, "Registry registration date " + evidence.registrationDate.slice(0, 10))
    }
  }

  const checks: EvidenceCheck[] = [
    {
      id: "offer-text", source: "JobTrust text rules", checkedAt,
      status: matchedText ? "observed" : textCoverage === "reviewed" ? "not_observed" : "unavailable",
      detail: textCoverage === "unsupported" ? "The message is primarily outside the tested English and Tamil wording." :
        textCoverage === "limited" ? "The offer has limited text context." : "Applied contextual English and selected Tamil recruitment rules.",
    },
    {
      id: "email-domain", source: "Public Suffix List", checkedAt,
      status: !comparedDomains ? "not_applicable" : different ? "observed" : "not_observed",
      detail: !comparedDomains ? "A company domain and a recruiter email are needed for comparison." : different ? "The supplied registrable domains differ." : "The supplied registrable domains match.",
    },
    {
      id: "offer-link", source: "Local URL parsing", checkedAt,
      status: !offerHost ? "not_applicable" : shortened || obfuscated ? "observed" : "not_observed",
      detail: offerHost ? "Checked for common shorteners and obfuscation without opening the link." : "No offer link supplied.",
    },
    ...(evidence?.checks ?? [{ id: "domain-lookup", status: "not_applicable", source: "Domain lookup", checkedAt, detail: "No company website supplied." }]),
    { id: "reputation", source: "URL reputation", checkedAt, status: "unavailable", detail: "No reputation provider is connected." },
  ]

  const grouped = findings.reduce((totals, finding) => {
    totals[finding.group] += finding.points
    return totals
  }, { payment: 0, identity: 0, pressure: 0, link: 0 })
  const subtotal = (Object.keys(caps) as Group[]).reduce((sum, group) => sum + Math.min(caps[group], grouped[group]), 0)
  const adequate = textCoverage === "reviewed" || findings.length > 0
  const override = minimumApplies && subtotal < minimumHigh
  const score = adequate ? Math.min(100, override ? minimumHigh : subtotal) : null
  const riskLevel: RiskLevel = score === null ? "insufficient" : score >= 75 ? "very-high" : score >= 50 ? "high" : score >= 20 ? "caution" : "few"

  return {
    score, riskLevel, override, findings, checks, engineVersion,
    coverage: { text: textCoverage, comparedDomains, reviewedLink: Boolean(offerHost) },
    recommendedActions,
  }
}
