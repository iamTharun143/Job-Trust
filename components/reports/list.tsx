"use client"

import { useState } from "react"
import Link from "next/link"
import { ChevronDown, MessageSquareWarning } from "lucide-react"
import { EmptyState, Notice } from "@/components/layout/page"
import { Button } from "@/components/ui/button"
import { reportCategories } from "@/lib/validation/forms"
import { sampleReports } from "@/lib/fixtures"

export function ReportList({ allowPreview }: { allowPreview: boolean }) {
  const [demo, setDemo] = useState(false)
  const [category, setCategory] = useState("")
  const reports = demo ? sampleReports.filter((report) => !category || report.category === category) : []

  return (
    <div className="grid gap-4">
      <Notice title="Read summaries as community accounts">Approved reports describe reported experiences. The moderation process removes identifying details.</Notice>
      <div className="panel flex flex-wrap items-end justify-between gap-3 p-4 sm:p-5">
        <div className="w-full max-w-64">
          <label className="form-label mb-1.5" htmlFor="category-filter">Filter by category</label>
          <div className="relative">
            <select id="category-filter" className="form-control appearance-none pr-9" value={category} onChange={(event) => setCategory(event.target.value)}>
              <option value="">All categories</option>
              {reportCategories.map((option) => <option key={option}>{option}</option>)}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-3.5 size-4 text-muted-foreground" aria-hidden />
          </div>
        </div>
        {allowPreview && <Button variant="secondary" type="button" aria-pressed={demo} onClick={() => { setDemo(!demo); setCategory("") }}>{demo ? "Hide fictional reports" : "View fictional reports"}</Button>}
      </div>
      <div aria-live="polite">
        {demo && <div className="mb-4"><Notice title="Fictional report preview">These examples come from sample content and are never counted as live reports.</Notice></div>}
        {reports.length > 0 ? (
          <ul className="grid gap-3">
            {reports.map(({ id, title, summary, category: type }) => (
              <li key={id} className="panel p-5">
                <div className="flex flex-wrap items-center gap-2"><span className="badge" data-tone="info">{type}</span><span className="badge" data-tone="neutral">Fictional example</span></div>
                <h2 className="mt-2 text-lg font-extrabold">{title}</h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{summary}</p>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState icon={MessageSquareWarning}
            title={demo ? "No matching sample reports" : "Live reports are unavailable"}
            description={demo ? "Choose another category to see more fictional examples." : "Published summaries will appear here when the reporting service is connected."}
            action={demo ? <Button type="button" variant="secondary" onClick={() => setCategory("")}>Clear filter</Button> : <Button asChild variant="secondary"><Link href="/help">Read the safety guide</Link></Button>}
          />
        )}
      </div>
    </div>
  )
}
