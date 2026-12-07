import { getTranslations } from "@/lib/i18n/server"
import Link from "next/link"
import { Activity, ArrowRight, ChevronDown, FileSearch, Files, MessageSquare, ScanLine, ShieldAlert, ShieldCheck, SlidersHorizontal, TriangleAlert, UserRound } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Notice } from "@/components/layout/page"
import { Pagination } from "@/components/layout/pagination"
import { Workspace } from "@/components/layout/workspace"
import { protectedAccount } from "@/lib/auth/server"
import { scanListFields, type ScanRow } from "@/lib/db/scans"
import { riskLabels } from "@/lib/risk/labels"
import type { ScanResult } from "@/lib/risk/types"
import { pendingScan } from "@/lib/security/scan-handoff"
import { ActivityChart } from "./activity-chart"
import { SignOutButton } from "@/components/settings/preferences"
import { SavedScanControls } from "./saved-scan-controls"

type Filters = { page: number; date: string; risk: ScanRow["risk_level"] | ""; sort: "newest" | "oldest" | "score" }
const levels = ["few", "caution", "high", "very-high", "insufficient"] as const
const tones = { few: "good", caution: "warn", high: "danger", "very-high": "danger", insufficient: "neutral" } as const
const PAGE_SIZE = 20
const ANALYTICS_LIMIT = 100

export async function DashboardOverview({ filters }: { filters: Filters }) {
  const t = await getTranslations()
  const account = await protectedAccount("/dashboard")
  const { client, user } = account
  const { page, date, risk, sort } = filters
  const count = () => client.from("scans").select("id", { count: "exact", head: true }).eq("user_id", user.id)
  let history = client.from("scans").select(scanListFields, { count: "exact" }).eq("user_id", user.id)
  if (risk) history = history.eq("risk_level", risk)
  if (date) {
    const nextDay = new Date(Date.parse(date + "T00:00:00Z") + 86_400_000).toISOString()
    history = history.gte("created_at", date + "T00:00:00Z").lt("created_at", nextDay)
  }
  if (sort === "score") history = history.order("score", { ascending: false, nullsFirst: false })
  const historyRequest = history.order("created_at", { ascending: sort === "oldest" }).order("id", { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1).returns<ScanRow[]>()
  const [rows, recent, pending, total, reports, access, profile, ...counts] = await Promise.all([
    historyRequest,
    client.from("scans").select("created_at,findings").eq("user_id", user.id)
      .order("created_at", { ascending: false }).order("id", { ascending: false }).limit(ANALYTICS_LIMIT)
      .returns<{ created_at: string; findings: ScanResult["findings"] }[]>(),
    pendingScan(user.id),
    count(),
    client.from("reports").select("id", { count: "exact", head: true }).eq("reporter_id", user.id),
    client.from("user_roles").select("role").eq("user_id", user.id).maybeSingle(),
    client.from("profiles").select("display_name").eq("user_id", user.id).maybeSingle(),
    ...levels.map(level => count().eq("risk_level", level)),
  ])
  const metadataName = user.user_metadata.display_name
  const name = profile.data?.display_name || (typeof metadataName === "string" ? metadataName.slice(0, 80) : "")
  const totalFor = (index: number) => counts[index].error ? null : counts[index].count
  const high = totalFor(2)
  const veryHigh = totalFor(3)
  const stats = [
    { icon: Files, label: "Saved scans", value: total.error ? null : total.count, tone: "neutral" },
    { icon: ShieldAlert, label: "High-risk scans", value: high === null || veryHigh === null ? null : high + veryHigh, tone: "danger" },
    { icon: TriangleAlert, label: "Moderate-risk scans", value: totalFor(1), tone: "warn" },
    { icon: ShieldCheck, label: "Low-risk scans", value: totalFor(0), tone: "good" },
  ]
  const buckets = new Map<string, number>()
  const findings = new Map<string, number>()
  for (const item of recent.data ?? []) {
    const day = item.created_at.slice(0, 10)
    buckets.set(day, (buckets.get(day) ?? 0) + 1)
    for (const finding of item.findings ?? []) findings.set(finding.title, (findings.get(finding.title) ?? 0) + 1)
  }
  const activity = Array.from(buckets, ([day, scans]) => ({ day, scans })).sort((a, b) => a.day.localeCompare(b.day))
  const warnings = [...findings].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 5)

  const distribution = levels.map((level, index) => ({ level, value: totalFor(index) }))
  const showRiskBar = Boolean(total.count) && !total.error && distribution.every(({ value }) => value !== null)
    && distribution.reduce((sum, { value }) => sum + (value ?? 0), 0) === total.count
  const hasFilters = Boolean(date || risk || sort !== "newest")
  // PostgREST reports an out-of-range page even when the filtered query is valid.
  const historyUnavailable = rows.error && rows.error.code !== "PGRST103"

  return (
    <Workspace horizontal staff={access.data?.role === "admin" || access.data?.role === "moderator"}>
      <div className="dashboard-overview">
        <header className="dashboard-heading">
          <div>
            <h1>{t("Dashboard")}</h1>
            <p className="dashboard-greeting">{name ? t("Welcome, {name}").replace("{name}", () => name) : t("Keep track of your screening activity and reports.")}</p>
          </div>
          <div className="dashboard-header-actions">
            <details className="profile-menu">
              <summary><UserRound size={16} aria-hidden />{t("Account")}<ChevronDown size={14} aria-hidden /></summary>
              <div className="profile-menu-details">
                {name && <strong>{name}</strong>}
                <span>{user.email}</span>
                <Link href="/settings#account">{t("Profile settings")}</Link>
                <Link href="/settings#theme">{t("Theme preferences")}</Link>
                <Link href="/settings#language">{t("Language preferences")}</Link>
                <SignOutButton />
              </div>
            </details>
            <Button asChild><Link href="/scan"><ScanLine aria-hidden />{t("New scan")}</Link></Button>
          </div>
        </header>

        {pending && <Notice title={t("Scan ready to save")}><Link className="inline-link" href="/scan/result?resume=1">{t("Review and save your recent scan")}</Link></Notice>}

        <section className="panel dashboard-summary" aria-labelledby="dashboard-summary-heading">
          <div className="dashboard-panel-heading">
            <h2 id="dashboard-summary-heading">{t("Screening overview")}</h2>
            <span>{t("All saved scans")}</span>
          </div>
          <dl className="dashboard-metrics">
            {stats.map(({ icon: Icon, label, value, tone }) => (
              <div className="dashboard-metric" key={label} data-tone={tone}>
                <dt><Icon size={16} aria-hidden />{t(label)}</dt>
                <dd data-unavailable={value === null}>{value ?? t("Unavailable")}</dd>
              </div>
            ))}
          </dl>
        </section>

        <div className="dashboard-workbench">
          <section id="scan-history" className="panel dashboard-history" aria-labelledby="scan-history-heading">
            <div className="dashboard-panel-heading">
              <h2 id="scan-history-heading">{t("Scan history")}</h2>
              {rows.count !== null && !historyUnavailable && <span>{rows.count === 1 ? t("1 result") : t("{count} results").replace("{count}", String(rows.count))}</span>}
            </div>
            <form key={[date, risk, sort].join(":")} action="/dashboard#scan-history" className="history-filters">
              <label className="form-label">{t("Scan date (UTC)")}<input type="date" name="date" defaultValue={date} className="form-control mt-1.5" /></label>
              <label className="form-label">{t("Risk severity")}<select name="risk" defaultValue={risk} className="form-control mt-1.5">
                <option value="">{t("All severities")}</option>
                {levels.map(level => <option value={level} key={level}>{t(riskLabels[level])}</option>)}
              </select></label>
              <label className="form-label">{t("Sort by")}<select name="sort" defaultValue={sort} className="form-control mt-1.5">
                <option value="newest">{t("Newest")}</option><option value="oldest">{t("Oldest")}</option><option value="score">{t("Highest score")}</option>
              </select></label>
              <div className="dashboard-filter-actions">
                <Button variant="secondary" type="submit"><SlidersHorizontal aria-hidden />{t("Apply filter")}</Button>
                {hasFilters && <Link className="inline-link text-sm" href="/dashboard#scan-history">{t("Clear filters")}</Link>}
              </div>
            </form>
            {historyUnavailable ? <div className="dashboard-history-content"><Notice title={t("Saved scans are unavailable")}>{t("Try again in a moment.")}</Notice></div> : rows.data?.length ? (
              <table className="scan-table" role="table" aria-labelledby="scan-history-heading">
                <thead role="rowgroup"><tr role="row">{["Scan date (UTC)", "Risk index", "Risk severity", "Actions"].map(heading => <th key={heading} scope="col" role="columnheader">{t(heading)}</th>)}</tr></thead>
                <tbody role="rowgroup">{rows.data.map(scan => <tr key={scan.id} role="row">
                  <td role="cell"><span className="dashboard-cell-label" aria-hidden>{t("Scan date (UTC)")}</span><time className="font-mono" dateTime={scan.created_at}>{scan.created_at.slice(0, 10)}</time></td>
                  <td role="cell"><span className="dashboard-cell-label" aria-hidden>{t("Risk index")}</span><span className="font-mono">{scan.score === null ? "—" : scan.score + " / 100"}</span></td>
                  <td role="cell"><span className="dashboard-cell-label" aria-hidden>{t("Risk severity")}</span><span className="badge" data-tone={tones[scan.risk_level]}>{t(riskLabels[scan.risk_level])}</span></td>
                  <td role="cell" className="dashboard-row-actions">
                    <Link className="inline-link" href={"/dashboard/scans/" + scan.id}>{t("View details")}<span className="sr-only"> · {t(riskLabels[scan.risk_level])} · {scan.created_at}</span><ArrowRight size={14} aria-hidden /></Link>
                    <SavedScanControls id={scan.id} />
                  </td>
                </tr>)}</tbody>
              </table>
            ) : (
              <div className="dashboard-history-empty">
                <span className="icon-tile"><FileSearch aria-hidden /></span>
                <h3>{t(hasFilters || page > 1 ? "There are no scans on this page." : "No saved scans yet")}</h3>
                {!hasFilters && page === 1 && <p>{t("Review a scan and choose Save redacted scan to start your private history.")}</p>}
              </div>
            )}
            {!historyUnavailable && (page > 1 || (rows.count ?? 0) > PAGE_SIZE) && <div className="dashboard-history-content"><Pagination page={page} total={rows.count ?? 0} size={PAGE_SIZE} path="/dashboard" fragment="scan-history" filter={{ date, risk, sort }} label={t("Saved scan pages")} /></div>}
          </section>

          <div className="dashboard-insights">
            <section className="panel dashboard-insight">
              <h2>{t("Risk distribution")}</h2>
              {showRiskBar && <div className="dashboard-risk-bar" aria-hidden>
                {distribution.map(({ level, value }) => value ? <span key={level} data-level={level} style={{ flexGrow: value }} /> : null)}
              </div>}
              <dl className="dashboard-risk-list">
                {distribution.map(({ level, value }) => (
                  <div key={level}><dt><span data-level={level} />{t(riskLabels[level])}</dt><dd>{value ?? t("Unavailable")}</dd></div>
                ))}
              </dl>
            </section>
            <section className="panel dashboard-insight">
              <h2>{t("Most frequent warning signs")}</h2>
              <p>{t("Based on your latest 100 saved scans.")}</p>
              {recent.error ? <p>{t("Unavailable")}</p> : warnings.length ? <ol className="dashboard-warning-list">
                {warnings.map(([label, count]) => <li key={label}><span>{t(label)}</span><strong>{count}</strong></li>)}
              </ol> : <p>{t("No warning signs to display yet.")}</p>}
            </section>
            <Link className="panel dashboard-reports-link" href="/dashboard/reports">
              <MessageSquare size={16} aria-hidden />
              <span>{t("Submitted reports")}</span>
              <strong>{reports.error ? t("Unavailable") : reports.count ?? t("Unavailable")}</strong>
              <ArrowRight size={16} aria-hidden />
            </Link>
          </div>
          <section className="panel dashboard-insight dashboard-activity">
            <h2><Activity size={17} aria-hidden />{t("Scan activity")}</h2>
            <p>{t("Days with saved scans in your latest 100 records (UTC).")}</p>
            {recent.error ? <p>{t("Unavailable")}</p> : activity.length ? <ActivityChart points={activity} /> :
              <p>{t("Save a scan to start tracking activity.")}</p>}
          </section>
        </div>
      </div>
    </Workspace>
  )
}
