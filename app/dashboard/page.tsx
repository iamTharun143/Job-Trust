import { DashboardOverview } from "@/components/dashboard/overview"

export const metadata = { title: "Dashboard" }
export default async function Page({ searchParams }: { searchParams: Promise<{ preview?: string }> }) {
  const { preview } = await searchParams
  return <DashboardOverview preview={preview} />
}
