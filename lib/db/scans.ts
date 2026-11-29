import "server-only"

import type { SupabaseClient } from "@supabase/supabase-js"
import type { ScanResult } from "@/lib/risk/types"

export const scanListFields = "id,score,risk_level,created_at"
export const scanDetailFields = "id,score,risk_level,score_override,coverage,findings,checks,actions,engine_version,created_at"

export type ScanRow = { id: string; score: ScanResult["score"]; risk_level: ScanResult["riskLevel"]; created_at: string }
export type ScanDetail = ScanRow & {
  score_override: boolean
  coverage: ScanResult["coverage"]
  findings: ScanResult["findings"]
  checks: ScanResult["checks"]
  actions: string[]
  engine_version: string
}

export async function listScans(client: SupabaseClient, userId: string, page = 1) {
  const size = 20
  return client.from("scans").select(scanListFields, { count: "exact" }).eq("user_id", userId)
    .order("created_at", { ascending: false }).order("id", { ascending: false })
    .range((page - 1) * size, page * size - 1).returns<ScanRow[]>()
}

export function scanDetail(client: SupabaseClient, userId: string, id: string) {
  return client.from("scans").select(scanDetailFields).eq("id", id).eq("user_id", userId).maybeSingle<ScanDetail>()
}
