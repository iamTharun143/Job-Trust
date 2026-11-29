export type Group = "payment" | "identity" | "pressure" | "link"
export type RiskLevel = "insufficient" | "few" | "caution" | "high" | "very-high"
export type CheckStatus = "observed" | "not_observed" | "unavailable" | "not_applicable"

export type EvidenceCheck = {
  id: string
  status: CheckStatus
  source: string
  checkedAt: string
  detail: string
}

export type Finding = {
  id: string
  group: Group
  severity: "low" | "moderate" | "high"
  points: number
  title: string
  explanation: string
  evidence: string
  action: string
}

export type ScanResult = {
  score: number | null
  riskLevel: RiskLevel
  override: boolean
  coverage: { text: "reviewed" | "limited" | "unsupported"; comparedDomains: boolean; reviewedLink: boolean }
  findings: Finding[]
  checks: EvidenceCheck[]
  recommendedActions: string[]
  engineVersion: string
}
