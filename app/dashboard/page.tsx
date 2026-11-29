import { z } from "zod"
import { DashboardOverview } from "@/components/dashboard/overview"

export const dynamic = "force-dynamic"
export const metadata = { title: "Dashboard" }

const filters = z.object({
  page: z.coerce.number().int().min(1).max(1000).catch(1),
  date: z.iso.date().catch(""),
  risk: z.enum(["few", "caution", "high", "very-high", "insufficient", ""]).catch(""),
  sort: z.enum(["newest", "oldest", "score"]).catch("newest"),
})

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <DashboardOverview filters={filters.parse(await searchParams)} />
}
