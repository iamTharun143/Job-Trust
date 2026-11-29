import { groqEnabled } from "@/lib/ai/config"
import Link from "next/link"
import type { SupabaseClient } from "@supabase/supabase-js"
import { Notice } from "@/components/layout/page"
import { Pagination } from "@/components/layout/pagination"
import { Button } from "@/components/ui/button"
import { ReviewForm } from "./review-form"
import { serviceClient } from "@/lib/auth/service"
import { countReports, listStaffReports, recentAudit, reportPageSize, statusLabels, type ReportStatus } from "@/lib/db/reports"
import { domainChecksEnabled } from "@/lib/integrations/verification"
import { rdapEnabled } from "@/lib/integrations/rdap"
import { reportStatuses } from "@/lib/validation/forms"

export async function LiveQueue({ client, status, page }: { client: SupabaseClient; status: ReportStatus; page: number }) {
  const [reports, audit, ...counts] = await Promise.all([
    listStaffReports(client, status, page), recentAudit(client),
    ...reportStatuses.map((item) => countReports(client, item)),
  ])
  const editable = Boolean(serviceClient())
  const dns = domainChecksEnabled()

  return (
    <div className="grid gap-4">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {reportStatuses.map((item, index) => (
          <div className="panel workspace-stat p-4" key={item}>
            <p className="text-sm font-semibold text-muted-foreground">{statusLabels[item]}</p>
            <p className="workspace-stat-value mt-2 break-words text-xl font-semibold">{counts[index].error ? "Unavailable" : counts[index].count ?? "Unavailable"}</p>
          </div>
        ))}
      </div>
      <section className="panel p-5">
        <h2 className="text-xl font-extrabold">Review queue</h2>
        <nav className="mt-3 flex flex-wrap gap-2 border-b border-border pb-4" aria-label="Report status filters">
          {reportStatuses.map((item) => <Button key={item} asChild size="sm" variant={item === status ? "default" : "secondary"}>
            <Link href={"/admin?status=" + item} aria-current={item === status ? "page" : undefined}>{statusLabels[item]}</Link>
          </Button>)}
        </nav>
        {reports.error ? <div className="mt-4"><Notice title="Review queue unavailable">Try again in a moment.</Notice></div> : (
          <>
            {!editable && <p className="mt-3 text-sm text-muted-foreground">Moderation updates are unavailable.</p>}
            {reports.data?.length ? <ul className="mt-3 divide-y divide-border">
              {reports.data.map((report) => (
                <li className="py-4" key={report.id}>
                  <details>
                    <summary className="cursor-pointer font-semibold">{report.category} · <time dateTime={report.created_at}>{report.created_at.slice(0, 10)}</time></summary>
                    {report.claimed_company_private && <p className="mt-3 break-words text-sm font-semibold">Claimed company (private) · {report.claimed_company_private}</p>}
                    <p className="mt-2 whitespace-pre-wrap break-words text-sm text-muted-foreground">{report.redacted_narrative}</p>
                    {editable && (status === "pending" || status === "approved") && <ReviewForm id={report.id} status={report.status} />}
                  </details>
                </li>
              ))}
            </ul> : <p className="mt-4 text-sm text-muted-foreground">There are no reports on this page.</p>}
            <Pagination page={page} total={reports.count ?? 0} size={reportPageSize} path="/admin" filter={{ status }} label="Review pages" />
          </>
        )}
      </section>
      <section className="panel p-5">
        <h2 className="text-xl font-extrabold">Recent audit events</h2>
        {audit.error ? <p className="mt-2 text-sm">Audit events are unavailable.</p> : audit.data?.length ? (
          <ul className="mt-2 divide-y divide-border">
            {audit.data.map((entry) => <li className="py-3 text-sm" key={entry.id}><strong className="capitalize">{entry.action}</strong> · <time dateTime={entry.created_at}>{entry.created_at.slice(0, 10)}</time><p className="mt-1 break-words text-muted-foreground">{entry.reason}</p></li>)}
          </ul>
        ) : <p className="mt-2 text-sm text-muted-foreground">No moderation decisions yet.</p>}
      </section>
      <section className="panel p-5">
        <h2 className="text-xl font-extrabold">Integrations</h2>
        <dl className="mt-2 divide-y divide-border text-sm">
          {[
            { label: "DNS", status: dns ? "Enabled" : "Unavailable" },
            { label: "RDAP", status: rdapEnabled() && dns ? "Enabled" : "Unavailable" },
            { label: "Groq", status: groqEnabled() ? "Configured" : "Unavailable" },
          ].map(({ label, status: value }) => (
            <div className="flex items-center justify-between gap-3 py-2.5" key={label}>
              <dt className="font-medium">{label}</dt><dd><span className="badge" data-tone={value === "Unavailable" ? "neutral" : "info"}>{value}</span></dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  )
}
