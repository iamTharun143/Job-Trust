import "server-only"

import type { SupabaseClient } from "@supabase/supabase-js"
import { accountContext } from "@/lib/auth/server"
import type { reportCategories, reportStatuses } from "@/lib/validation/forms"

export type ReportStatus = typeof reportStatuses[number]
export type ReportCategory = typeof reportCategories[number]
export type PublicSummary = { id: string; category: ReportCategory; sanitized_summary: string; published_at: string }
export type OwnReport = { id: string; category: ReportCategory; status: ReportStatus; created_at: string }
export type StaffReport = OwnReport & { redacted_narrative: string; claimed_company_private: string | null }
export type AuditEntry = { id: string; report_id: string | null; action: string; reason: string; created_at: string }

export const reportPageSize = 15
export const statusLabels: Record<ReportStatus, string> = {
  pending: "Pending", approved: "Approved", rejected: "Rejected", withdrawn: "Withdrawn",
}

export function listPublicReports(client: SupabaseClient, page: number, category?: ReportCategory) {
  let query = client.from("public_report_summaries").select("id,category,sanitized_summary,published_at", { count: "exact" })
  if (category) query = query.eq("category", category)
  return query.order("published_at", { ascending: false }).order("id", { ascending: false })
    .range((page - 1) * reportPageSize, page * reportPageSize - 1).returns<PublicSummary[]>()
}

export function listOwnReports(client: SupabaseClient, userId: string, page: number) {
  return client.from("reports").select("id,category,status,created_at", { count: "exact" })
    .eq("reporter_id", userId).order("created_at", { ascending: false }).order("id", { ascending: false })
    .range((page - 1) * reportPageSize, page * reportPageSize - 1).returns<OwnReport[]>()
}

export async function staffAccount() {
  const account = await accountContext()
  if (!account?.user.email_confirmed_at) return { account, authorized: false }
  const { data } = await account.client.from("user_roles").select("role").eq("user_id", account.user.id).maybeSingle()
  return { account, authorized: data?.role === "moderator" || data?.role === "admin" }
}

export function listStaffReports(client: SupabaseClient, status: ReportStatus, page: number) {
  return client.from("reports").select("id,category,status,created_at,redacted_narrative,claimed_company_private", { count: "exact" })
    .eq("status", status).order("created_at", { ascending: false }).order("id", { ascending: false })
    .range((page - 1) * reportPageSize, page * reportPageSize - 1).returns<StaffReport[]>()
}

export function recentAudit(client: SupabaseClient) {
  return client.from("moderation_actions").select("id,report_id,action,reason,created_at")
    .order("created_at", { ascending: false }).order("id", { ascending: false }).limit(20).returns<AuditEntry[]>()
}

export function countReports(client: SupabaseClient, status: ReportStatus) {
  return client.from("reports").select("id", { count: "exact", head: true }).eq("status", status)
}
