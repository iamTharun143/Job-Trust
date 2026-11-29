import { getTranslations } from "@/lib/i18n/server"
import Link from "next/link"
import { MessageSquareWarning } from "lucide-react"
import { EmptyState, Notice, PageIntro } from "@/components/layout/page"
import { Pagination } from "@/components/layout/pagination"
import { Workspace } from "@/components/layout/workspace"
import { Button } from "@/components/ui/button"
import { WithdrawReport } from "@/components/reports/withdraw"
import { protectedAccount } from "@/lib/auth/server"
import { listOwnReports, reportPageSize, statusLabels } from "@/lib/db/reports"
import { reportPageSchema } from "@/lib/validation/forms"

export const dynamic = "force-dynamic"
export const metadata = { title: "My reports" }

export default async function Page({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const t = await getTranslations()
  const account = await protectedAccount("/dashboard/reports")
  const page = reportPageSchema.safeParse((await searchParams).page ?? 1)
  const index = page.success ? page.data : 1
  const result = account ? await listOwnReports(account.client, account.user.id, index) : null

  return (
    <Workspace>
      <PageIntro eyebrow={t("My workspace")} title={t("My reports")} description={t("Track review status and withdraw your reports.")} action={account && <Button asChild><Link href="/reports/new">{t("Report an offer")}</Link></Button>} />
      {!account && <EmptyState icon={MessageSquareWarning} title={t("Your reports are unavailable")} description={t("Connect Supabase to use real account features.")} />}
      {result?.error && <Notice title={t("Your reports are unavailable")}>{t("Try again in a moment.")}</Notice>}
      {result?.data && (
        <section className="panel p-5 sm:p-6">
          <h2 className="text-xl font-extrabold">{t("Report status")}</h2>
          {result.data.length ? <ul className="mt-2 divide-y divide-border">
            {result.data.map((report) => (
              <li className="flex flex-wrap items-center justify-between gap-3 py-4" key={report.id}>
                <div>
                  <h3 className="font-semibold">{t(report.category)}</h3>
                  <p className="mt-1 text-xs text-muted-foreground"><time dateTime={report.created_at}>{report.created_at.slice(0, 10)}</time> · {t(statusLabels[report.status])}</p>
                </div>
                {report.status !== "withdrawn" && <WithdrawReport id={report.id} />}
              </li>
            ))}
          </ul> : <p className="mt-2 text-sm text-muted-foreground">{t("There are no reports on this page.")}</p>}
          <Pagination page={index} total={result.count ?? 0} size={reportPageSize} path="/dashboard/reports" label="My report pages" />
        </section>
      )}
    </Workspace>
  )
}
