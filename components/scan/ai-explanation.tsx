"use client"

import { Sparkles } from "lucide-react"
import { useTranslations } from "@/components/layout/language"
import { actions, categories, limitations, verification, type AiFallback, type AiResult } from "@/lib/ai/contracts"
import { translator } from "@/lib/i18n/messages"
import type { Finding } from "@/lib/risk/types"

const fallback: Record<AiFallback, string> = {
  not_requested: "JobTrust evaluated the offer using its screening rules.",
  unconfigured: "Groq is not configured for this scan. Your rule-based results are ready.",
  rate_limited: "The AI request limit was reached. Your rule-based results are ready.",
  timeout: "The AI explanation timed out. Your rule-based results are ready.",
  unavailable: "Groq could not complete the request. Your rule-based results are ready.",
  invalid_response: "Groq returned an explanation JobTrust could not validate. Your rule-based results are ready.",
}

export function AiExplanation({ result, findings }: { result?: AiResult; findings: Finding[] }) {
  const t = useTranslations()
  if (result?.status !== "enhanced") {
    return (
      <section className="panel p-5 sm:p-6" aria-labelledby="scan-analysis-method">
        <h2 id="scan-analysis-method" className="text-lg font-extrabold">{t("Rule-based analysis")}</h2>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">{t(fallback[result?.status ?? "not_requested"])}</p>
      </section>
    )
  }

  const { analysis, model } = result
  const translate = translator(analysis.language)
  return (
    <section className="panel min-w-0 p-5 sm:p-6" aria-labelledby="scan-analysis-method">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="scan-analysis-method" className="flex items-center gap-2 text-xl font-extrabold"><Sparkles aria-hidden className="size-5 shrink-0 text-primary" />{t("AI-enhanced explanation")}</h2>
        <span className="badge" data-tone="info">Groq · <span lang={analysis.language}>{analysis.language === "ta" ? "தமிழ்" : "English"}</span></span>
      </div>
      <div lang={analysis.language} className="mt-4 space-y-5 break-words text-sm leading-6">
        <p>{analysis.summary}</p>
        <p className="rounded-lg border border-border bg-muted px-3 py-2"><strong>{translate("Potential scam category")}</strong> · {translate(categories[analysis.category])}</p>
        {analysis.warningSigns.length > 0 && (
          <ul className="grid gap-2">
            {analysis.warningSigns.map(({ findingId, explanation }) => {
              const finding = findings.find(({ id }) => id === findingId)
              return finding && (
                <li key={findingId} className="rounded-lg border border-border p-3">
                  <h3 className="font-bold">{translate(finding.title)}</h3>
                  <p className="mt-1">{explanation}</p>
                  <p className="mt-2 text-xs text-muted-foreground">{translate("Matched evidence")} · <bdi className="font-mono">{finding.evidence}</bdi></p>
                </li>
              )
            })}
          </ul>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <h3 className="font-bold">{translate("Recommended safety actions")}</h3>
            <ol className="mt-1 list-decimal space-y-1 pl-5 text-muted-foreground">{analysis.recommendedActions.map((key) => <li key={key}>{translate(actions[key])}</li>)}</ol>
          </div>
          <div>
            <h3 className="font-bold">{translate("Information still to verify")}</h3>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-muted-foreground">{analysis.missingVerification.map((key) => <li key={key}>{translate(verification[key])}</li>)}</ul>
          </div>
        </div>
        <div className="border-t border-border pt-3 text-xs text-muted-foreground">
          <ul>{analysis.limitations.map((key) => <li key={key}>{translate(limitations[key])}</li>)}</ul>
          <p className="mt-1 font-mono">{model}</p>
        </div>
      </div>
    </section>
  )
}
