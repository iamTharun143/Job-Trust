import type { Metadata } from "next"
import { ResultView } from "@/components/scan/result"

export const metadata: Metadata = { title: "Scan result" }

export default function ScanResultPage() {
  return <ResultView />
}
