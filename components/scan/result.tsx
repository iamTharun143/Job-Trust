"use client"

import { useTranslations } from "@/components/layout/language"

import Link from "next/link"
import { AlertTriangle, ClipboardCopy, FileSearch, ShieldCheck, type LucideIcon } from "lucide-react"
import { toast } from "sonner"
import { EmptyState, Notice, PageIntro } from "@/components/layout/page"
import { Button } from "@/components/ui/button"
import { AiExplanation } from "./ai-explanation"
import { SaveScan } from "./save"
import { RiskGauge } from "./risk-gauge"
import type { RiskLevel } from "@/lib/risk/types"
import { useScanSession, type SessionResult } from "./session"

const status: Record<RiskLevel, { label: string; tone: string; icon: LucideIcon }> = {
  insufficient: { label: "Insufficient evidence", tone: "neutral", icon: FileSearch },
  few: { label: "Few observed warning signs", tone: "info", icon: FileSearch },
  caution: { label: "Use caution", tone: "warn", icon: AlertTriangle },
  high: { label: "High risk", tone: "danger", icon: AlertTriangle },
  "very-high": { label: "Very high risk", tone: "danger", icon: AlertTriangle },
}
const checkStatuses = {
  observed: "Observed",
  not_observed: "Not observed",
  unavailable: "Unavailable",
  not_applicable: "Not applicable",
}
const coverageLabels = {
  reviewed: "Offer text reviewed",
  limited: "Limited offer text",
  unsupported: "Limited language coverage",
}

export function ResultView({ restored }: { restored?: SessionResult }) {
  const t = useTranslations()
  const { session: activeSession } = useScanSession()
  const session = activeSession ?? restored
  if (!session) {
    return (
      <div className="container-page page-shell">
        <PageIntro eyebrow={t("Offer screening")} title={t("Scan result")} description={t("Results are available during the current scan session.")} />
        <EmptyState icon={FileSearch} title={t("No active result")} description={t("Run a scan to see an assessment. Save a result to keep it in your private history.")} action={<Button asChild><Link href="/scan">{t("Start a scan")}</Link></Button>} />
      </div>
    )
  }

  const { result, ai, demo, saveToken } = session
  const { label, tone, icon: StatusIcon } = status[result.riskLevel]
  const distribution = [
    { severity: "low", label: "Low", tone: "good" },
    { severity: "moderate", label: "Moderate", tone: "warn" },
    { severity: "high", label: "High", tone: "danger" },
  ] as const

  async function copy() {
    const text = [demo ? t("Fictional sample") : t("Scan result"), t(label) + (result.score === null ? "" : " · " + result.score + "/100"), ...result.findings.map((finding) => t(finding.title) + " · " + t(finding.action)), "This screening is not a determination of legitimacy."].join("\n")
    try {
      await navigator.clipboard.writeText(text)
      toast.success(t("Redacted summary copied"))
    } catch {
      toast.error(t("Clipboard access is unavailable. You can select and copy the findings below."))
    }
  }

  return (
    <div className="container-page page-shell">
      <PageIntro eyebrow={t("Offer screening")} title={t("Scan result")} description={t("Review the evidence and follow up through independently verified channels.")} action={<Button asChild variant="secondary"><Link href="/scan">{t("Start a new scan")}</Link></Button>} />
      <div className="tool-layout fade-in">
        <div className="grid min-w-0 gap-4">
          {demo && <Notice title={t("Fictional sample")}>{t("This assessment comes from the sample offer.")}</Notice>}
          <section className="panel risk-summary p-5 sm:p-6" data-tone={tone} aria-live="polite">
            <div className="risk-hero-grid">
              <div>
                <span className="badge" data-tone={tone}><StatusIcon size={14} aria-hidden />{t(label)}</span>
                <h2 className="mt-2 text-2xl font-extrabold">{t("Risk index")}</h2>
                <div className="risk-score-value">{result.score ?? "—"}{result.score !== null && <span className="text-sm text-muted-foreground"> / 100</span>}</div>
                <p className="mt-2 text-sm text-muted-foreground">{t(ai?.status === "enhanced" ? "AI-enhanced analysis" : "Rule-based analysis")}</p>
              </div>
              <RiskGauge score={result.score} />
            </div>
            {result.score !== null && <p className="mt-3 text-xs leading-6 text-muted-foreground">
              {t("Low")} 0–19 · {t("Moderate")} 20–49 · {t("High")} 50–74 · {t("Very high risk")} 75–100
            </p>}
            <h3 className="mt-5 border-t border-border pt-4 text-sm font-bold">{t("Finding distribution")}</h3>
            <dl className="risk-finding-counts mt-2">
              {distribution.map(({ severity, label, tone }) => <div key={severity}>
                <dt><span className="badge" data-tone={tone}>{t(label)}</span></dt>
                <dd className="mt-1 font-mono text-lg">{result.findings.filter(finding => finding.severity === severity).length}</dd>
              </div>)}
            </dl>
            <p className="mt-3 text-sm leading-6 text-muted-foreground"><strong>{t("Evidence coverage")}</strong> · {t(coverageLabels[result.coverage.text])}{result.coverage.comparedDomains ? ", " + t("email domains compared") : ""}{result.coverage.reviewedLink ? ", " + t("offer link parsed") : ""}. {t("The index summarizes observed signals and does not estimate the probability of fraud.")}</p>
            {result.override && <p className="mt-2 text-sm leading-6 text-muted-foreground">{t("A clear payment or credential request sets a minimum index of 50.")}</p>}
          </section>
          <AiExplanation result={ai} findings={result.findings} />
          <section className="panel p-5 sm:p-6">
            <h2 className="text-xl font-extrabold">{t("Observed warning signs")}</h2>
            {result.findings.length ? (
              <ul className="mt-2 divide-y divide-border">
                {result.findings.map(({ id, title, points, explanation, evidence, action }) => (
                  <li key={id} className="grid min-w-0 gap-2 py-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2"><h3 className="font-bold">{t(title)}</h3><span className="badge" data-tone="warn">+{points} {t("rule points")}</span></div>
                    <p className="text-sm leading-6 text-muted-foreground">{t(explanation)}</p>
                    <p className="break-words rounded-lg bg-muted px-3 py-2 font-mono text-[13px]">{evidence}</p>
                    <p className="text-sm leading-6 text-muted-foreground">{t(action)}</p>
                  </li>
                ))}
              </ul>
            ) : <p className="mt-2 text-sm leading-6 text-muted-foreground">{t("The scanner found no matching warning signs in the supplied evidence. Confirm the vacancy independently.")}</p>}
            <Button variant="secondary" onClick={copy} type="button" className="mt-3"><ClipboardCopy aria-hidden />{t("Copy redacted summary")}</Button>
          </section>
          <section className="panel p-5 sm:p-6">
            <h2 className="text-xl font-extrabold">{t("Checks and limitations")}</h2>
            <ul className="mt-3 divide-y divide-border text-sm leading-6 text-muted-foreground">
              {result.checks.map((check) => (
                <li key={check.id} className="grid gap-1 py-2">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                    <strong className="text-foreground">{t(check.source)}{check.source === "DNS" ? " " + check.id : ""}</strong>
                    <span className="badge" data-tone="neutral">{t(checkStatuses[check.status])}</span>
                  </div>
                  <p>{t(check.detail)}</p>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">{t("Rule points are capped by category, then summed up to 100. Confirm the recruiter and vacancy independently.")}</p>
            <p className="mt-3 text-xs text-muted-foreground">{t("Rule engine")} {result.engineVersion}</p>
          </section>
        </div>
        <aside className="panel p-5">
          <span className="icon-tile"><ShieldCheck aria-hidden /></span>
          <h2 className="mt-3 text-xl font-extrabold">{t("What to do next")}</h2>
          <ol className="mt-3 grid list-decimal gap-2 pl-5 text-sm leading-6 text-muted-foreground">{result.recommendedActions.map((action) => <li key={action}>{t(action)}</li>)}</ol>
          {saveToken && <SaveScan token={saveToken} />}
          <Link href="/help" className="inline-link mt-4 inline-block text-sm">{t("Get help with a suspected scam")}</Link>
          <Link href="/verify" className="inline-link mt-3 block text-sm">{t("Look up a company domain")}</Link>
          {!demo && <Link href="/reports/new" className="inline-link mt-3 block text-sm">{t("Report an offer")}</Link>}
        </aside>
      </div>
    </div>
  )
}
