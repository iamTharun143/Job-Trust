import type { Metadata } from "next"
import { VerificationPage } from "@/components/verify/page"

export const metadata: Metadata = { title: "Recruiter checker" }

export default function Page() {
  return <VerificationPage recruiter />
}
