import { protectedAccount } from "@/lib/auth/server"
import type { Metadata } from "next"
import { VerificationPage } from "@/components/verify/page"

export const metadata: Metadata = { title: "Company verification" }

export default async function Page() {
  await protectedAccount("/verify")
  return <VerificationPage />
}
