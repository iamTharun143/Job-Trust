"use client"

import { useState } from "react"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"
import { sampleReports } from "@/lib/fixtures"

const rows = sampleReports.map((report, index) => ({ ...report, status: index === 1 ? "Approved" : "Pending" }))
const filters = ["Pending", "Approved", "All"] as const

export function PreviewQueue() {
  const [filter, setFilter] = useState<typeof filters[number]>("Pending")
  const visible = rows.filter((row) => filter === "All" || row.status === filter)
  return (
    <section className="panel p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="text-xl font-extrabold">Sample review queue</h2><p className="mt-1 text-sm text-muted-foreground">Read-only preview of a moderated report.</p></div>
        <div aria-label="Filter queue" role="group" className="flex flex-wrap gap-1">{filters.map((option) => <Button key={option} variant={filter === option ? "default" : "secondary"} type="button" aria-pressed={filter === option} onClick={() => setFilter(option)}>{option}</Button>)}</div>
      </div>
      <Accordion type="single" collapsible className="mt-3 divide-y divide-border" aria-label="Sample reports">
        {visible.map(({ id, title, summary, category, status }) => <AccordionItem value={id} key={id}>
          <AccordionTrigger><span className="flex flex-wrap items-center gap-2">{title} <span className="badge" data-tone={status === "Approved" ? "good" : "warn"}>{status}</span></span></AccordionTrigger>
          <AccordionContent><p className="mb-1 text-sm font-semibold">{category}</p><p>{summary}</p></AccordionContent>
        </AccordionItem>)}
      </Accordion>
    </section>
  )
}
