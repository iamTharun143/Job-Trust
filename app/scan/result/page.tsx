import type { Metadata } from "next"
import { ResultView } from "@/components/scan/result"
import { protectedAccount } from "@/lib/auth/server"
import { pendingScan } from "@/lib/security/scan-handoff"

export const metadata: Metadata = { title: "Scan result" }
export const dynamic = "force-dynamic"

export default async function ScanResultPage({ searchParams }: { searchParams: Promise<{ resume?: string }> }) {
  const { user } = await protectedAccount("/scan/result")
  if ((await searchParams).resume !== "1") return <ResultView />
  const scan = user?.email_confirmed_at ? await pendingScan(user.id) : null
  return <ResultView restored={scan ? { result: scan.result, saveToken: scan.token, signedIn: true, demo: false } : undefined} />
}
