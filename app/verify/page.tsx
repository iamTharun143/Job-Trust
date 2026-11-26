import type { Metadata } from "next"
import { VerificationPage } from "@/components/verify/page"

export const metadata: Metadata = { title: "Company verification" }

export default function Page() {
  return <VerificationPage />
}
