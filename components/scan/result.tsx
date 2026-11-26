"use client"

import Link from "next/link"
import { AlertTriangle, CheckCircle2, ClipboardCopy, FileSearch, ShieldCheck, type LucideIcon } from "lucide-react"
import { toast } from "sonner"
import { EmptyState, Notice, PageIntro } from "@/components/layout/page"
import { Button } from "@/components/ui/button"
import type { RiskLevel } from "@/lib/risk/engine"
import { useScanSession } from "./session"

const status: Record<RiskLevel, { label: string; tone: string; icon: LucideIcon }> = {
  insufficient: { label: "Insufficient evidence", tone: "neutral", icon: FileSearch },
  few: { label: "Few observed warning signs", tone: "info", icon: FileSearch },
  caution: { label: "Use caution", tone: "warn", icon: AlertTriangle },
  high: { label: "High risk", tone: "danger", icon: AlertTriangle },
  "very-high": { label: "Very high risk", tone: "danger", icon: AlertTriangle },
}
const actions = [
  "Keep your money, OTP, PIN and password private.",
  "Find the company’s careers page independently and check that the vacancy exists.",
  "Contact the company through a known public channel if you cannot verify the sender.",
]

export function ResultView() {
  const { session } = useScanSession()
  if (!session) {
    return (
      <div className="container-page page-shell">
        <PageIntro eyebrow="Offer screening" title="Scan result" description="Results are available during the current scan session." />
        <EmptyState icon={FileSearch} title="No active result" description="Run a scan to see an assessment. Guest results clear when you reload the page." action={<Button asChild><Link href="/scan">Start a scan</Link></Button>} />
      </div>
    )
  }

  const { result, demo } = session
  const { label, tone, icon: StatusIcon } = status[result.riskLevel]

  async function copy() {
    const text = [demo ? "JobTrust fictional sample" : "JobTrust scan summary", label + (result.score === null ? "" : " · " + result.score + "/100"), ...result.findings.map((finding) => finding.title + " · " + finding.action), "This screening is not a determination of legitimacy."].join("\n")
    try {
      await navigator.clipboard.writeText(text)
      toast.success("Redacted summary copied")
    } catch {
      toast.error("Clipboard access is unavailable. You can select and copy the findings below.")
    }
  }

  return (
    <div className="container-page page-shell">
      <PageIntro eyebrow="Offer screening" title="Scan result" description="Review the evidence and follow up through independently verified channels." action={<Button asChild variant="secondary"><Link href="/scan">Start a new scan</Link></Button>} />
      <div className="tool-layout fade-in">
        <div className="grid min-w-0 gap-4">
          {demo && <Notice title="Fictional sample">This assessment comes from the sample offer.</Notice>}
          <section className="panel p-5 sm:p-6" aria-live="polite">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="badge" data-tone={tone}><StatusIcon size={14} aria-hidden />{label}</span>
                <h2 className="mt-2 text-2xl font-extrabold">Risk index</h2>
              </div>
              <div className="font-mono text-3xl">{result.score ?? "—"}{result.score !== null && <span className="text-sm text-muted-foreground"> / 100</span>}</div>
            </div>
            {result.score !== null && <progress className="mt-3 h-2 w-full accent-primary" max={100} value={result.score} aria-label="Risk index" />}
            <p className="mt-3 text-sm leading-6 text-muted-foreground"><strong>Evidence coverage</strong> · {result.coverage}. The index summarizes observed signals and does not estimate the probability of fraud.</p>
            {result.override && <p className="mt-2 text-sm leading-6 text-muted-foreground">A clear payment or credential request sets a minimum index of 50.</p>}
          </section>
          <section className="panel p-5 sm:p-6">
            <h2 className="text-xl font-extrabold">Observed warning signs</h2>
            {result.findings.length ? (
              <ul className="mt-2 divide-y divide-border">
                {result.findings.map(({ id, title, points, evidence, action }) => (
                  <li key={id} className="grid min-w-0 gap-2 py-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2"><h3 className="font-bold">{title}</h3><span className="badge" data-tone="warn">+{points} rule points</span></div>
                    <p className="break-words rounded-lg bg-muted px-3 py-2 font-mono text-[13px]">{evidence}</p>
                    <p className="text-sm leading-6 text-muted-foreground">{action}</p>
                  </li>
                ))}
              </ul>
            ) : <p className="mt-2 text-sm leading-6 text-muted-foreground">The scanner found no matching warning signs in the supplied evidence. Confirm the vacancy independently.</p>}
            <Button variant="secondary" onClick={copy} type="button" className="mt-3"><ClipboardCopy aria-hidden />Copy redacted summary</Button>
          </section>
          <section className="panel p-5 sm:p-6">
            <h2 className="text-xl font-extrabold">Checks and limitations</h2>
            <ul className="mt-3 grid gap-2 text-sm leading-6 text-muted-foreground">
              {result.checked.map((check) => <li key={check} className="flex gap-2"><CheckCircle2 size={16} className="mt-1 shrink-0 text-primary" aria-hidden /><span>{check}</span></li>)}
              {result.unavailable.map((check) => <li key={check} className="flex gap-2"><FileSearch size={16} className="mt-1 shrink-0" aria-hidden /><span>{check}</span></li>)}
            </ul>
            <p className="mt-3 text-xs text-muted-foreground">Rule engine {result.engineVersion}</p>
          </section>
        </div>
        <aside className="panel p-5">
          <span className="icon-tile"><ShieldCheck aria-hidden /></span>
          <h2 className="mt-3 text-xl font-extrabold">What to do next</h2>
          <ol className="mt-3 grid list-decimal gap-2 pl-5 text-sm leading-6 text-muted-foreground">{actions.map((action) => <li key={action}>{action}</li>)}</ol>
          <Link href="/help" className="inline-link mt-4 inline-block text-sm">Get help with a suspected scam</Link>
          <Link href="/verify" className="inline-link mt-3 block text-sm">Look up a company domain</Link>
        </aside>
      </div>
    </div>
  )
}
