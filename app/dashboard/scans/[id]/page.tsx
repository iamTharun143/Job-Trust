import { getTranslations } from "@/lib/i18n/server"
import Link from "next/link"
import { FileSearch, LockKeyhole } from "lucide-react"
import { notFound } from "next/navigation"
import { z } from "zod"
import { EmptyState, Notice, PageIntro } from "@/components/layout/page"
import { Workspace } from "@/components/layout/workspace"
import { Button } from "@/components/ui/button"
import { SavedScanControls } from "@/components/dashboard/saved-scan-controls"
import { protectedAccount } from "@/lib/auth/server"
import { scanDetail } from "@/lib/db/scans"
import { riskLabels } from "@/lib/risk/labels"

export const metadata = { title: "Saved scan" }
export const dynamic = "force-dynamic"

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const t = await getTranslations()
  const id = z.uuid().safeParse((await params).id)
  if (!id.success) notFound()
  const account = await protectedAccount("/dashboard/scans/" + id.data)
  const result = account ? await scanDetail(account.client, account.user.id, id.data) : null
  if (result && !result.error && !result.data) notFound()
  const scan = result?.data

  return (
    <Workspace>
      <PageIntro eyebrow={t("My workspace")} title={t("Saved scan")} action={<Button asChild variant="secondary"><Link href="/dashboard">{t("Back to dashboard")}</Link></Button>} />
      {!account && <EmptyState icon={LockKeyhole} title={t("Saved scan unavailable")} description={t("Connect Supabase to use real account features.")} />}
      {result?.error && <Notice title={t("Saved scan unavailable")}>{t("Try opening it again in a moment.")}</Notice>}
      {scan && (
        <div className="grid gap-4">
          <section className="panel p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-extrabold">{t(riskLabels[scan.risk_level])}</h2>
              <p className="font-mono">{scan.score === null ? "—" : scan.score + " / 100"}</p>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">{t("Saved")} <time dateTime={scan.created_at}>{scan.created_at.slice(0, 10)}</time> · Engine {scan.engine_version}</p>
            <SavedScanControls id={scan.id} exportText={["JobTrust saved scan", riskLabels[scan.risk_level] + (scan.score === null ? "" : " · " + scan.score + "/100"), ...scan.findings.map(({ title, action }) => title + " · " + action), ...scan.actions].join("\n")} />
          </section>
          <section className="panel p-5 sm:p-6">
            <h2 className="mb-2 flex items-center gap-2 text-xl font-extrabold"><FileSearch size={20} aria-hidden />{t("Observed warning signs")}</h2>
            {scan.findings.length ? <ul className="divide-y divide-border">
              {scan.findings.map((finding) => <li className="grid gap-1 py-3" key={finding.id}>
                <h3 className="font-semibold">{t(finding.title)} <span className="text-sm text-muted-foreground">· {finding.points} {t("rule points")}</span></h3>
                <p className="text-sm">{t(finding.explanation)}</p>
                <p className="break-words text-sm text-muted-foreground">{finding.evidence}</p>
                <p className="text-sm text-muted-foreground">{t(finding.action)}</p>
              </li>)}
            </ul> : <p className="text-sm text-muted-foreground">{t("There were no matching warning signs in the available evidence.")}</p>}
          </section>
          <section className="panel p-5 sm:p-6">
            <h2 className="text-xl font-extrabold">{t("Checks and actions")}</h2>
            <ul className="mt-2 grid gap-2 text-sm text-muted-foreground">
              {scan.checks.map((check) => <li key={check.id}><strong>{t(check.source)}{check.source === "DNS" ? " " + check.id : ""}</strong> · {t(check.detail)}</li>)}
            </ul>
            <ol className="mt-3 grid list-decimal gap-1 pl-5 text-sm">{scan.actions.map((action) => <li key={action}>{t(action)}</li>)}</ol>
          </section>
        </div>
      )}
    </Workspace>
  )
}
