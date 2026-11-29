import { protectedAccount } from "@/lib/auth/server"
import { getTranslations } from "@/lib/i18n/server"
import Link from "next/link"
import { MessageSquarePlus } from "lucide-react"
import { Notice, PageIntro } from "@/components/layout/page"
import { Pagination } from "@/components/layout/pagination"
import { Button } from "@/components/ui/button"
import { listPublicReports, reportPageSize } from "@/lib/db/reports"
import { reportCategories, reportCategorySchema, reportPageSchema } from "@/lib/validation/forms"

export const metadata = { title: "Community reports" }

export default async function Page({ searchParams }: { searchParams: Promise<{ category?: string; page?: string }> }) {
  const t = await getTranslations()
  const query = await searchParams
  const parsedCategory = reportCategorySchema.safeParse(query.category)
  const category = parsedCategory.success ? parsedCategory.data : undefined
  const page = reportPageSchema.safeParse(query.page ?? 1)
  const index = page.success ? page.data : 1
  const { client } = await protectedAccount("/reports")
  const result = await listPublicReports(client, index, category)

  return (
    <div className="container-narrow page-shell">
      <PageIntro eyebrow={t("Community safety")} title={t("Community reports")} description={t("Read de-identified accounts of suspicious recruitment offers.")} action={<Button asChild><Link href="/reports/new"><MessageSquarePlus aria-hidden />{t("Report an offer")}</Link></Button>} />
        <div className="grid gap-4">
          <Notice title={t("Read summaries as community accounts")}>{t("These are self-reported experiences. Moderators review summaries for identifying details. Confirm offers using an independent company contact.")}</Notice>
          <form className="flex flex-wrap items-end gap-3 border-y border-border py-4" action="/reports">
            <div className="w-full max-w-64">
              <label className="form-label mb-1.5" htmlFor="category-filter">{t("Filter by category")}</label>
              <select id="category-filter" name="category" className="form-control" defaultValue={category ?? ""}>
                <option value="">{t("All categories")}</option>
                {reportCategories.map((option) => <option key={option} value={option}>{t(option)}</option>)}
              </select>
            </div>
            <Button variant="secondary" type="submit">{t("Apply filter")}</Button>
          </form>
          {result.error ? <Notice title={t("Community summaries unavailable")}>{t("Try again in a moment.")}</Notice> :
            result.data?.length ? (
              <ul className="panel divide-y divide-border">
                {result.data.map((summary) => (
                  <li className="p-5" key={summary.id}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="font-extrabold">{t(summary.category)}</h2>
                      <time className="text-xs text-muted-foreground" dateTime={summary.published_at}>{summary.published_at.slice(0, 10)}</time>
                    </div>
                    <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-muted-foreground">{summary.sanitized_summary}</p>
                  </li>
                ))}
              </ul>
            ) : <Notice title={t("No published summaries on this page")}>{t("You can submit a report for private review.")}</Notice>
          }
          {!result.error && <Pagination page={index} total={result.count ?? 0} size={reportPageSize} path="/reports" filter={category ? { category } : undefined} label="Community report pages" />}
        </div>
    </div>
  )
}
