import type { RiskLevel } from "./types"

export const riskLabels: Record<RiskLevel, string> = {
  insufficient: "Insufficient evidence",
  few: "Few observed warning signs",
  caution: "Use caution",
  high: "High risk",
  "very-high": "Very high risk",
}
