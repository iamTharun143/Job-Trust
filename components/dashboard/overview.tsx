import { getTranslations } from "@/lib/i18n/server"
import Link from "next/link"
import { ScanLine, SlidersHorizontal, UserRound } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Notice, PageIntro } from "@/components/layout/page"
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
    { label: "Saved scans", value: total.error ? null : total.count, tone: "neutral" },
    { label: "High-risk scans", value: high === null || veryHigh === null ? null : high + veryHigh, tone: "danger" },
    { label: "Moderate-risk scans", value: totalFor(1), tone: "warn" },
    { label: "Low-risk scans", value: totalFor(0), tone: "good" },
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

  return (
    <Workspace horizontal staff={access.data?.role === "admin" || access.data?.role === "moderator"}>
      <PageIntro eyebrow={t("My workspace")} title={t("Dashboard")} description={name ? t("Welcome, {name}").replace("{name}", () => name) : t("Keep track of your screening activity and reports.")} action={
        <div className="flex flex-wrap items-center gap-2">
          <details className="profile-menu">
            <summary><UserRound size={16} aria-hidden />{t("Account")}</summary>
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
      } />
      <div className="grid min-w-0 gap-4">
        {pending && <Notice title={t("Scan ready to save")}><Link className="inline-link" href="/scan/result?resume=1">{t("Review and save your recent scan")}</Link></Notice>}
        <dl className="dashboard-metrics">
          {stats.map(({ label, value, tone }) => (
            <div className="panel dashboard-metric" key={label} data-tone={tone}>
              <dt>{t(label)}</dt><dd>{value ?? t("Unavailable")}</dd>
            </div>
          ))}
        </dl>
        <Link className="inline-link w-fit text-sm" href="/dashboard/reports">{t("Submitted reports")} · {reports.error ? t("Unavailable") : reports.count ?? t("Unavailable")}</Link>
        <div className="dashboard-analytics">
          <section className="panel min-w-0 p-5">
            <h2 className="text-lg font-bold">{t("Scan activity")}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{t("Days with saved scans in your latest 100 records (UTC).")}</p>
            {recent.error ? <p className="mt-5 text-sm">{t("Unavailable")}</p> : activity.length > 1 ? <ActivityChart points={activity} /> :
              <p className="mt-5 text-sm text-muted-foreground">{activity.length === 1 ? activity[0].day + " · " + activity[0].scans + " " + t("Saved scans") : t("Save a scan to start tracking activity.")}</p>}
          </section>
          <section className="panel p-5">
            <h2 className="text-lg font-bold">{t("Risk distribution")}</h2>
            <dl className="mt-3 grid gap-2">
              {levels.map((level, index) => {
                const value = totalFor(index)
                return <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1" key={level}>
                  <dt><span className="badge" data-tone={tones[level]}>{t(riskLabels[level])}</span></dt>
                  <dd className="font-mono text-sm">{value ?? "—"}</dd>
                  {!!total.count && value !== null && <progress aria-hidden className="col-span-2 h-1.5 w-full accent-primary" max={total.count} value={value} />}
                </div>
              })}
            </dl>
          </section>
        </div>
        <section className="panel p-5">
          <h2 className="text-lg font-bold">{t("Most frequent warning signs")}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{t("Based on your latest 100 saved scans.")}</p>
          {recent.error ? <p className="mt-3 text-sm">{t("Unavailable")}</p> : warnings.length ? <ol className="mt-2 divide-y divide-border">
            {warnings.map(([label, count]) => <li key={label} className="flex items-center justify-between gap-3 py-2 text-sm"><span>{t(label)}</span><strong className="font-mono">{count}</strong></li>)}
          </ol> : <p className="mt-3 text-sm text-muted-foreground">{t("No warning signs to display yet.")}</p>}
        </section>
        <section id="scan-history" className="panel min-w-0 p-5">
          <h2 className="text-lg font-bold">{t("Saved scans")}</h2>
          <form action="/dashboard" className="history-filters">
            <label className="form-label">{t("Scan date (UTC)")}<input type="date" name="date" defaultValue={date} className="form-control mt-1.5" /></label>
            <label className="form-label">{t("Risk severity")}<select name="risk" defaultValue={risk} className="form-control mt-1.5">
              <option value="">{t("All severities")}</option>
              {levels.map(level => <option value={level} key={level}>{t(riskLabels[level])}</option>)}
            </select></label>
            <label className="form-label">{t("Sort by")}<select name="sort" defaultValue={sort} className="form-control mt-1.5">
              <option value="newest">{t("Newest")}</option><option value="oldest">{t("Oldest")}</option><option value="score">{t("Highest score")}</option>
            </select></label>
            <Button variant="secondary" type="submit"><SlidersHorizontal aria-hidden />{t("Apply filter")}</Button>
          </form>
          {rows.error ? <Notice title={t("Saved scans are unavailable")}>{t("Try again in a moment.")}</Notice> : rows.data?.length ? (
            <div className="scan-table-scroll" role="region" aria-label={t("Saved scans")} tabIndex={0}>
              <table className="scan-table">
                <thead><tr>{["Scan date (UTC)", "Risk index", "Risk severity", "Actions"].map(heading => <th key={heading} scope="col">{t(heading)}</th>)}</tr></thead>
                <tbody>{rows.data.map(scan => <tr key={scan.id}>
                  <td><time className="font-mono" dateTime={scan.created_at}>{scan.created_at.slice(0, 10)}</time></td>
                  <td className="font-mono">{scan.score === null ? "—" : scan.score + " / 100"}</td>
                  <td><span className="badge" data-tone={tones[scan.risk_level]}>{t(riskLabels[scan.risk_level])}</span></td>
                  <td><div className="flex items-start gap-2">
                    <Link className="inline-link py-2" href={"/dashboard/scans/" + scan.id}>{t("View details")}<span className="sr-only"> · {t(riskLabels[scan.risk_level])} · {scan.created_at}</span></Link>
                    <SavedScanControls id={scan.id} />
                  </div></td>
                </tr>)}</tbody>
              </table>
            </div>
          ) : <p className="mt-4 text-sm text-muted-foreground">{t(date || risk || page > 1 ? "There are no scans on this page." : "Review a scan and choose Save redacted scan to start your private history.")}</p>}
          {!rows.error && <Pagination page={page} total={rows.count ?? 0} size={PAGE_SIZE} path="/dashboard" filter={{ date, risk, sort }} label={t("Saved scan pages")} />}
        </section>
      </div>
    </Workspace>
  )
}
