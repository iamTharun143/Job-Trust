import { protectedAccount } from "@/lib/auth/server"
import type { Metadata } from "next"
import { VerificationPage } from "@/components/verify/page"

export const metadata: Metadata = { title: "Recruiter checker" }

export default async function Page() {
  await protectedAccount("/recruiter")
  return <VerificationPage recruiter />
}
